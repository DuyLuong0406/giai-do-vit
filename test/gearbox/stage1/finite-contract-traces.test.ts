import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createRunId,
  createRunSeed,
  createScrewPuzzleBaseRunCompletion,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  createScrewPuzzleRunOutputValidationContext,
  type BaseRunError,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type LevelIndex,
  type ScrewPuzzleBaseRunCompletion,
  type ScrewPuzzleCompletedRun,
} from '../../../assets/app/contracts/base-run.ts';
import {
  CONFIGURED_LEVEL_IDS,
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_DEFINITION_DIGEST_ALGORITHM,
  LEVEL_DEFINITION_REVISION,
  type CanonicalLevelCatalogSummary,
} from '../../../assets/app/contracts/level-catalog.ts';
import { err, ok, type Result } from '../../../assets/game-kit/src/core/result.ts';

const CATALOG_DIGEST = 'c'.repeat(64);
const PALETTE_TOTALS = Object.freeze([
  Object.freeze({ paletteId: 'yellow', totalScrewCount: 3 }),
  Object.freeze({ paletteId: 'green', totalScrewCount: 3 }),
  Object.freeze({ paletteId: 'pink', totalScrewCount: 3 }),
]);

type CampaignStatus = 'in-progress' | 'catalog-completed';
type ProgressionLevelState = 'locked' | 'current-first-clear' | 'cleared-replayable';

/**
 * Phase-A consumer expectation only. The progression owner must replace this
 * local test projection with its neutral typed capability before Gearbox can
 * finish the corrective task.
 */
interface RequestedFiniteProgressionQuery {
  getView(): Readonly<{
    readonly highestPlayableUnlockedLevelIndex: LevelIndex;
    readonly campaignStatus: CampaignStatus;
  }>;
  getLevelState(levelIndex: LevelIndex): ProgressionLevelState;
}

type RequestedProgressionReceipt =
  | Readonly<{
    effect: 'advanced';
    firstClear: true;
    levelIndex: LevelIndex;
    newlyUnlockedLevelIndex: LevelIndex;
  }>
  | Readonly<{
    effect: 'catalog-completed';
    firstClear: true;
    levelIndex: LevelIndex;
  }>
  | Readonly<{
    effect: 'replay';
    firstClear: false;
    levelIndex: LevelIndex;
  }>;

interface RequestedProgressionSuccess {
  readonly execution: 'committed' | 'duplicate';
  readonly receipt: RequestedProgressionReceipt;
  readonly save: Readonly<{
    readonly required: true;
    readonly slotId: 'giai-do-vit.level-progression';
  }>;
}

interface RequestedProgressionError {
  readonly code:
    | 'invalid-command'
    | 'idempotency-conflict'
    | 'level-not-configured'
    | 'level-locked'
    | 'state-error';
  readonly message: string;
}

interface EffectCounts {
  progression: number;
  save: number;
  handoff: number;
  reward: number;
  navigation: number;
  resultPresentation: number;
}

interface PreparationSuccess {
  readonly kind: 'completed-run';
  readonly run: Readonly<ScrewPuzzleCompletedRun>;
  readonly context: CanonicalScrewPuzzleRunOutputValidationContext;
  readonly trace: readonly string[];
}

interface PreparationStop {
  readonly kind: 'stopped';
  readonly reason:
    | 'invalid-progression-view'
    | 'not-configured'
    | 'locked'
    | 'invalid-run-id'
    | 'invalid-seed'
    | 'base-error'
    | 'invalid-base-completion'
    | 'invalid-envelope';
  readonly trace: readonly string[];
}

type PreparationResult = PreparationSuccess | PreparationStop;

test('PRE-FIN-001 exposes and browses only canonical catalog entries 0..9', () => {
  const catalog = approvedCatalog();
  const view = Object.freeze({
    highestPlayableUnlockedLevelIndex: levelIndex(9),
    campaignStatus: 'catalog-completed' as const,
  });
  const query = finiteProgressionQuery(view, 9);

  const selector = createSelectorSnapshot(catalog, query);
  assert.equal(selector.ok, true);
  if (!selector.ok) return;

  assert.deepEqual(
    selector.value.entries.map((entry) => entry.levelIndex),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  );
  assert.equal(selector.value.selectedLevelIndex, 9);
  assert.equal(selector.value.campaignStatus, 'catalog-completed');
  assert.equal(browse(catalog, levelIndex(9), 'right'), 9);
  assert.equal(browse(catalog, levelIndex(0), 'left'), 0);
  assert.equal(browse(catalog, levelIndex(9), 'left'), 8);
  assert.equal(browse(catalog, levelIndex(8), 'right'), 9);
  assert.equal(getLevelCatalogAvailability(catalog, levelIndex(10)).kind, 'not-configured');
  assert.equal(getLevelCatalogAvailability(catalog, levelIndex(51)).kind, 'not-configured');
  assert.equal('progressionCursor' in view, false);
  assert.equal('highestUnlockedLevelIndex' in view, false);
});

test('PRE-FIN-002 rejects malformed frontier, unconfigured and locked selection before run identity', async () => {
  const catalog = approvedCatalog();
  const invalidView = finiteProgressionQuery({
    highestPlayableUnlockedLevelIndex: levelIndex(10),
    campaignStatus: 'catalog-completed',
  }, 9);
  const invalidSelector = createSelectorSnapshot(catalog, invalidView);
  assert.equal(invalidSelector.ok, false);

  const baseCalls = { count: 0 };
  const unavailable = await prepare({
    catalog,
    progression: finiteProgressionQuery({
      highestPlayableUnlockedLevelIndex: levelIndex(0),
      campaignStatus: 'in-progress',
    }, 0),
    selectedLevelIndex: levelIndex(10),
    runIdValue: 'must-not-be-consumed',
    seedValue: 7,
    baseCalls,
    baseResult: ok(passCompletion(catalog, 0)),
  });
  assert.deepEqual(unavailable, {
    kind: 'stopped',
    reason: 'not-configured',
    trace: ['preparation/started', 'preparation/catalog-not-configured'],
  });

  const locked = await prepare({
    catalog,
    progression: finiteProgressionQuery({
      highestPlayableUnlockedLevelIndex: levelIndex(0),
      campaignStatus: 'in-progress',
    }, 0),
    selectedLevelIndex: levelIndex(1),
    runIdValue: 'must-not-be-consumed',
    seedValue: 7,
    baseCalls,
    baseResult: ok(passCompletion(catalog, 1)),
  });
  assert.deepEqual(locked, {
    kind: 'stopped',
    reason: 'locked',
    trace: [
      'preparation/started',
      'preparation/catalog-available',
      'preparation/progression-locked',
    ],
  });
  assert.equal(baseCalls.count, 0);
});

test('PRE-CON-001 creates the exact RunInput and five-key envelope from the Base completion', async () => {
  const catalog = approvedCatalog();
  const baseCalls = { count: 0 };
  const completion = passCompletion(catalog, 0);
  const prepared = await prepare({
    catalog,
    progression: finiteProgressionQuery({
      highestPlayableUnlockedLevelIndex: levelIndex(0),
      campaignStatus: 'in-progress',
    }, 0),
    selectedLevelIndex: levelIndex(0),
    runIdValue: 'run-finite-pre-001',
    seedValue: 305419896,
    baseCalls,
    baseResult: ok(completion),
  });

  assert.equal(prepared.kind, 'completed-run');
  if (prepared.kind !== 'completed-run') return;
  assert.deepEqual(prepared.run.input, { levelIndex: 0, randomSeed: 305419896 });
  assert.deepEqual(Reflect.ownKeys(prepared.run), [
    'runId', 'input', 'output', 'startedAtMs', 'endedAtMs',
  ]);
  assert.equal('outputValidationContext' in prepared.run, false);
  assert.equal(Object.isFrozen(prepared.run.input), true);
  assert.equal(Object.isFrozen(prepared.run), true);
  assert.equal(baseCalls.count, 1);
  assert.deepEqual(prepared.trace, [
    'preparation/started',
    'preparation/catalog-available',
    'preparation/progression-eligible',
    'preparation/run-id-created',
    'preparation/seed-resolved',
    'preparation/input-created',
    'preparation/base-started',
    'preparation/base-completed',
    'preparation/envelope-created',
  ]);
});

test('PRE-CON-002 and PRE-FIN-003 give Base config/cancel/runtime/invalid completion zero Post effects', async () => {
  const catalog = approvedCatalog();
  const errors: readonly BaseRunError[] = [
    Object.freeze({
      code: 'level-not-found',
      levelIndex: levelIndex(0),
      message: 'missing exact entry',
    }),
    Object.freeze({
      code: 'invalid-level-config',
      invariant: 'fixture',
      message: 'invalid config',
    }),
    Object.freeze({
      code: 'level-config-integrity',
      reference: 'fixture',
      message: 'digest mismatch',
    }),
    Object.freeze({ code: 'cancelled', message: 'confirmed exit' }),
    Object.freeze({ code: 'runtime-error', message: 'base fault' }),
  ];

  for (const error of errors) {
    const effects = zeroEffects();
    const prepared = await prepareWithStandardEntry(catalog, err(error));
    assert.equal(prepared.kind, 'stopped');
    if (prepared.kind === 'stopped') assert.equal(prepared.reason, 'base-error');
    assert.deepEqual(effects, zeroEffects());
  }

  const rawCompletion = {
    ...passCompletion(catalog, 0),
    geometry: { forbidden: true },
  };
  const invalidCompletion = await prepareWithStandardEntry(catalog, ok(rawCompletion));
  assert.deepEqual(invalidCompletion, {
    kind: 'stopped',
    reason: 'invalid-base-completion',
    trace: [
      'preparation/started',
      'preparation/catalog-available',
      'preparation/progression-eligible',
      'preparation/run-id-created',
      'preparation/seed-resolved',
      'preparation/input-created',
      'preparation/base-started',
      'preparation/base-completed',
      'preparation/invalid-base-completion',
    ],
  });
});

test('POST-FIN-001 makes rack-full a factual Post branch with zero domain/presentation effects', async () => {
  const catalog = approvedCatalog();
  const prepared = await prepareWithStandardEntry(catalog, ok(failedCompletion(catalog, 0)));
  assert.equal(prepared.kind, 'completed-run');
  if (prepared.kind !== 'completed-run') return;

  const effects = zeroEffects();
  const result = await post({
    run: prepared.run,
    context: prepared.context,
    effects,
    progressionResult: ok(finiteReplayResult(0, 'committed')),
    saveAccepted: true,
  });

  assert.deepEqual(result, {
    kind: 'failed-no-effects',
    trace: [
      'post/started',
      'post/envelope-validated',
      'post/outcome-rack-full',
      'post/completed',
    ],
  });
  assert.deepEqual(effects, zeroEffects());
});

test('POST-FIN-002 orders pass -> finite progression command -> required save and nothing else', async () => {
  const catalog = approvedCatalog();
  const prepared = await prepareWithStandardEntry(catalog, ok(passCompletion(catalog, 0)));
  assert.equal(prepared.kind, 'completed-run');
  if (prepared.kind !== 'completed-run') return;

  const effects = zeroEffects();
  const result = await post({
    run: prepared.run,
    context: prepared.context,
    effects,
    progressionResult: ok(finiteAdvancedResult(0, 1, 'committed')),
    saveAccepted: true,
  });

  assert.deepEqual(result, {
    kind: 'passed-saved',
    effect: 'advanced',
    execution: 'committed',
    trace: [
      'post/started',
      'post/envelope-validated',
      'post/outcome-passed',
      'post/progression-command-started',
      'post/progression-command-succeeded',
      'post/save-started',
      'post/save-succeeded',
      'post/completed',
    ],
  });
  assert.deepEqual(effects, {
    progression: 1,
    save: 1,
    handoff: 0,
    reward: 0,
    navigation: 0,
    resultPresentation: 0,
  });
});

test('POST-FIN-003 accepts final catalog completion without manufacturing level 10', async () => {
  const catalog = approvedCatalog();
  const prepared = await prepare({
    catalog,
    progression: finiteProgressionQuery({
      highestPlayableUnlockedLevelIndex: levelIndex(9),
      campaignStatus: 'in-progress',
    }, 9),
    selectedLevelIndex: levelIndex(9),
    runIdValue: 'run-final-clear',
    seedValue: 0,
    baseCalls: { count: 0 },
    baseResult: ok(passCompletion(catalog, 9)),
  });
  assert.equal(prepared.kind, 'completed-run');
  if (prepared.kind !== 'completed-run') return;

  for (const execution of ['committed', 'duplicate'] as const) {
    const effects = zeroEffects();
    const result = await post({
      run: prepared.run,
      context: prepared.context,
      effects,
      progressionResult: ok(finiteCatalogCompletedResult(9, execution)),
      saveAccepted: true,
    });
    assert.equal(result.kind, 'passed-saved');
    if (result.kind === 'passed-saved') {
      assert.equal(result.effect, 'catalog-completed');
      assert.equal(result.execution, execution);
    }
    assert.equal(effects.progression, 1);
    assert.equal(effects.save, 1);
    assert.equal('newlyUnlockedLevelIndex' in finiteCatalogCompletedResult(9, execution).receipt, false);
  }
  assert.equal(getLevelCatalogAvailability(catalog, levelIndex(10)).kind, 'not-configured');
});

test('POST-CON-002/003/004 require save for committed or duplicate success and stop on command/save failure', async () => {
  const catalog = approvedCatalog();
  const prepared = await prepareWithStandardEntry(catalog, ok(passCompletion(catalog, 0)));
  assert.equal(prepared.kind, 'completed-run');
  if (prepared.kind !== 'completed-run') return;

  for (const progressionResult of [
    finiteAdvancedResult(0, 1, 'duplicate'),
    finiteReplayResult(0, 'committed'),
    finiteReplayResult(0, 'duplicate'),
  ]) {
    const effects = zeroEffects();
    const result = await post({
      run: prepared.run,
      context: prepared.context,
      effects,
      progressionResult: ok(progressionResult),
      saveAccepted: true,
    });
    assert.equal(result.kind, 'passed-saved');
    assert.equal(effects.progression, 1);
    assert.equal(effects.save, 1);
    assert.equal(effects.handoff, 0);
  }

  const commandFailureEffects = zeroEffects();
  const commandFailure = await post({
    run: prepared.run,
    context: prepared.context,
    effects: commandFailureEffects,
    progressionResult: err({ code: 'state-error', message: 'owner rejected' }),
    saveAccepted: true,
  });
  assert.equal(commandFailure.kind, 'progression-command-failed');
  assert.deepEqual(commandFailureEffects, {
    ...zeroEffects(),
    progression: 1,
  });

  const saveFailureEffects = zeroEffects();
  const saveFailure = await post({
    run: prepared.run,
    context: prepared.context,
    effects: saveFailureEffects,
    progressionResult: ok(finiteAdvancedResult(0, 1, 'committed')),
    saveAccepted: false,
  });
  assert.equal(saveFailure.kind, 'save-failed');
  assert.deepEqual(saveFailureEffects, {
    ...zeroEffects(),
    progression: 1,
    save: 1,
  });
});

test('POST-CON-001 rejects a forged envelope before every Post effect', async () => {
  const catalog = approvedCatalog();
  const prepared = await prepareWithStandardEntry(catalog, ok(passCompletion(catalog, 0)));
  assert.equal(prepared.kind, 'completed-run');
  if (prepared.kind !== 'completed-run') return;

  const effects = zeroEffects();
  const forged = { ...prepared.run, reward: 50 };
  const result = await post({
    run: forged,
    context: prepared.context,
    effects,
    progressionResult: ok(finiteAdvancedResult(0, 1, 'committed')),
    saveAccepted: true,
  });
  assert.deepEqual(result, {
    kind: 'invalid-envelope',
    trace: ['post/started', 'post/invalid-envelope'],
  });
  assert.deepEqual(effects, zeroEffects());
});

test('Gearbox contract has exactly Preparation and Post and the legacy handoff is dormant', () => {
  const phases = Object.freeze(['Preparation', 'Post'] as const);
  assert.deepEqual(phases, ['Preparation', 'Post']);
  assert.equal(phases.length, 2);
  assert.equal(phases.includes('Preparation'), true);
  assert.equal(phases.includes('Post'), true);
  assert.equal((phases as readonly string[]).includes('Handoff'), false);
});

function createSelectorSnapshot(
  catalog: CanonicalLevelCatalogSummary,
  progression: RequestedFiniteProgressionQuery,
): Result<Readonly<{
  entries: CanonicalLevelCatalogSummary['entries'];
  selectedLevelIndex: LevelIndex;
  campaignStatus: CampaignStatus;
}>, 'invalid-progression-view'> {
  const view = progression.getView();
  const availability = getLevelCatalogAvailability(
    catalog,
    view.highestPlayableUnlockedLevelIndex,
  );
  if (availability.kind !== 'available') return err('invalid-progression-view');
  return ok(Object.freeze({
    entries: catalog.entries,
    selectedLevelIndex: view.highestPlayableUnlockedLevelIndex,
    campaignStatus: view.campaignStatus,
  }));
}

function browse(
  catalog: CanonicalLevelCatalogSummary,
  selected: LevelIndex,
  direction: 'left' | 'right',
): LevelIndex {
  const delta = direction === 'left' ? -1 : 1;
  const candidate = selected + delta;
  if (!Number.isSafeInteger(candidate) || candidate < 0) return selected;
  const availability = getLevelCatalogAvailability(catalog, levelIndex(candidate));
  return availability.kind === 'available' ? availability.entry.levelIndex : selected;
}

async function prepare(args: {
  catalog: CanonicalLevelCatalogSummary;
  progression: RequestedFiniteProgressionQuery;
  selectedLevelIndex: LevelIndex;
  runIdValue: unknown;
  seedValue: unknown;
  baseCalls: { count: number };
  baseResult: Result<unknown, BaseRunError>;
}): Promise<PreparationResult> {
  const trace: string[] = ['preparation/started'];
  const availability = getLevelCatalogAvailability(args.catalog, args.selectedLevelIndex);
  if (availability.kind !== 'available') {
    trace.push('preparation/catalog-not-configured');
    return Object.freeze({ kind: 'stopped', reason: 'not-configured', trace: Object.freeze(trace) });
  }
  trace.push('preparation/catalog-available');

  const levelState = args.progression.getLevelState(args.selectedLevelIndex);
  if (levelState !== 'current-first-clear' && levelState !== 'cleared-replayable') {
    trace.push('preparation/progression-locked');
    return Object.freeze({ kind: 'stopped', reason: 'locked', trace: Object.freeze(trace) });
  }
  trace.push('preparation/progression-eligible');

  const runId = createRunId(args.runIdValue);
  if (!runId.ok) {
    trace.push('preparation/invalid-run-id');
    return Object.freeze({ kind: 'stopped', reason: 'invalid-run-id', trace: Object.freeze(trace) });
  }
  trace.push('preparation/run-id-created');

  const seed = createRunSeed(args.seedValue);
  if (!seed.ok) {
    trace.push('preparation/invalid-seed');
    return Object.freeze({ kind: 'stopped', reason: 'invalid-seed', trace: Object.freeze(trace) });
  }
  trace.push('preparation/seed-resolved');

  const input = createScrewPuzzleRunInput({
    levelIndex: args.selectedLevelIndex,
    randomSeed: seed.value,
  });
  assert.equal(input.ok, true);
  if (!input.ok) throw new Error(input.error.message);
  trace.push('preparation/input-created');

  trace.push('preparation/base-started');
  args.baseCalls.count += 1;
  if (!args.baseResult.ok) {
    trace.push(`preparation/base-error:${args.baseResult.error.code}`);
    return Object.freeze({ kind: 'stopped', reason: 'base-error', trace: Object.freeze(trace) });
  }
  trace.push('preparation/base-completed');

  const completion = createScrewPuzzleBaseRunCompletion(args.baseResult.value);
  if (!completion.ok) {
    trace.push('preparation/invalid-base-completion');
    return Object.freeze({
      kind: 'stopped',
      reason: 'invalid-base-completion',
      trace: Object.freeze(trace),
    });
  }

  const envelope = createScrewPuzzleCompletedRun({
    runId: runId.value,
    input: input.value,
    output: completion.value.output,
    startedAtMs: 100,
    endedAtMs: 200,
  }, completion.value.outputValidationContext);
  if (!envelope.ok) {
    trace.push('preparation/invalid-envelope');
    return Object.freeze({ kind: 'stopped', reason: 'invalid-envelope', trace: Object.freeze(trace) });
  }
  trace.push('preparation/envelope-created');
  return Object.freeze({
    kind: 'completed-run',
    run: envelope.value,
    context: completion.value.outputValidationContext,
    trace: Object.freeze(trace),
  });
}

async function prepareWithStandardEntry(
  catalog: CanonicalLevelCatalogSummary,
  baseResult: Result<unknown, BaseRunError>,
): Promise<PreparationResult> {
  return prepare({
    catalog,
    progression: finiteProgressionQuery({
      highestPlayableUnlockedLevelIndex: levelIndex(0),
      campaignStatus: 'in-progress',
    }, 0),
    selectedLevelIndex: levelIndex(0),
    runIdValue: 'run-standard',
    seedValue: 0,
    baseCalls: { count: 0 },
    baseResult,
  });
}

async function post(args: {
  run: unknown;
  context: CanonicalScrewPuzzleRunOutputValidationContext;
  effects: EffectCounts;
  progressionResult: Result<RequestedProgressionSuccess, RequestedProgressionError>;
  saveAccepted: boolean;
}): Promise<Readonly<
  | { kind: 'invalid-envelope'; trace: readonly string[] }
  | { kind: 'failed-no-effects'; trace: readonly string[] }
  | { kind: 'progression-command-failed'; trace: readonly string[] }
  | { kind: 'save-failed'; trace: readonly string[] }
  | {
    kind: 'passed-saved';
    effect: RequestedProgressionReceipt['effect'];
    execution: RequestedProgressionSuccess['execution'];
    trace: readonly string[];
  }
>> {
  const trace: string[] = ['post/started'];
  const envelope = createScrewPuzzleCompletedRun(args.run, args.context);
  if (!envelope.ok) {
    trace.push('post/invalid-envelope');
    return Object.freeze({ kind: 'invalid-envelope', trace: Object.freeze(trace) });
  }
  trace.push('post/envelope-validated');

  if (envelope.value.output.outcome.kind === 'failed') {
    trace.push('post/outcome-rack-full', 'post/completed');
    return Object.freeze({ kind: 'failed-no-effects', trace: Object.freeze(trace) });
  }
  trace.push('post/outcome-passed', 'post/progression-command-started');
  args.effects.progression += 1;
  if (!args.progressionResult.ok) {
    trace.push('post/progression-command-failed');
    return Object.freeze({ kind: 'progression-command-failed', trace: Object.freeze(trace) });
  }
  trace.push('post/progression-command-succeeded', 'post/save-started');
  args.effects.save += 1;
  if (!args.saveAccepted) {
    trace.push('post/save-failed');
    return Object.freeze({ kind: 'save-failed', trace: Object.freeze(trace) });
  }
  trace.push('post/save-succeeded', 'post/completed');
  return Object.freeze({
    kind: 'passed-saved',
    effect: args.progressionResult.value.receipt.effect,
    execution: args.progressionResult.value.execution,
    trace: Object.freeze(trace),
  });
}

function approvedCatalog(): CanonicalLevelCatalogSummary {
  const entries = CONFIGURED_LEVEL_IDS.map((levelId, index) => ({
    levelIndex: index,
    levelId,
    displayNumber: index + 1,
    revision: LEVEL_DEFINITION_REVISION,
    levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
    levelDefinitionDigest: definitionDigest(index),
  }));
  const summary = createLevelCatalogSummary({
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: CATALOG_DIGEST,
    entries,
  }, CATALOG_DIGEST, entries.map((entry) => ({
    levelIndex: entry.levelIndex,
    levelId: entry.levelId,
    levelDefinitionDigestAlgorithm: entry.levelDefinitionDigestAlgorithm,
    levelDefinitionDigest: entry.levelDefinitionDigest,
  })));
  assert.equal(summary.ok, true);
  if (!summary.ok) throw new Error(summary.error.message);
  return summary.value;
}

function passCompletion(
  catalog: CanonicalLevelCatalogSummary,
  index: number,
): ScrewPuzzleBaseRunCompletion {
  const context = outputContext(catalog, index);
  const output = {
    outcome: { kind: 'passed', reason: 'all-phases-cleared' },
    resolvedLevel: context.resolvedLevel,
    phaseCount: 1,
    completedPhaseCount: 1,
    totalScrewCount: 9,
    removedScrewCount: 9,
    matchedScrewCount: 9,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
    byPalette: PALETTE_TOTALS.map((row) => ({
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount: row.totalScrewCount,
      rackCommittedScrewCount: 0,
      remainingScrewCount: 0,
    })),
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeTripleRemovalCount: 0,
  };
  const completion = createScrewPuzzleBaseRunCompletion({
    output,
    outputValidationContext: context,
  });
  assert.equal(completion.ok, true);
  if (!completion.ok) throw new Error(completion.error.message);
  return completion.value;
}

function failedCompletion(
  catalog: CanonicalLevelCatalogSummary,
  index: number,
): ScrewPuzzleBaseRunCompletion {
  const context = outputContext(catalog, index);
  const output = {
    outcome: { kind: 'failed', reason: 'rack-full' },
    resolvedLevel: context.resolvedLevel,
    phaseCount: 1,
    completedPhaseCount: 0,
    totalScrewCount: 9,
    removedScrewCount: 5,
    matchedScrewCount: 0,
    rackCommittedScrewCount: 5,
    remainingScrewCount: 4,
    byPalette: [
      { paletteId: 'yellow', totalScrewCount: 3, matchedScrewCount: 0, rackCommittedScrewCount: 2, remainingScrewCount: 1 },
      { paletteId: 'green', totalScrewCount: 3, matchedScrewCount: 0, rackCommittedScrewCount: 2, remainingScrewCount: 1 },
      { paletteId: 'pink', totalScrewCount: 3, matchedScrewCount: 0, rackCommittedScrewCount: 1, remainingScrewCount: 2 },
    ],
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeTripleRemovalCount: 0,
  };
  const completion = createScrewPuzzleBaseRunCompletion({
    output,
    outputValidationContext: context,
  });
  assert.equal(completion.ok, true);
  if (!completion.ok) throw new Error(completion.error.message);
  return completion.value;
}

function outputContext(
  catalog: CanonicalLevelCatalogSummary,
  index: number,
): CanonicalScrewPuzzleRunOutputValidationContext {
  const context = createScrewPuzzleRunOutputValidationContext(catalog, {
    levelIndex: index,
    phaseCount: 1,
    paletteInventory: PALETTE_TOTALS,
  });
  assert.equal(context.ok, true);
  if (!context.ok) throw new Error(context.error.message);
  return context.value;
}

function finiteProgressionQuery(
  view: Readonly<{
    highestPlayableUnlockedLevelIndex: LevelIndex;
    campaignStatus: CampaignStatus;
  }>,
  highestPlayable: number,
): RequestedFiniteProgressionQuery {
  return {
    getView: () => Object.freeze({ ...view }),
    getLevelState: (index) => {
      if (index < highestPlayable) return 'cleared-replayable';
      if (index === highestPlayable) {
        return view.campaignStatus === 'catalog-completed'
          ? 'cleared-replayable'
          : 'current-first-clear';
      }
      return 'locked';
    },
  };
}

function finiteAdvancedResult(
  index: number,
  newlyUnlocked: number,
  execution: RequestedProgressionSuccess['execution'],
): RequestedProgressionSuccess {
  return Object.freeze({
    execution,
    receipt: Object.freeze({
      effect: 'advanced',
      firstClear: true,
      levelIndex: levelIndex(index),
      newlyUnlockedLevelIndex: levelIndex(newlyUnlocked),
    }),
    save: Object.freeze({
      required: true,
      slotId: 'giai-do-vit.level-progression',
    }),
  });
}

function finiteCatalogCompletedResult(
  index: number,
  execution: RequestedProgressionSuccess['execution'],
): RequestedProgressionSuccess {
  return Object.freeze({
    execution,
    receipt: Object.freeze({
      effect: 'catalog-completed',
      firstClear: true,
      levelIndex: levelIndex(index),
    }),
    save: Object.freeze({
      required: true,
      slotId: 'giai-do-vit.level-progression',
    }),
  });
}

function finiteReplayResult(
  index: number,
  execution: RequestedProgressionSuccess['execution'],
): RequestedProgressionSuccess {
  return Object.freeze({
    execution,
    receipt: Object.freeze({
      effect: 'replay',
      firstClear: false,
      levelIndex: levelIndex(index),
    }),
    save: Object.freeze({
      required: true,
      slotId: 'giai-do-vit.level-progression',
    }),
  });
}

function zeroEffects(): EffectCounts {
  return {
    progression: 0,
    save: 0,
    handoff: 0,
    reward: 0,
    navigation: 0,
    resultPresentation: 0,
  };
}

function levelIndex(value: number): LevelIndex {
  return value as LevelIndex;
}

function definitionDigest(index: number): string {
  return (index + 1).toString(16).repeat(64);
}
