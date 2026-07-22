import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { ok } from '../../../assets/game-kit/src/core/result.ts';
import {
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
  type LevelProgressionCapability,
  type LevelProgressionLevelState,
} from '../../../assets/app/contracts/level-progression.ts';
import {
  SCREW_PUZZLE_GEARBOX_PHASES,
} from '../../../assets/app/gearbox/ScrewPuzzleGearbox.ts';
import { SelectorModel } from '../../../assets/app/gearbox/SelectorModel.ts';
import {
  ScrewPuzzlePreparationPhase,
} from '../../../assets/app/gearbox/ScrewPuzzlePreparationPhase.ts';
import {
  ScrewPuzzleRunAuthority,
  createGearboxOutputValidationContext,
} from '../../../assets/app/gearbox/output-context.ts';

const catalogText = readFileSync(new URL(
  '../../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
), 'utf8');

type StateKind = LevelProgressionLevelState['kind'];
type QueryItem =
  | Readonly<{ kind: 'state'; state: StateKind; index?: number }>
  | Readonly<{ kind: 'malformed'; value: unknown }>;

interface Trace {
  readonly queries: number[];
  readonly events: string[];
  readonly baseInputs: Readonly<ScrewPuzzleRunInput>[];
  baseCalls: number;
  runIds: number;
  seeds: number;
}

interface Harness {
  readonly summary: CanonicalLevelCatalogSummary;
  readonly catalog: LevelCatalogCapability;
  readonly selector: SelectorModel;
  readonly preparation: ScrewPuzzlePreparationPhase;
  readonly trace: Trace;
}

test('PRE-CON-001 and PRE-CON-002 expose exactly two phases and enforce final same-index authorization', async () => {
  assert.deepEqual(SCREW_PUZZLE_GEARBOX_PHASES, ['Preparation', 'Post']);
  const harness = createHarness({
    script: [state('playable'), state('playable')],
  });
  const projection = mustValue(harness.selector.open(5));
  assert.deepEqual(Reflect.ownKeys(projection), [
    'selectedLevelIndex', 'selectedLevelLabel', 'boardPreview', 'stateKind',
    'challengeEnabled', 'arrows',
  ]);
  assert.deepEqual(projection.selectedLevelLabel, { displayNumber: 6 });
  assert.deepEqual(projection.boardPreview, {
    levelId: 'level-06', sourceLayoutId: 'Customs6',
  });
  assert.equal(Object.isFrozen(projection), true);
  assert.equal(Object.isFrozen(projection.arrows), true);
  const snapshot = structuredClone(projection);
  assert.equal(harness.preparation.arm(projection).ok, true);
  const prepared = await harness.preparation.execute({
    requestedAtMs: 1,
    source: 'test',
  });
  assert.equal(prepared.ok, true);
  assert.deepEqual(projection, snapshot);
  assert.deepEqual(harness.trace.queries, [5, 5]);
  assert.deepEqual(harness.trace.events, [
    'query:5', 'query:5', 'run-id', 'seed', 'base:5',
  ]);
});

test('PRE-FIN-001 browses configured 0..9 without wrap and never calls Base', () => {
  const harness = createHarness({ stateByIndex: { 6: 'locked' } });
  let projection = mustValue(harness.selector.open(0));
  const visited = [projection.selectedLevelIndex as number];
  for (let levelIndex = 1; levelIndex < 10; levelIndex += 1) {
    projection = mustValue(harness.selector.browse(projection, 'next'));
    visited.push(projection.selectedLevelIndex as number);
  }
  assert.deepEqual(visited, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(projection.arrows.nextAvailable, false);
  const beyond = harness.selector.browse(projection, 'next');
  assert.equal(beyond.ok, false);
  if (!beyond.ok) {
    assert.equal(beyond.error.code, 'selector-contract-error');
    assert.equal(beyond.error.invariant, 'arrow-unavailable');
  }
  const level5 = mustValue(harness.selector.open(5));
  const level6 = mustValue(harness.selector.browse(level5, 'next'));
  assert.equal(level6.stateKind, 'locked');
  assert.equal(level6.challengeEnabled, false);
  assert.equal(harness.trace.baseCalls, 0);
});

test('PRE-FIN-002 locked, stale, malformed, mismatched, unconfigured and invalid scalar sources fail before Base', async () => {
  const cases: Array<Readonly<{
    name: string;
    levelIndex: number;
    options: Parameters<typeof createHarness>[0];
    expectedCode?: string;
  }>> = [
    { name: 'locked', levelIndex: 5, options: { script: [state('locked')] }, expectedCode: 'challenge-disabled' },
    { name: 'stale', levelIndex: 5, options: { script: [state('playable'), state('locked')] }, expectedCode: 'challenge-not-authorized' },
    { name: 'malformed', levelIndex: 5, options: { script: [state('playable'), malformed({ kind: 'playable', levelIndex: 5, extra: true })] }, expectedCode: 'challenge-not-authorized' },
    { name: 'mismatched', levelIndex: 5, options: { script: [state('playable'), state('playable', 4)] }, expectedCode: 'challenge-not-authorized' },
    { name: 'bad-run-id', levelIndex: 5, options: { runId: '', script: [state('playable'), state('playable')] }, expectedCode: 'invalid-run-id' },
    { name: 'bad-seed', levelIndex: 5, options: { seed: -1, script: [state('playable'), state('playable')] }, expectedCode: 'invalid-run-seed' },
  ];

  for (const scenario of cases) {
    const harness = createHarness(scenario.options);
    const projection = mustValue(harness.selector.open(scenario.levelIndex));
    assert.equal(harness.preparation.arm(projection).ok, true, scenario.name);
    const result = await harness.preparation.execute({
      requestedAtMs: 1,
      source: scenario.name,
    });
    assert.equal(result.ok, false, scenario.name);
    if (!result.ok) assert.equal(result.error.code, scenario.expectedCode);
    assert.equal(harness.trace.baseCalls, 0, scenario.name);
  }

  const absent = createHarness().selector.open(10);
  assert.equal(absent.ok, false);
  if (!absent.ok) assert.equal(absent.error.code, 'level-not-configured');
});

test('PRE-FIN-003 playable and completed-replayable each invoke Base once with exact immutable input', async () => {
  for (const [levelIndex, stateKind] of [
    [5, 'playable'],
    [0, 'completed'],
  ] as const) {
    const harness = createHarness({
      script: [state(stateKind), state(stateKind)],
    });
    const projection = mustValue(harness.selector.open(levelIndex));
    assert.equal(harness.preparation.arm(projection).ok, true);
    const result = await harness.preparation.execute({
      requestedAtMs: 1,
      source: 'accepted',
    });
    assert.equal(result.ok, true);
    assert.equal(harness.trace.baseCalls, 1);
    assert.equal(harness.trace.runIds, 1);
    assert.equal(harness.trace.seeds, 1);
    assert.deepEqual(harness.trace.baseInputs, [{ levelIndex, randomSeed: 18 }]);
    assert.equal(Object.isFrozen(harness.trace.baseInputs[0]), true);
    if (result.ok) {
      assert.deepEqual(Reflect.ownKeys(result.value), [
        'runId', 'input', 'output', 'startedAtMs', 'endedAtMs',
      ]);
    }
  }
});

function createHarness(options: Readonly<{
  script?: readonly QueryItem[];
  stateByIndex?: Readonly<Record<number, StateKind>>;
  runId?: unknown;
  seed?: unknown;
}> = {}): Harness {
  const trace: Trace = {
    queries: [], events: [], baseInputs: [], baseCalls: 0, runIds: 0, seeds: 0,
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
  const script = [...(options.script ?? [])];
  const progression: LevelProgressionCapability = Object.freeze({
    getLevelState(levelIndex) {
      trace.queries.push(levelIndex);
      trace.events.push(`query:${levelIndex}`);
      const item = script.shift();
      if (item?.kind === 'malformed') {
        return ok(item.value as never);
      }
      const stateKind = item?.kind === 'state'
        ? item.state
        : options.stateByIndex?.[levelIndex] ?? 'playable';
      const returnedIndex = item?.kind === 'state' && item.index !== undefined
        ? item.index
        : levelIndex;
      return validateLevelProgressionLevelState({
        kind: stateKind,
        levelIndex: returnedIndex,
      }, catalog);
    },
    async recordPassedLevel() {
      throw new Error('Preparation must not issue progression commands.');
    },
  });
  const base: ScrewPuzzleBaseLayer = Object.freeze({
    async run(input: Readonly<ScrewPuzzleRunInput>): Promise<BaseRunCompletion> {
      trace.baseCalls += 1;
      trace.baseInputs.push(input);
      trace.events.push(`base:${input.levelIndex}`);
      const context = mustValue(createGearboxOutputValidationContext(catalog, input));
      const output = validateScrewPuzzleRunOutput(passOutput(context), context);
      if (!output.ok) throw new Error(JSON.stringify(output.error));
      return ok(output.value);
    },
  });
  const selector = new SelectorModel(catalog, progression);
  const seedSource: RunSeedSource = Object.freeze({
    async nextSeed() {
      trace.seeds += 1;
      trace.events.push('seed');
      const seed = createRunSeed(options.seed ?? 18);
      return seed.ok ? ok(seed.value) : ok(options.seed as never);
    },
  });
  let clock = 100;
  const preparation = new ScrewPuzzlePreparationPhase(
    selector,
    catalog,
    base,
    {
      nextRunId() {
        trace.runIds += 1;
        trace.events.push('run-id');
        return options.runId ?? `run-${trace.runIds}`;
      },
    },
    seedSource,
    { nowMs: () => clock++ },
    new ScrewPuzzleRunAuthority(),
  );
  return { summary, catalog, selector, preparation, trace };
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

function state(value: StateKind, index?: number): QueryItem {
  return Object.freeze({ kind: 'state', state: value, ...(index === undefined ? {} : { index }) });
}

function malformed(value: unknown): QueryItem {
  return Object.freeze({ kind: 'malformed', value });
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E }): T {
  assert.equal(result.ok, true, result.ok ? undefined : JSON.stringify(result.error));
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  return result.value;
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}
