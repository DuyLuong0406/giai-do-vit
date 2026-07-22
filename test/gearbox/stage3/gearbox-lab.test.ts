import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { EventHub } from '../../../assets/game-kit/src/core/EventHub.ts';
import { GEARBOX_COMPLETED } from '../../../assets/game-kit/src/core/Gearbox.ts';
import { err, ok } from '../../../assets/game-kit/src/core/result.ts';
import {
  createRunSeed,
  validateScrewPuzzleRunOutput,
  type BaseRunCompletion,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type RunSeedSource,
  type ScrewPuzzleBaseLayer,
  type ScrewPuzzleCompletedRun,
  type ScrewPuzzleRunInput,
} from '../../../assets/app/contracts/base-run.ts';
import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  type LevelCatalogCapability,
} from '../../../assets/app/contracts/level-catalog.ts';
import {
  validateLevelProgressionLevelState,
  validateRecordPassedLevelReceipt,
  type LevelProgressionCapability,
} from '../../../assets/app/contracts/level-progression.ts';
import { SelectorModel } from '../../../assets/app/gearbox/SelectorModel.ts';
import { ScrewPuzzleGearbox } from '../../../assets/app/gearbox/ScrewPuzzleGearbox.ts';
import { ScrewPuzzlePreparationPhase } from '../../../assets/app/gearbox/ScrewPuzzlePreparationPhase.ts';
import {
  SCREW_PUZZLE_PROGRESSION_CHANGED,
  ScrewPuzzlePostPhase,
} from '../../../assets/app/gearbox/ScrewPuzzlePostPhase.ts';
import {
  GearboxLab,
  GearboxLabTraceRecorder,
  createGearboxLabScenario,
  type GearboxLabRuntime,
  type GearboxLabScenario,
} from '../../../assets/app/gearbox/lab/GearboxLab.ts';
import {
  ScrewPuzzleRunAuthority,
  createGearboxOutputValidationContext,
} from '../../../assets/app/gearbox/output-context.ts';

const catalogText = readFileSync(new URL(
  '../../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
), 'utf8');

test('GBX-S3-LAB-001 validates immutable versioned scenarios and runs Preparation, Post and full Gearbox separately', async () => {
  const accepted = createGearboxLabScenario({
    schemaVersion: 1,
    scenarioId: 'level-6-seed-18',
    levelIndex: 5,
    randomSeed: 18,
  });
  assert.equal(accepted.ok, true);
  if (!accepted.ok) assert.fail(JSON.stringify(accepted.error));
  assert.equal(Object.isFrozen(accepted.value), true);
  assert.deepEqual(Reflect.ownKeys(accepted.value), [
    'schemaVersion', 'scenarioId', 'levelIndex', 'randomSeed',
  ]);
  const rejected = createGearboxLabScenario({ ...accepted.value, extra: true });
  assert.equal(rejected.ok, false);
  if (!rejected.ok) assert.equal(rejected.error.code, 'invalid-lab-scenario');

  const lab = new GearboxLab(createLabRuntime);
  const preparedRecord = mustValue(await lab.runPreparation(accepted.value));
  assert.equal(preparedRecord.mode, 'preparation');
  const preparedResult = preparedRecord.result as {
    readonly ok: boolean;
    readonly value?: ScrewPuzzleCompletedRun;
  };
  assert.equal(preparedResult.ok, true);
  assert.ok(preparedResult.value);
  assert.deepEqual(
    preparedRecord.trace.map((entry) => entry.kind),
    ['query', 'query', 'seed', 'base-input', 'base-output'],
  );

  const postRecord = mustValue(await lab.runPost(
    accepted.value,
    preparedResult.value!,
  ));
  assert.equal(postRecord.mode, 'post');
  assert.deepEqual(postRecord.trace.map((entry) => entry.kind), [
    'command', 'save', 'progression-event', 'navigate',
  ]);

  const together = mustValue(await lab.runTogether(accepted.value));
  assert.equal(together.mode, 'together');
  assert.match(together.digest, /^fnv1a32-[a-f0-9]{8}$/);
  assert.deepEqual(together.trace.map((entry) => entry.kind), [
    'query', 'query', 'seed', 'base-input', 'base-output', 'command',
    'save', 'progression-event', 'navigate', 'gearbox-completed',
  ]);
});

test('GBX-S3-COMPARE-001 compares controlled levels/seeds and executes all ten configured levels', async () => {
  const lab = new GearboxLab(createLabRuntime);
  const scenarios = [
    scenario('same-a', 5, 18),
    scenario('same-b', 5, 18),
    scenario('seed-change', 5, 19),
    ...Array.from({ length: 10 }, (_, levelIndex) =>
      scenario(`level-${levelIndex}`, levelIndex, 0)),
  ];
  const comparison = mustValue(await lab.compare(scenarios));
  assert.equal(comparison.records.length, 13);
  assert.equal(
    comparison.sameScenarioDeterminism[0].equalToPreviousSameInput,
    null,
  );
  assert.equal(
    comparison.sameScenarioDeterminism[1].equalToPreviousSameInput,
    true,
  );
  assert.notEqual(
    comparison.records[0].digest,
    comparison.records[2].digest,
  );
  assert.notEqual(
    comparison.records[3].digest,
    comparison.records[10].digest,
    'real Level 0 and Level 7 outputs must compare differently',
  );
  assert.equal(comparison.records[0].scenario.scenarioId, 'same-a');
  assert.equal(comparison.records[1].scenario.scenarioId, 'same-b');
  assert.deepEqual(
    comparison.records.slice(3).map((record) =>
      record.scenario.levelIndex),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  );
  assert.equal(
    comparison.records.every((record) =>
      (record.result as { ok?: unknown }).ok === true),
    true,
  );
});

function createLabRuntime(
  scenarioValue: Readonly<GearboxLabScenario>,
): Readonly<GearboxLabRuntime> {
  const trace = new GearboxLabTraceRecorder();
  const summary = mustValue(createLevelCatalogSummary(
    JSON.parse(catalogText),
    sha256,
  ));
  const catalog: LevelCatalogCapability = Object.freeze({
    getSummary: () => summary,
    getAvailability: (levelIndex) =>
      getLevelCatalogAvailability(summary, levelIndex),
  });
  const progression: LevelProgressionCapability = Object.freeze({
    getLevelState(levelIndex) {
      trace.record('query', { levelIndex });
      return validateLevelProgressionLevelState({
        kind: 'playable',
        levelIndex,
      }, catalog);
    },
    async recordPassedLevel(runId, levelIndex) {
      trace.record('command', { runId, levelIndex });
      const receipt = validateRecordPassedLevelReceipt({
        effect: levelIndex === 9 ? 'catalog-completed' : 'advanced',
        runId,
        levelIndex,
      }, catalog);
      return receipt.ok ? ok(receipt.value) : err(receipt.error);
    },
  });
  const base: ScrewPuzzleBaseLayer = Object.freeze({
    async run(input: Readonly<ScrewPuzzleRunInput>): Promise<BaseRunCompletion> {
      trace.record('base-input', input);
      const context = mustValue(
        createGearboxOutputValidationContext(catalog, input),
      );
      const output = validateScrewPuzzleRunOutput(passOutput(context), context);
      if (!output.ok) return err(output.error);
      trace.record('base-output', output.value);
      return ok(output.value);
    },
  });
  const selector = new SelectorModel(catalog, progression);
  const authority = new ScrewPuzzleRunAuthority();
  const seedSource: RunSeedSource = Object.freeze({
    async nextSeed() {
      trace.record('seed', { randomSeed: scenarioValue.randomSeed });
      return ok(mustValue(createRunSeed(scenarioValue.randomSeed)));
    },
  });
  let clock = 10;
  const preparation = new ScrewPuzzlePreparationPhase(
    selector,
    catalog,
    base,
    {
      nextRunId: () =>
        `lab-${scenarioValue.levelIndex}-${scenarioValue.randomSeed}`,
    },
    seedSource,
    { nowMs: () => clock++ },
    authority,
  );
  const events = new EventHub();
  events.subscribe(SCREW_PUZZLE_PROGRESSION_CHANGED, ({ receipt }) => {
    trace.record('progression-event', receipt);
  });
  events.subscribe(GEARBOX_COMPLETED, (completion) => {
    trace.record('gearbox-completed', completion);
  });
  const post = new ScrewPuzzlePostPhase(
    catalog,
    progression,
    {
      async saveProgression(receipt) {
        trace.record('save', receipt);
        return ok(Object.freeze({ persisted: true as const }));
      },
    },
    events,
    {
      afterProgressionChange(receipt) {
        trace.record('navigate', receipt);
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
  return Object.freeze({
    gearbox,
    preparation,
    post,
    trace,
    catalog,
    authority,
  });
}

function scenario(
  scenarioId: string,
  levelIndex: number,
  randomSeed: number,
): Readonly<GearboxLabScenario> {
  return mustValue(createGearboxLabScenario({
    schemaVersion: 1,
    scenarioId,
    levelIndex,
    randomSeed,
  }));
}

function passOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): unknown {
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
    settlement: {
      outstandingReservationCount: 0,
      activeTransferCount: 0,
      activeReplacementCount: 0,
      activeDrainCount: 0,
      pendingTerminalTransactionCount: 0,
    },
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
