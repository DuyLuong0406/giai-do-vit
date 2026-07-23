import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { err, ok, type Result } from '../../../assets/game-kit/src/core/result.ts';
import {
  createCancelledRunError,
  createMulberry32Random,
  createRunId,
  createRunSeed,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  createScrewPuzzleRunOutputValidationContext,
  validateScrewPuzzleRunOutput,
  type BaseRunCompletion,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type RunEnvelopeContractError,
  type ScrewPuzzleBaseLayer,
  type ScrewPuzzleCompletedRun,
  type ScrewPuzzleRunInput,
  type ScrewPuzzleRunOutput,
} from '../../../assets/app/contracts/base-run.ts';
import {
  CONFIGURED_PALETTE_IDS,
  createLevelCatalogSummary,
  createLevelIndex,
  getLevelCatalogAvailability,
  type CanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
} from '../../../assets/app/contracts/level-catalog.ts';
import {
  validateGetLevelStateInput,
  validateLevelProgressionLevelState,
  validateRecordPassedLevelInput,
  validateRecordPassedLevelReceipt,
  type ConfiguredLevelIndex,
  type LevelProgressionCapability,
  type LevelProgressionCommandError,
  type LevelProgressionLevelState,
  type LevelProgressionQueryError,
  type RecordPassedLevelReceipt,
} from '../../../assets/app/contracts/level-progression.ts';

const catalogSourceText = readFileSync(new URL(
  '../../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
), 'utf8');

const GEARBOX_PHASES = Object.freeze(['Preparation', 'Post'] as const);
const POST_DOWNSTREAM_COMMANDS = Object.freeze([
  'recordPassedLevel',
] as const);

type PassedLevelCommandResult = Result<
  Readonly<RecordPassedLevelReceipt>,
  LevelProgressionCommandError
>;

interface SelectorProjection {
  readonly selectedLevelIndex: ConfiguredLevelIndex;
  readonly selectedLevelLabel: Readonly<{
    readonly displayNumber: number;
  }>;
  readonly boardPreview: Readonly<{
    readonly levelId: string;
    readonly sourceLayoutId: string;
  }>;
  readonly stateKind: LevelProgressionLevelState['kind'];
  readonly challengeEnabled: boolean;
  readonly arrows: Readonly<{
    readonly previousAvailable: boolean;
    readonly nextAvailable: boolean;
  }>;
}

interface SelectorContractError {
  readonly code: 'selector-contract-error';
  readonly invariant:
    | 'projection-shape'
    | 'projection-facts'
    | 'state-index'
    | 'arrow-unavailable';
  readonly message: string;
  readonly cause?: unknown;
}

type SelectorReadError = LevelProgressionQueryError | SelectorContractError;

interface TraceCounts {
  readonly levelStateQueries: number[];
  readonly browseTransitions: Array<Readonly<{
    readonly from: number;
    readonly to: number;
  }>>;
  challengeAttempts: number;
  readonly finalStateQueries: number[];
  runIdConstructions: number;
  seedConstructions: number;
  inputConstructions: number;
  baseCalls: number;
  readonly baseInputs: Readonly<ScrewPuzzleRunInput>[];
  envelopeAttempts: number;
  canonicalEnvelopeCreations: number;
  postBoundaryAttempts: number;
  postEntries: number;
  progressionCommandCalls: number;
  readonly progressionCommandArguments: Array<Readonly<{
    readonly runId: string;
    readonly levelIndex: number;
  }>>;
  readonly progressionCommandResults: PassedLevelCommandResult[];
  readonly events: string[];
}

type BaseFixtureMode =
  | 'passed'
  | 'failed'
  | 'error'
  | 'cancelled'
  | 'invalid-output';

type QueryScriptItem =
  | Readonly<{
    readonly type: 'state';
    readonly stateKind: LevelProgressionLevelState['kind'];
    readonly levelIndexOverride?: number;
  }>
  | Readonly<{
    readonly type: 'error';
    readonly error: LevelProgressionQueryError;
  }>
  | Readonly<{
    readonly type: 'malformed';
    readonly value: unknown;
  }>;

interface HarnessOptions {
  readonly baseMode?: BaseFixtureMode;
  readonly stateByIndex?: Readonly<Record<number, LevelProgressionLevelState['kind']>>;
  readonly queryScript?: readonly QueryScriptItem[];
  readonly commandMode?: 'receipt' | 'typed-error';
  readonly commandEffect?: RecordPassedLevelReceipt['effect'];
}

interface Harness {
  readonly summary: CanonicalLevelCatalogSummary;
  readonly catalog: Readonly<LevelCatalogCapability>;
  readonly progression: Readonly<LevelProgressionCapability>;
  readonly base: Readonly<ScrewPuzzleBaseLayer>;
  readonly trace: TraceCounts;
  nextRunId(): unknown;
  nextSeed(): unknown;
  now(): number;
}

type StopBoundary =
  | 'selector'
  | 'challenge-disabled'
  | 'final-state-query'
  | 'construction'
  | 'base'
  | 'envelope';

type PreparationOutcome =
  | Readonly<{
    readonly kind: 'stopped';
    readonly boundary: StopBoundary;
    readonly detail: unknown;
  }>
  | Readonly<{
    readonly kind: 'ready-for-post';
    readonly envelope: ScrewPuzzleCompletedRun;
    readonly context: CanonicalScrewPuzzleRunOutputValidationContext;
  }>;

interface PostObservation {
  readonly envelope: ScrewPuzzleCompletedRun;
  readonly passedLevelResult: PassedLevelCommandResult | null;
}

const SELECTOR_GEARBOX = Object.freeze({
  Preparation: Object.freeze({
    open: openSelector,
    browse: browseSelector,
    challenge: runPreparation,
  }),
  Post: runPost,
});

test('PRE-CON-001 exposes exactly Preparation and Post', () => {
  assert.deepEqual(GEARBOX_PHASES, ['Preparation', 'Post']);
  assert.deepEqual(Reflect.ownKeys(SELECTOR_GEARBOX), GEARBOX_PHASES);
  assert.equal(new Set(GEARBOX_PHASES).size, 2);
  assert.equal(Object.isFrozen(SELECTOR_GEARBOX), true);
});

test('PRE-CON-002 owns an ephemeral selector projection and re-queries the same level immediately before construction', async () => {
  const harness = createHarness({
    queryScript: [stateReply('playable'), stateReply('playable')],
  });
  const opened = mustValue(SELECTOR_GEARBOX.Preparation.open(5, harness));
  const openedSnapshot = structuredClone(opened);

  assert.deepEqual(Reflect.ownKeys(opened), [
    'selectedLevelIndex',
    'selectedLevelLabel',
    'boardPreview',
    'stateKind',
    'challengeEnabled',
    'arrows',
  ]);
  assert.deepEqual(opened.selectedLevelLabel, { displayNumber: 6 });
  assert.deepEqual(opened.boardPreview, {
    levelId: 'level-06',
    sourceLayoutId: 'Customs6',
  });
  assert.equal(opened.challengeEnabled, true);
  assert.equal(Object.isFrozen(opened), true);
  assert.equal(Object.isFrozen(opened.selectedLevelLabel), true);
  assert.equal(Object.isFrozen(opened.boardPreview), true);
  assert.equal(Object.isFrozen(opened.arrows), true);
  assertNoBase(harness.trace);

  const prepared = mustReady(await SELECTOR_GEARBOX.Preparation.challenge(
    opened,
    harness,
  ));

  assert.deepEqual(opened, openedSnapshot);
  assert.deepEqual(harness.trace.levelStateQueries, [5, 5]);
  assert.deepEqual(harness.trace.finalStateQueries, [5]);
  assert.deepEqual(harness.trace.events, [
    'get-state:5',
    'challenge:5',
    'final-query:5',
    'get-state:5',
    'run-id',
    'seed',
    'input:5',
    'base:5',
  ]);
  assert.deepEqual(Reflect.ownKeys(prepared.envelope.input), [
    'levelIndex', 'randomSeed',
  ]);
});

test('PRE-FIN-001 browses only configured levels, including playable 5 to locked 6, with zero Base calls', () => {
  const catalogHarness = createHarness();
  let view = mustValue(SELECTOR_GEARBOX.Preparation.open(0, catalogHarness));
  assert.equal(view.arrows.previousAvailable, false);

  const visited = [view.selectedLevelIndex as number];
  for (let expected = 1; expected < 10; expected += 1) {
    view = mustValue(SELECTOR_GEARBOX.Preparation.browse(
      view,
      'next',
      catalogHarness,
    ));
    visited.push(view.selectedLevelIndex as number);
    assert.equal(view.selectedLevelIndex, expected);
  }
  assert.deepEqual(visited, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(view.arrows.nextAvailable, false);
  assert.deepEqual(catalogHarness.trace.browseTransitions.map(
    ({ from, to }) => [from, to],
  ), [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
    [5, 6], [6, 7], [7, 8], [8, 9],
  ]);
  assertNoBase(catalogHarness.trace);

  const evidenceHarness = createHarness({
    stateByIndex: { 5: 'playable', 6: 'locked' },
  });
  const level5 = mustValue(SELECTOR_GEARBOX.Preparation.open(
    5,
    evidenceHarness,
  ));
  const level6 = mustValue(SELECTOR_GEARBOX.Preparation.browse(
    level5,
    'next',
    evidenceHarness,
  ));
  assert.deepEqual(level6.selectedLevelLabel, { displayNumber: 7 });
  assert.equal(level6.selectedLevelIndex, 6);
  assert.equal(level6.stateKind, 'locked');
  assert.equal(level6.challengeEnabled, false);
  assertNoBase(evidenceHarness.trace);
});

test('PRE-FIN-002 locked, stale, typed-error, malformed, mismatched, and unconfigured selections call Base zero times', async () => {
  const lockedHarness = createHarness({
    queryScript: [stateReply('locked')],
  });
  const locked = mustValue(SELECTOR_GEARBOX.Preparation.open(
    5,
    lockedHarness,
  ));
  const lockedStop = mustStopped(await SELECTOR_GEARBOX.Preparation.challenge(
    locked,
    lockedHarness,
  ));
  assert.equal(lockedStop.boundary, 'challenge-disabled');
  assert.deepEqual(lockedHarness.trace.levelStateQueries, [5]);
  assertNoBase(lockedHarness.trace);

  const staleHarness = createHarness({
    queryScript: [stateReply('playable'), stateReply('locked')],
  });
  const staleView = mustValue(SELECTOR_GEARBOX.Preparation.open(
    5,
    staleHarness,
  ));
  const staleStop = mustStopped(await SELECTOR_GEARBOX.Preparation.challenge(
    staleView,
    staleHarness,
  ));
  assert.equal(staleStop.boundary, 'final-state-query');
  assert.deepEqual(staleHarness.trace.levelStateQueries, [5, 5]);
  assertNoBase(staleHarness.trace);

  const finalFailures: readonly QueryScriptItem[] = [
    Object.freeze({ type: 'error', error: injectedQueryError() }),
    Object.freeze({
      type: 'malformed',
      value: Object.freeze({
        kind: 'playable',
        levelIndex: 5,
        extra: true,
      }),
    }),
    stateReply('playable', 4),
    Object.freeze({
      type: 'error',
      error: unconfiguredQueryError(10),
    }),
  ];

  for (const finalFailure of finalFailures) {
    const harness = createHarness({
      queryScript: [stateReply('playable'), finalFailure],
    });
    const eligible = mustValue(SELECTOR_GEARBOX.Preparation.open(5, harness));
    const stopped = mustStopped(await SELECTOR_GEARBOX.Preparation.challenge(
      eligible,
      harness,
    ));
    assert.equal(stopped.boundary, 'final-state-query');
    assert.deepEqual(harness.trace.levelStateQueries, [5, 5]);
    assertNoBase(harness.trace);
  }

  const absentHarness = createHarness();
  const absent = SELECTOR_GEARBOX.Preparation.open(10, absentHarness);
  assert.equal(absent.ok, false);
  if (!absent.ok) assert.equal(absent.error.code, 'level-not-configured');
  assertNoBase(absentHarness.trace);
});

test('PRE-FIN-003 playable 5 and completed 0 each call Base once with the exact two-key input after the final query', async () => {
  const cases = [
    { levelIndex: 5, stateKind: 'playable' as const },
    { levelIndex: 0, stateKind: 'completed' as const },
  ];

  for (const scenario of cases) {
    const harness = createHarness({
      queryScript: [
        stateReply(scenario.stateKind),
        stateReply(scenario.stateKind),
      ],
    });
    const view = mustValue(SELECTOR_GEARBOX.Preparation.open(
      scenario.levelIndex,
      harness,
    ));
    const prepared = mustReady(await SELECTOR_GEARBOX.Preparation.challenge(
      view,
      harness,
    ));

    assert.equal(view.challengeEnabled, true);
    assert.deepEqual(harness.trace.levelStateQueries, [
      scenario.levelIndex,
      scenario.levelIndex,
    ]);
    assert.deepEqual(harness.trace.finalStateQueries, [scenario.levelIndex]);
    assert.equal(harness.trace.baseCalls, 1);
    assert.equal(harness.trace.runIdConstructions, 1);
    assert.equal(harness.trace.seedConstructions, 1);
    assert.equal(harness.trace.inputConstructions, 1);
    assert.deepEqual(harness.trace.baseInputs, [{
      levelIndex: scenario.levelIndex,
      randomSeed: 18,
    }]);
    assert.deepEqual(Reflect.ownKeys(prepared.envelope.input), [
      'levelIndex', 'randomSeed',
    ]);
    assert.equal(Object.isFrozen(prepared.envelope.input), true);
  }
});

test('POST-CON-001 revalidates and preserves only the canonical five-key completed envelope', async () => {
  const harness = createHarness({ baseMode: 'failed' });
  const prepared = await prepareConfigured(5, 'playable', harness);
  const snapshot = structuredClone(prepared.envelope);

  const accepted = await SELECTOR_GEARBOX.Post(
    prepared.envelope,
    prepared.context,
    harness,
  );
  assert.equal(accepted.ok, true);
  if (!accepted.ok) assert.fail('Expected canonical Post acceptance.');
  assert.deepEqual(Reflect.ownKeys(accepted.value.envelope), [
    'runId', 'input', 'output', 'startedAtMs', 'endedAtMs',
  ]);
  assert.deepEqual(accepted.value.envelope, snapshot);
  assert.equal(accepted.value.passedLevelResult, null);
  assert.equal(harness.trace.postEntries, 1);
  assert.equal(harness.trace.progressionCommandCalls, 0);

  const rejected = await SELECTOR_GEARBOX.Post(
    { ...prepared.envelope, extra: true },
    prepared.context,
    harness,
  );
  assert.equal(rejected.ok, false);
  if (!rejected.ok) assert.equal(rejected.error.code, 'invalid-run-envelope');
  assert.equal(harness.trace.postEntries, 1);
  assert.equal(harness.trace.progressionCommandCalls, 0);
});

test('POST-CON-002 has recordPassedLevel as its sole downstream command and owns no progression state', async () => {
  assert.deepEqual(POST_DOWNSTREAM_COMMANDS, ['recordPassedLevel']);

  const harness = createHarness();
  const prepared = await prepareConfigured(5, 'playable', harness);
  const queryCountBeforePost = harness.trace.levelStateQueries.length;
  const posted = await SELECTOR_GEARBOX.Post(
    prepared.envelope,
    prepared.context,
    harness,
  );

  assert.equal(posted.ok, true);
  assert.equal(harness.trace.levelStateQueries.length, queryCountBeforePost);
  assert.equal(harness.trace.progressionCommandCalls, 1);
  assert.deepEqual(harness.trace.progressionCommandArguments, [{
    runId: prepared.envelope.runId,
    levelIndex: 5,
  }]);
  assert.deepEqual(Reflect.ownKeys(harness.progression), [
    'getLevelState', 'recordPassedLevel',
  ]);
});

test('POST-FIN-001 canonical pass calls recordPassedLevel once and surfaces its typed receipt or error unchanged', async () => {
  const successHarness = createHarness({ commandEffect: 'advanced' });
  const successPrepared = await prepareConfigured(
    5,
    'playable',
    successHarness,
  );
  const successPosted = mustPosted(await SELECTOR_GEARBOX.Post(
    successPrepared.envelope,
    successPrepared.context,
    successHarness,
  ));
  assert.equal(successHarness.trace.progressionCommandCalls, 1);
  assert.equal(successPosted.passedLevelResult?.ok, true);
  assert.strictEqual(
    successPosted.passedLevelResult,
    successHarness.trace.progressionCommandResults[0],
  );
  if (successPosted.passedLevelResult?.ok) {
    assert.deepEqual(successPosted.passedLevelResult.value, {
      effect: 'advanced',
      runId: successPrepared.envelope.runId,
      levelIndex: 5,
    });
  }

  const errorHarness = createHarness({ commandMode: 'typed-error' });
  const errorPrepared = await prepareConfigured(5, 'playable', errorHarness);
  const errorPosted = mustPosted(await SELECTOR_GEARBOX.Post(
    errorPrepared.envelope,
    errorPrepared.context,
    errorHarness,
  ));
  assert.equal(errorHarness.trace.progressionCommandCalls, 1);
  assert.equal(errorPosted.passedLevelResult?.ok, false);
  assert.strictEqual(
    errorPosted.passedLevelResult,
    errorHarness.trace.progressionCommandResults[0],
  );
  if (errorPosted.passedLevelResult
    && !errorPosted.passedLevelResult.ok) {
    assert.equal(errorPosted.passedLevelResult.error.code, 'level-locked');
  }
});

test('POST-FIN-002 canonical factual failure calls recordPassedLevel zero times', async () => {
  const harness = createHarness({ baseMode: 'failed' });
  const prepared = await prepareConfigured(5, 'playable', harness);
  const snapshot = structuredClone(prepared.envelope.output);
  const posted = mustPosted(await SELECTOR_GEARBOX.Post(
    prepared.envelope,
    prepared.context,
    harness,
  ));

  assert.deepEqual(posted.envelope.output.outcome, {
    kind: 'failed',
    reason: 'temporary-tray-settled-full',
  });
  assert.deepEqual(posted.envelope.output, snapshot);
  assert.equal(posted.passedLevelResult, null);
  assert.equal(harness.trace.progressionCommandCalls, 0);
});

test('POST-FIN-003 cancellation, Base error, invalid output, invalid envelope, and forgery call recordPassedLevel zero times', async () => {
  for (const baseMode of ['cancelled', 'error', 'invalid-output'] as const) {
    const harness = createHarness({
      baseMode,
      queryScript: [stateReply('playable'), stateReply('playable')],
    });
    const view = mustValue(SELECTOR_GEARBOX.Preparation.open(5, harness));
    const stopped = mustStopped(await SELECTOR_GEARBOX.Preparation.challenge(
      view,
      harness,
    ));
    assert.equal(
      stopped.boundary,
      baseMode === 'invalid-output' ? 'envelope' : 'base',
    );
    assert.equal(harness.trace.baseCalls, 1);
    assert.equal(harness.trace.postEntries, 0);
    assert.equal(harness.trace.progressionCommandCalls, 0);
  }

  const forgedHarness = createHarness();
  const prepared = await prepareConfigured(5, 'playable', forgedHarness);
  const forgedCandidates: unknown[] = [
    {
      runId: prepared.envelope.runId,
      input: prepared.envelope.input,
      output: prepared.envelope.output,
      startedAtMs: prepared.envelope.startedAtMs,
    },
    { ...prepared.envelope, extra: true },
    {
      ...prepared.envelope,
      output: {
        ...prepared.envelope.output,
        outcome: {
          kind: 'passed',
          reason: 'temporary-tray-settled-full',
        },
      },
    },
  ];

  for (const candidate of forgedCandidates) {
    const rejected = await SELECTOR_GEARBOX.Post(
      candidate,
      prepared.context,
      forgedHarness,
    );
    assert.equal(rejected.ok, false);
    if (!rejected.ok) assert.equal(rejected.error.code, 'invalid-run-envelope');
  }
  assert.equal(forgedHarness.trace.postEntries, 0);
  assert.equal(forgedHarness.trace.progressionCommandCalls, 0);
});

function openSelector(
  levelIndexValue: unknown,
  harness: Harness,
): Result<Readonly<SelectorProjection>, SelectorReadError> {
  const state = querySelectedState(levelIndexValue, harness);
  if (!state.ok) return err(state.error);
  return createSelectorProjection(state.value, harness);
}

function browseSelector(
  candidate: unknown,
  direction: 'previous' | 'next',
  harness: Harness,
): Result<Readonly<SelectorProjection>, SelectorReadError> {
  const current = validateSelectorProjection(candidate, harness);
  if (!current.ok) return current;

  const available = direction === 'previous'
    ? current.value.arrows.previousAvailable
    : current.value.arrows.nextAvailable;
  if (!available) {
    return err(selectorError(
      'arrow-unavailable',
      `The ${direction} arrow has no configured destination.`,
    ));
  }

  const target = current.value.selectedLevelIndex
    + (direction === 'previous' ? -1 : 1);
  harness.trace.browseTransitions.push(Object.freeze({
    from: current.value.selectedLevelIndex,
    to: target,
  }));
  return openSelector(target, harness);
}

async function runPreparation(
  candidate: unknown,
  harness: Harness,
): Promise<PreparationOutcome> {
  const view = validateSelectorProjection(candidate, harness);
  if (!view.ok) return preparationStop('selector', view.error);

  const levelIndex = view.value.selectedLevelIndex;
  harness.trace.challengeAttempts += 1;
  harness.trace.events.push(`challenge:${levelIndex}`);
  if (!view.value.challengeEnabled) {
    return preparationStop('challenge-disabled', view.value.stateKind);
  }

  harness.trace.finalStateQueries.push(levelIndex);
  harness.trace.events.push(`final-query:${levelIndex}`);
  const finalState = querySelectedState(levelIndex, harness);
  if (!finalState.ok || finalState.value.kind === 'locked') {
    return preparationStop(
      'final-state-query',
      finalState.ok ? finalState.value : finalState.error,
    );
  }

  const runId = createRunId(harness.nextRunId());
  if (!runId.ok) return preparationStop('construction', runId.error);
  const seed = createRunSeed(harness.nextSeed());
  if (!seed.ok) return preparationStop('construction', seed.error);
  const input = createScrewPuzzleRunInput({
    levelIndex,
    randomSeed: seed.value,
  });
  if (!input.ok) return preparationStop('construction', input.error);
  harness.trace.inputConstructions += 1;
  harness.trace.events.push(`input:${levelIndex}`);

  const context = createOutputContext(harness.summary, input.value);
  const startedAtMs = harness.now();
  const completion = await harness.base.run(input.value);
  const endedAtMs = harness.now();
  if (!completion.ok) return preparationStop('base', completion.error);

  harness.trace.envelopeAttempts += 1;
  const envelope = createScrewPuzzleCompletedRun({
    runId: runId.value,
    input: input.value,
    output: completion.value,
    startedAtMs,
    endedAtMs,
  }, context);
  if (!envelope.ok) return preparationStop('envelope', envelope.error);

  harness.trace.canonicalEnvelopeCreations += 1;
  return Object.freeze({
    kind: 'ready-for-post',
    envelope: envelope.value,
    context,
  });
}

async function runPost(
  candidate: unknown,
  context: CanonicalScrewPuzzleRunOutputValidationContext,
  harness: Harness,
): Promise<Result<Readonly<PostObservation>, RunEnvelopeContractError>> {
  harness.trace.postBoundaryAttempts += 1;
  const envelope = createScrewPuzzleCompletedRun(candidate, context);
  if (!envelope.ok) return err(envelope.error);

  harness.trace.postEntries += 1;
  if (envelope.value.output.outcome.kind === 'failed') {
    return ok(Object.freeze({
      envelope: envelope.value,
      passedLevelResult: null,
    }));
  }

  const passedLevelResult = await harness.progression.recordPassedLevel(
    envelope.value.runId,
    envelope.value.input.levelIndex,
  );
  return ok(Object.freeze({
    envelope: envelope.value,
    passedLevelResult,
  }));
}

function querySelectedState(
  levelIndexValue: unknown,
  harness: Harness,
): Result<Readonly<LevelProgressionLevelState>, SelectorReadError> {
  const configured = validateGetLevelStateInput(
    levelIndexValue,
    harness.catalog,
  );
  if (!configured.ok) return err(configured.error);

  const queried = harness.progression.getLevelState(configured.value);
  if (!queried.ok) return err(queried.error);
  const state = validateLevelProgressionLevelState(
    queried.value,
    harness.catalog,
  );
  if (!state.ok) return err(state.error);
  if (state.value.levelIndex !== configured.value) {
    return err(selectorError(
      'state-index',
      'The progression state must match the exact selected level.',
    ));
  }
  return ok(state.value);
}

function createSelectorProjection(
  state: Readonly<LevelProgressionLevelState>,
  harness: Harness,
): Result<Readonly<SelectorProjection>, SelectorReadError> {
  const entry = harness.summary.entries[state.levelIndex];
  if (entry === undefined) {
    return err(selectorError(
      'projection-facts',
      'The selected configured level has no catalog projection.',
    ));
  }
  return validateSelectorProjection({
    selectedLevelIndex: state.levelIndex,
    selectedLevelLabel: { displayNumber: entry.displayNumber },
    boardPreview: {
      levelId: entry.levelId,
      sourceLayoutId: entry.sourceLayoutId,
    },
    stateKind: state.kind,
    challengeEnabled: state.kind !== 'locked',
    arrows: {
      previousAvailable: state.levelIndex > 0,
      nextAvailable: state.levelIndex < harness.summary.entries.length - 1,
    },
  }, harness);
}

function validateSelectorProjection(
  value: unknown,
  harness: Harness,
): Result<Readonly<SelectorProjection>, SelectorReadError> {
  const keys = [
    'selectedLevelIndex',
    'selectedLevelLabel',
    'boardPreview',
    'stateKind',
    'challengeEnabled',
    'arrows',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return err(selectorError(
      'projection-shape',
      `Selector projection must contain exactly: ${keys.join(', ')}.`,
    ));
  }

  const configured = validateGetLevelStateInput(
    value.selectedLevelIndex,
    harness.catalog,
  );
  if (!configured.ok) return err(configured.error);
  const entry = harness.summary.entries[configured.value];
  const expectedPrevious = configured.value > 0;
  const expectedNext = configured.value < harness.summary.entries.length - 1;
  if (entry === undefined
    || !isRecord(value.selectedLevelLabel)
    || !hasExactOwnKeys(value.selectedLevelLabel, ['displayNumber'])
    || value.selectedLevelLabel.displayNumber !== entry.displayNumber
    || !isRecord(value.boardPreview)
    || !hasExactOwnKeys(value.boardPreview, ['levelId', 'sourceLayoutId'])
    || value.boardPreview.levelId !== entry.levelId
    || value.boardPreview.sourceLayoutId !== entry.sourceLayoutId
    || !isLevelStateKind(value.stateKind)
    || value.challengeEnabled !== (value.stateKind !== 'locked')
    || !isRecord(value.arrows)
    || !hasExactOwnKeys(value.arrows, [
      'previousAvailable', 'nextAvailable',
    ])
    || value.arrows.previousAvailable !== expectedPrevious
    || value.arrows.nextAvailable !== expectedNext) {
    return err(selectorError(
      'projection-facts',
      'Selector label, preview, state, enablement, and arrows must match the exact selected catalog entry.',
    ));
  }

  return ok(Object.freeze({
    selectedLevelIndex: configured.value,
    selectedLevelLabel: Object.freeze({
      displayNumber: entry.displayNumber,
    }),
    boardPreview: Object.freeze({
      levelId: entry.levelId,
      sourceLayoutId: entry.sourceLayoutId,
    }),
    stateKind: value.stateKind,
    challengeEnabled: value.challengeEnabled,
    arrows: Object.freeze({
      previousAvailable: expectedPrevious,
      nextAvailable: expectedNext,
    }),
  }));
}

function createHarness(options: HarnessOptions = {}): Harness {
  const trace = zeroTrace();
  const summary = approvedCatalogSummary();
  const catalog: Readonly<LevelCatalogCapability> = Object.freeze({
    getSummary: () => summary,
    getAvailability: (levelIndex) =>
      getLevelCatalogAvailability(summary, levelIndex),
  });
  const queryScript = [...(options.queryScript ?? [])];

  const progression: Readonly<LevelProgressionCapability> = Object.freeze({
    getLevelState(levelIndex) {
      trace.levelStateQueries.push(levelIndex);
      trace.events.push(`get-state:${levelIndex}`);
      const scripted = queryScript.shift();
      if (scripted?.type === 'error') return err(scripted.error);
      if (scripted?.type === 'malformed') {
        return ok(scripted.value as Readonly<LevelProgressionLevelState>);
      }
      const stateKind = scripted?.type === 'state'
        ? scripted.stateKind
        : options.stateByIndex?.[levelIndex] ?? 'playable';
      const returnedIndex = scripted?.type === 'state'
        && scripted.levelIndexOverride !== undefined
        ? scripted.levelIndexOverride
        : levelIndex;
      return validateLevelProgressionLevelState({
        kind: stateKind,
        levelIndex: returnedIndex,
      }, catalog);
    },
    async recordPassedLevel(runId, levelIndex) {
      trace.progressionCommandCalls += 1;
      trace.progressionCommandArguments.push(Object.freeze({
        runId,
        levelIndex,
      }));
      trace.events.push(`record-passed:${levelIndex}`);

      const input = validateRecordPassedLevelInput(runId, levelIndex, catalog);
      let result: PassedLevelCommandResult;
      if (!input.ok) {
        result = err(input.error);
      } else if (options.commandMode === 'typed-error') {
        result = err(Object.freeze({
          code: 'level-locked',
          levelIndex: input.value.levelIndex,
          message: 'Injected typed progression rejection.',
        }));
      } else {
        const effect = options.commandEffect
          ?? (levelIndex === 9 ? 'catalog-completed' : 'advanced');
        const receipt = validateRecordPassedLevelReceipt({
          effect,
          runId: input.value.runId,
          levelIndex: input.value.levelIndex,
        }, catalog);
        result = receipt.ok ? ok(receipt.value) : err(receipt.error);
      }
      trace.progressionCommandResults.push(result);
      return result;
    },
  });

  const baseMode = options.baseMode ?? 'passed';
  const base: Readonly<ScrewPuzzleBaseLayer> = Object.freeze({
    async run(
      input: Readonly<ScrewPuzzleRunInput>,
    ): Promise<BaseRunCompletion> {
      trace.baseCalls += 1;
      trace.baseInputs.push(input);
      trace.events.push(`base:${input.levelIndex}`);
      const context = createOutputContext(summary, input);

      if (baseMode === 'error') {
        return err(Object.freeze({
          code: 'runtime-error',
          invariant: 'injected-base-error',
          message: 'Injected Base error for the Gearbox trace.',
        }));
      }
      if (baseMode === 'cancelled') {
        const cancelled = createCancelledRunError(context);
        return cancelled.ok ? err(cancelled.value) : err(cancelled.error);
      }
      if (baseMode === 'invalid-output') {
        return ok(Object.freeze({
          outcome: { kind: 'passed', reason: 'board-cleared' },
        }) as unknown as Readonly<ScrewPuzzleRunOutput>);
      }

      const candidate = baseMode === 'passed'
        ? passedOutput(context)
        : failedOutput(context);
      const output = validateScrewPuzzleRunOutput(candidate, context);
      if (!output.ok) {
        throw new Error(
          'Invalid Gearbox fixture: ' + JSON.stringify(output.error),
        );
      }
      return ok(output.value);
    },
  });

  let clock = 1000;
  return {
    summary,
    catalog,
    progression,
    base,
    trace,
    nextRunId() {
      trace.runIdConstructions += 1;
      trace.events.push('run-id');
      return `gearbox-run-${trace.runIdConstructions}`;
    },
    nextSeed() {
      trace.seedConstructions += 1;
      trace.events.push('seed');
      return 18;
    },
    now() {
      const value = clock;
      clock += 1;
      return value;
    },
  };
}

async function prepareConfigured(
  levelIndex: number,
  stateKind: 'playable' | 'completed',
  harness: Harness,
): Promise<Extract<PreparationOutcome, { readonly kind: 'ready-for-post' }>> {
  const view = mustValue(SELECTOR_GEARBOX.Preparation.open(
    levelIndex,
    harness,
  ));
  assert.equal(view.stateKind, stateKind);
  return mustReady(await SELECTOR_GEARBOX.Preparation.challenge(view, harness));
}

function createOutputContext(
  summary: CanonicalLevelCatalogSummary,
  input: Readonly<ScrewPuzzleRunInput>,
): CanonicalScrewPuzzleRunOutputValidationContext {
  const availability = getLevelCatalogAvailability(summary, input.levelIndex);
  if (availability.kind !== 'available') {
    assert.fail('Configured Gearbox input must have a catalog entry.');
  }
  const totals: Record<string, number> = {};
  for (const paletteId of CONFIGURED_PALETTE_IDS) totals[paletteId] = 0;
  const stream = mustValue(createMulberry32Random(input.randomSeed));
  for (
    let tripleIndex = 0;
    tripleIndex < availability.entry.expectedTripleCount;
    tripleIndex += 1
  ) {
    const paletteId = CONFIGURED_PALETTE_IDS[
      Math.floor(stream.nextFloat() * CONFIGURED_PALETTE_IDS.length)
    ];
    totals[paletteId] = (totals[paletteId] ?? 0) + 3;
  }
  return mustValue(createScrewPuzzleRunOutputValidationContext(
    summary,
    input,
    {
      colorInventory: CONFIGURED_PALETTE_IDS.map((paletteId) => ({
        paletteId,
        totalScrewCount: totals[paletteId] ?? 0,
      })),
    },
  ));
}

function passedOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): unknown {
  const totalScrewCount = context.startFacts.totalScrewCount;
  return {
    outcome: { kind: 'passed', reason: 'board-cleared' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount,
      removedScrewCount: totalScrewCount,
      matchedScrewCount: totalScrewCount,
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
      targetBoxCommittedScrewCount: totalScrewCount,
      temporaryTrayCommittedScrewCount: 0,
      remainingTargetColorQueueCount: 0,
    },
    settlement: settledFacts(),
  };
}

function failedOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): unknown {
  let matchedBudget = 3;
  let temporaryBudget = 5;
  const byColor = context.startFacts.colorInventory.map((row) => {
    const matchedScrewCount = Math.min(row.totalScrewCount, matchedBudget);
    matchedBudget -= matchedScrewCount;
    const afterMatched = row.totalScrewCount - matchedScrewCount;
    const temporaryTrayScrewCount = Math.min(afterMatched, temporaryBudget);
    temporaryBudget -= temporaryTrayScrewCount;
    return {
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount,
      temporaryTrayScrewCount,
      remainingScrewCount:
        row.totalScrewCount - matchedScrewCount - temporaryTrayScrewCount,
    };
  });
  assert.equal(matchedBudget, 0);
  assert.equal(temporaryBudget, 0);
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
    settlement: settledFacts(),
  };
}

function settledFacts(): Readonly<Record<string, 0>> {
  return {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  };
}

function approvedCatalogSummary(): CanonicalLevelCatalogSummary {
  return mustValue(createLevelCatalogSummary(
    JSON.parse(catalogSourceText),
    sha256Text,
  ));
}

function stateReply(
  stateKind: LevelProgressionLevelState['kind'],
  levelIndexOverride?: number,
): QueryScriptItem {
  return Object.freeze({
    type: 'state',
    stateKind,
    ...(levelIndexOverride === undefined ? {} : { levelIndexOverride }),
  });
}

function injectedQueryError(): LevelProgressionQueryError {
  return Object.freeze({
    code: 'level-progression-contract-error',
    invariant: 'level-state',
    message: 'Injected typed query failure.',
  });
}

function unconfiguredQueryError(value: number): LevelProgressionQueryError {
  const levelIndex = mustValue(createLevelIndex(value));
  return Object.freeze({
    code: 'level-not-configured',
    levelIndex,
    message: `No configured level exists at index ${value}.`,
  });
}

function selectorError(
  invariant: SelectorContractError['invariant'],
  message: string,
  cause?: unknown,
): Readonly<SelectorContractError> {
  return Object.freeze({
    code: 'selector-contract-error',
    invariant,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
}

function preparationStop(
  boundary: StopBoundary,
  detail: unknown,
): PreparationOutcome {
  return Object.freeze({ kind: 'stopped', boundary, detail });
}

function zeroTrace(): TraceCounts {
  return {
    levelStateQueries: [],
    browseTransitions: [],
    challengeAttempts: 0,
    finalStateQueries: [],
    runIdConstructions: 0,
    seedConstructions: 0,
    inputConstructions: 0,
    baseCalls: 0,
    baseInputs: [],
    envelopeAttempts: 0,
    canonicalEnvelopeCreations: 0,
    postBoundaryAttempts: 0,
    postEntries: 0,
    progressionCommandCalls: 0,
    progressionCommandArguments: [],
    progressionCommandResults: [],
    events: [],
  };
}

function assertNoBase(trace: TraceCounts): void {
  assert.equal(trace.runIdConstructions, 0);
  assert.equal(trace.seedConstructions, 0);
  assert.equal(trace.inputConstructions, 0);
  assert.equal(trace.baseCalls, 0);
  assert.deepEqual(trace.baseInputs, []);
  assert.equal(trace.envelopeAttempts, 0);
  assert.equal(trace.canonicalEnvelopeCreations, 0);
}

function mustReady(
  outcome: PreparationOutcome,
): Extract<PreparationOutcome, { readonly kind: 'ready-for-post' }> {
  assert.equal(outcome.kind, 'ready-for-post');
  if (outcome.kind !== 'ready-for-post') {
    assert.fail('Expected a canonical completed envelope.');
  }
  return outcome;
}

function mustStopped(
  outcome: PreparationOutcome,
): Extract<PreparationOutcome, { readonly kind: 'stopped' }> {
  assert.equal(outcome.kind, 'stopped');
  if (outcome.kind !== 'stopped') {
    assert.fail('Expected Preparation to stop.');
  }
  return outcome;
}

function mustPosted(
  result: Result<Readonly<PostObservation>, RunEnvelopeContractError>,
): Readonly<PostObservation> {
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail('Expected canonical Post acceptance.');
  return result.value;
}

function mustValue<T, E>(result: Result<T, E>): T {
  assert.equal(result.ok, true);
  if (!result.ok) {
    assert.fail('Expected success, received ' + JSON.stringify(result.error));
  }
  return result.value;
}

function sha256Text(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function isLevelStateKind(
  value: unknown,
): value is LevelProgressionLevelState['kind'] {
  return value === 'locked' || value === 'playable' || value === 'completed';
}

function isRecord(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactOwnKeys(
  value: object,
  expected: readonly PropertyKey[],
): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) => expected.includes(key));
}
