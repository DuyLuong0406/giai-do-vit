import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { EventHub } from '../../../assets/game-kit/src/core/EventHub.ts';
import { GEARBOX_COMPLETED } from '../../../assets/game-kit/src/core/Gearbox.ts';
import { err, ok } from '../../../assets/game-kit/src/core/result.ts';
import {
  createBaseRuntimeError,
  createRunSeed,
  validateScrewPuzzleRunOutput,
  type BaseRunCompletion,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type RunSeedSource,
  type ScrewPuzzleBaseLayer,
  type ScrewPuzzleRunInput,
} from '../../../assets/app/contracts/base-run.ts';
import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  type CanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
} from '../../../assets/app/contracts/level-catalog.ts';
import {
  validateLevelProgressionLevelState,
  validateRecordPassedLevelReceipt,
  type LevelProgressionCapability,
  type LevelProgressionLevelState,
  type RecordPassedLevelReceipt,
} from '../../../assets/app/contracts/level-progression.ts';
import { SelectorModel } from '../../../assets/app/gearbox/SelectorModel.ts';
import {
  ScrewPuzzleGearbox,
} from '../../../assets/app/gearbox/ScrewPuzzleGearbox.ts';
import {
  ScrewPuzzlePreparationPhase,
} from '../../../assets/app/gearbox/ScrewPuzzlePreparationPhase.ts';
import {
  SCREW_PUZZLE_PROGRESSION_CHANGED,
  ScrewPuzzlePostPhase,
} from '../../../assets/app/gearbox/ScrewPuzzlePostPhase.ts';
import {
  ScrewPuzzleRunAuthority,
  createGearboxOutputValidationContext,
} from '../../../assets/app/gearbox/output-context.ts';

const catalogText = readFileSync(new URL(
  '../../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
), 'utf8');

interface RuntimeTrace {
  baseCalls: number;
  commandCalls: number;
  saveCalls: number;
  progressionEvents: number;
  genericEvents: number;
  navigationCalls: number;
}

interface RuntimeHarness {
  readonly summary: CanonicalLevelCatalogSummary;
  readonly catalog: LevelCatalogCapability;
  readonly state: { kind: LevelProgressionLevelState['kind'] };
  readonly gearbox: ScrewPuzzleGearbox;
  readonly trace: RuntimeTrace;
  releaseBase(): void;
}

test('GBX-S3-BUSY-001 rejects overlap before a second arm/Base call and releases busy after completion', async () => {
  const harness = createRuntime({ baseMode: 'deferred' });
  const projection = mustValue(harness.gearbox.openSelector(5));
  const first = harness.gearbox.challenge(projection, context('first'));
  assert.equal(harness.gearbox.running, true);
  const second = await harness.gearbox.challenge(projection, context('second'));
  assert.equal(second.ok, false);
  if (!second.ok) assert.equal(second.error.code, 'busy');
  await Promise.resolve();
  assert.equal(harness.trace.baseCalls, 1);
  harness.releaseBase();
  const completed = await first;
  assert.equal(completed.ok, true);
  assert.equal(harness.gearbox.running, false);
  assert.equal(harness.trace.baseCalls, 1);
  assert.equal(harness.trace.genericEvents, 1);

  const replay = await harness.gearbox.challenge(
    mustValue(harness.gearbox.openSelector(5)),
    context('after-release'),
  );
  assert.equal(replay.ok, true);
  assert.equal(harness.gearbox.running, false);
  assert.equal(harness.trace.baseCalls, 2);
});

test('orchestration publishes generic completion for factual failure and replay while forbidding progression effects for factual failure', async () => {
  const failureHarness = createRuntime({ baseMode: 'failed' });
  const failure = await failureHarness.gearbox.challenge(
    mustValue(failureHarness.gearbox.openSelector(5)),
    context('factual-failure'),
  );
  assert.equal(failure.ok, true);
  if (!failure.ok) assert.fail('Expected factual failure to complete Post.');
  assert.equal(failure.value.post.disposition, 'factual-failure');
  assert.deepEqual(failureHarness.trace, {
    baseCalls: 1,
    commandCalls: 0,
    saveCalls: 0,
    progressionEvents: 0,
    genericEvents: 1,
    navigationCalls: 0,
  });

  const replayHarness = createRuntime({ effect: 'replay' });
  replayHarness.state.kind = 'completed';
  const replay = await replayHarness.gearbox.challenge(
    mustValue(replayHarness.gearbox.openSelector(5)),
    context('replay'),
  );
  assert.equal(replay.ok, true);
  if (!replay.ok) assert.fail('Expected replay completion.');
  assert.equal(replay.value.post.disposition, 'replay');
  assert.equal(replayHarness.trace.commandCalls, 1);
  assert.equal(replayHarness.trace.saveCalls, 0);
  assert.equal(replayHarness.trace.progressionEvents, 0);
  assert.equal(replayHarness.trace.genericEvents, 1);
});

test('busy state is released after Preparation, Base, command and save failures', async () => {
  const cases = [
    { name: 'locked', options: { initialState: 'locked' as const }, code: 'challenge-disabled' },
    { name: 'base', options: { baseMode: 'error' as const }, code: 'base-failed' },
    { name: 'command', options: { commandError: true }, code: 'progression-command-failed' },
    { name: 'save', options: { saveError: true }, code: 'progression-save-failed' },
  ];

  for (const scenario of cases) {
    const harness = createRuntime(scenario.options);
    const projection = mustValue(harness.gearbox.openSelector(5));
    const result = await harness.gearbox.challenge(
      projection,
      context(scenario.name),
    );
    assert.equal(result.ok, false, scenario.name);
    if (!result.ok) {
      assert.equal(result.error.code, 'phase-failed');
      if (result.error.code === 'phase-failed') {
        assert.equal(result.error.error.code, scenario.code);
      }
    }
    assert.equal(harness.gearbox.running, false, scenario.name);
    const second = await harness.gearbox.challenge(
      mustValue(harness.gearbox.openSelector(5)),
      context(`${scenario.name}-again`),
    );
    assert.notEqual(
      second.ok ? 'success' : second.error.code,
      'busy',
      scenario.name,
    );
  }
});

function createRuntime(options: Readonly<{
  initialState?: LevelProgressionLevelState['kind'];
  baseMode?: 'passed' | 'failed' | 'error' | 'deferred';
  effect?: RecordPassedLevelReceipt['effect'];
  commandError?: boolean;
  saveError?: boolean;
}> = {}): RuntimeHarness {
  const trace: RuntimeTrace = {
    baseCalls: 0,
    commandCalls: 0,
    saveCalls: 0,
    progressionEvents: 0,
    genericEvents: 0,
    navigationCalls: 0,
  };
  const summary = mustValue(createLevelCatalogSummary(
    JSON.parse(catalogText),
    sha256,
  ));
  const catalog: LevelCatalogCapability = Object.freeze({
    getSummary: () => summary,
    getAvailability: (levelIndex) =>
      getLevelCatalogAvailability(summary, levelIndex),
  });
  const state = { kind: options.initialState ?? 'playable' };
  const progression: LevelProgressionCapability = Object.freeze({
    getLevelState(levelIndex) {
      return validateLevelProgressionLevelState({
        kind: state.kind,
        levelIndex,
      }, catalog);
    },
    async recordPassedLevel(runId, levelIndex) {
      trace.commandCalls += 1;
      if (options.commandError) {
        return err(Object.freeze({
          code: 'level-locked' as const,
          levelIndex: levelIndex as never,
          message: 'Injected command failure.',
        }));
      }
      const receipt = validateRecordPassedLevelReceipt({
        effect: options.effect ?? 'advanced',
        runId,
        levelIndex,
      }, catalog);
      return receipt.ok ? ok(receipt.value) : err(receipt.error);
    },
  });
  let release: (() => void) | null = null;
  let released = options.baseMode !== 'deferred';
  const base: ScrewPuzzleBaseLayer = Object.freeze({
    async run(input: Readonly<ScrewPuzzleRunInput>): Promise<BaseRunCompletion> {
      trace.baseCalls += 1;
      if (options.baseMode === 'error') {
        return err(createBaseRuntimeError(
          'injected-base-error',
          'Injected Base failure.',
        ));
      }
      if (options.baseMode === 'deferred' && !released) {
        await new Promise<void>((resolve) => { release = resolve; });
      }
      const outputContext = mustValue(
        createGearboxOutputValidationContext(catalog, input),
      );
      const output = validateScrewPuzzleRunOutput(
        options.baseMode === 'failed'
          ? failedOutput(outputContext)
          : passOutput(outputContext),
        outputContext,
      );
      return output.ok ? ok(output.value) : err(output.error);
    },
  });
  const selector = new SelectorModel(catalog, progression);
  const authority = new ScrewPuzzleRunAuthority();
  const seedSource: RunSeedSource = Object.freeze({
    async nextSeed() {
      return ok(mustValue(createRunSeed(18)));
    },
  });
  let clock = 1;
  const preparation = new ScrewPuzzlePreparationPhase(
    selector,
    catalog,
    base,
    { nextRunId: () => `orchestration-${clock}` },
    seedSource,
    { nowMs: () => clock++ },
    authority,
  );
  const events = new EventHub();
  events.subscribe(GEARBOX_COMPLETED, () => { trace.genericEvents += 1; });
  events.subscribe(
    SCREW_PUZZLE_PROGRESSION_CHANGED,
    () => { trace.progressionEvents += 1; },
  );
  const post = new ScrewPuzzlePostPhase(
    catalog,
    progression,
    {
      async saveProgression() {
        trace.saveCalls += 1;
        return options.saveError
          ? err(Object.freeze({
            code: 'save-failed' as const,
            message: 'Injected save failure.',
          }))
          : ok(Object.freeze({ persisted: true as const }));
      },
    },
    events,
    {
      afterProgressionChange() {
        trace.navigationCalls += 1;
      },
    },
    authority,
  );
  const gearbox = new ScrewPuzzleGearbox(
    selector,
    preparation,
    post,
    events,
  );
  return {
    summary,
    catalog,
    state,
    gearbox,
    trace,
    releaseBase() {
      released = true;
      release?.();
    },
  };
}

function context(source: string) {
  return Object.freeze({ requestedAtMs: 0, source });
}

function passOutput(context: CanonicalScrewPuzzleRunOutputValidationContext): unknown {
  const total = context.startFacts.totalScrewCount;
  return {
    outcome: { kind: 'passed', reason: 'board-cleared' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount: total,
      removedScrewCount: total,
      matchedScrewCount: total,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    },
    byColor: context.startFacts.colorInventory.map((row) => ({
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount: row.totalScrewCount,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    })),
    destination: {
      completedTargetBoxCount: context.resolvedLevel.expectedTripleCount,
      targetBoxCommittedScrewCount: total,
      temporaryTrayCommittedScrewCount: 0,
      remainingTargetColorQueueCount: 0,
    },
    settlement: settled(),
  };
}

function failedOutput(context: CanonicalScrewPuzzleRunOutputValidationContext): unknown {
  let matched = 3;
  let temporary = 5;
  const byColor = context.startFacts.colorInventory.map((row) => {
    const matchedScrewCount = Math.min(row.totalScrewCount, matched);
    matched -= matchedScrewCount;
    const temporaryTrayScrewCount = Math.min(
      row.totalScrewCount - matchedScrewCount,
      temporary,
    );
    temporary -= temporaryTrayScrewCount;
    return {
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount,
      temporaryTrayScrewCount,
      remainingScrewCount:
        row.totalScrewCount - matchedScrewCount - temporaryTrayScrewCount,
    };
  });
  return {
    outcome: { kind: 'failed', reason: 'temporary-tray-settled-full' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount: context.startFacts.totalScrewCount,
      removedScrewCount: 8,
      matchedScrewCount: 3,
      temporaryTrayScrewCount: 5,
      remainingScrewCount: context.startFacts.totalScrewCount - 8,
    },
    byColor,
    destination: {
      completedTargetBoxCount: 1,
      targetBoxCommittedScrewCount: 3,
      temporaryTrayCommittedScrewCount: 5,
      remainingTargetColorQueueCount:
        context.resolvedLevel.expectedTripleCount - 4,
    },
    settlement: settled(),
  };
}

function settled() {
  return {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  };
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E }): T {
  assert.equal(result.ok, true, result.ok ? undefined : JSON.stringify(result.error));
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  return result.value;
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}
