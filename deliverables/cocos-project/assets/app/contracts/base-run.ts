import type { CompletedRun } from '../../game-kit/src/core/Gearbox.ts';
import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';
import {
  CONFIGURED_PALETTE_IDS,
  createLevelIndex,
  getLevelCatalogAvailability,
  isCanonicalLevelCatalogSummary,
  isLevelIndex,
  type CanonicalLevelCatalogSummary,
  type ConfiguredLevelId,
  type InvalidLevelConfigError,
  type LevelConfigIntegrityError,
  type LevelIndex,
  type PaletteId,
  type SourceLayoutId,
} from './level-catalog.ts';

export { createLevelIndex, isLevelIndex } from './level-catalog.ts';
export type { LevelIndex } from './level-catalog.ts';

declare const RUN_SEED_BRAND: unique symbol;
declare const RUN_ID_BRAND: unique symbol;
declare const CANONICAL_OUTPUT_VALIDATION_CONTEXT_BRAND: unique symbol;

/** A validated unsigned 32-bit seed. */
export type RunSeed = number & { readonly [RUN_SEED_BRAND]: 'RunSeed' };
/** A non-blank identity created once by Preparation for one Base run. */
export type RunId = string & { readonly [RUN_ID_BRAND]: 'RunId' };

export interface ScalarContractError {
  readonly code: 'invalid-run-seed' | 'invalid-run-id';
  readonly message: string;
  readonly value: unknown;
}

export function isRunSeed(value: unknown): value is RunSeed {
  return Number.isInteger(value)
    && (value as number) >= 0
    && (value as number) <= 0xffff_ffff;
}

export function createRunSeed(
  value: unknown,
): Result<RunSeed, ScalarContractError> {
  return isRunSeed(value)
    ? ok(value)
    : err(Object.freeze({
      code: 'invalid-run-seed',
      message: 'randomSeed must be an unsigned 32-bit integer.',
      value,
    }));
}

export function createRunId(
  value: unknown,
): Result<RunId, ScalarContractError> {
  return typeof value === 'string' && value.trim().length > 0
    ? ok(value as RunId)
    : err(Object.freeze({
      code: 'invalid-run-id',
      message: 'runId must be a non-blank string.',
      value,
    }));
}

export interface ScrewPuzzleRunInput {
  readonly levelIndex: LevelIndex;
  readonly randomSeed: RunSeed;
}

export interface InvalidRunInputError {
  readonly code: 'invalid-input';
  readonly invariant: string;
  readonly message: string;
  readonly path?: string;
}

const verifiedInputs = new WeakSet<object>();

/** Accepts exactly the detached immutable two-scalar Base input. */
export function createScrewPuzzleRunInput(
  value: unknown,
): Result<Readonly<ScrewPuzzleRunInput>, InvalidRunInputError> {
  const keys = ['levelIndex', 'randomSeed'] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return err(invalidInput(
      'run-input-shape',
      `RunInput must contain exactly: ${keys.join(', ')}.`,
      '/',
    ));
  }
  const levelIndex = createLevelIndex(value.levelIndex);
  if (!levelIndex.ok) {
    return err(invalidInput(
      'level-index-domain',
      levelIndex.error.message,
      '/levelIndex',
    ));
  }
  const randomSeed = createRunSeed(value.randomSeed);
  if (!randomSeed.ok) {
    return err(invalidInput(
      'random-seed-domain',
      randomSeed.error.message,
      '/randomSeed',
    ));
  }
  const input = Object.freeze({
    levelIndex: levelIndex.value,
    randomSeed: randomSeed.value,
  });
  verifiedInputs.add(input);
  return ok(input);
}

export const RUN_RANDOM_ALGORITHM =
  'mulberry32-v1-project-normalization' as const;

export interface RunRandomStream {
  readonly algorithm: typeof RUN_RANDOM_ALGORITHM;
  readonly initialSeed: RunSeed;
  readonly draws: number;
  nextUint32(): number;
  nextFloat(): number;
}

/** Deterministic project-owned stream; nextFloat() returns [0, 1). */
export function createMulberry32Random(
  seed: unknown,
): Result<RunRandomStream, ScalarContractError> {
  const validatedSeed = createRunSeed(seed);
  if (!validatedSeed.ok) return validatedSeed;

  let state: number = validatedSeed.value;
  let draws = 0;
  const stream: RunRandomStream = {
    algorithm: RUN_RANDOM_ALGORITHM,
    initialSeed: validatedSeed.value,
    get draws() {
      return draws;
    },
    nextUint32() {
      state = (state + 0x6d2b_79f5) >>> 0;
      let mixed = state;
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      draws += 1;
      return (mixed ^ (mixed >>> 14)) >>> 0;
    },
    nextFloat() {
      return stream.nextUint32() / 0x1_0000_0000;
    },
  };
  return ok(Object.freeze(stream));
}

export interface RunSeedSourceError {
  readonly code: 'unavailable' | 'runtime-error';
  readonly message: string;
  readonly cause?: unknown;
}

/** Production adapters provide seeds; Base never reads clock or Math.random. */
export interface RunSeedSource {
  nextSeed(): Promise<Result<RunSeed, RunSeedSourceError>>;
}

export const RUN_SEED_SOURCE = createCapabilityToken<RunSeedSource>(
  'giai-do-vit.run-seed-source',
);

export interface LevelNotFoundError {
  readonly code: 'level-not-found';
  readonly levelIndex: LevelIndex;
  readonly message: string;
}

export interface CancelledRunError {
  readonly code: 'cancelled';
  readonly reason: 'confirmed-exit';
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly cleanup: 'settled-idempotent';
  readonly message: string;
}

export interface BaseRuntimeError {
  readonly code: 'runtime-error';
  readonly invariant: string;
  readonly message: string;
  readonly path?: string;
}

export type BaseRunError =
  | InvalidRunInputError
  | LevelNotFoundError
  | InvalidLevelConfigError
  | LevelConfigIntegrityError
  | CancelledRunError
  | BaseRuntimeError;

export type ScrewPuzzleBaseRunError = BaseRunError;

export type BaseRunCompletion = Result<
  Readonly<ScrewPuzzleRunOutput>,
  BaseRunError
>;

/** Direct Base contract: a success is the factual output, never a wrapper. */
export interface ScrewPuzzleBaseLayer {
  run(input: Readonly<ScrewPuzzleRunInput>): Promise<BaseRunCompletion>;
}

export interface ResolvedLevelRunIdentity {
  readonly schemaVersion: 2;
  readonly catalogId: 'giai-do-vit.base-levels';
  readonly configVersion: '2.0.0-gate0-candidate-source-aligned';
  readonly status: 'candidate-awaiting-gate0-approval';
  readonly runtimeApproved: false;
  readonly catalogDigestAlgorithm:
    'sha256-canonical-json-without-catalogDigest-v1';
  readonly catalogDigest:
    '757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52';
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly levelRevision: 3;
  readonly proposalClassification: 'source-aligned-project-candidate';
  readonly proposalDecisionStatus: 'candidate-awaiting-gate0-approval';
  readonly sourceAuthority: 'inferred-compiled-build-static';
  readonly entryKind: 'direct-source-layout' | 'explicit-repeat';
  readonly reusesLevelId: ConfiguredLevelId | null;
  readonly sourceLayoutId: SourceLayoutId;
  readonly sourceLayoutSha256: string;
  readonly expectedLayerCount: number;
  readonly expectedPlateCount: number;
  readonly expectedHoleCount: number;
  readonly expectedTripleCount: number;
  readonly expectedFirstClearSeconds: number;
  readonly durationStatus: 'provisional-tuning-hypothesis';
  readonly runtimeTimeLimitAllowed: false;
}

export interface PaletteInventoryFact {
  readonly paletteId: PaletteId;
  readonly totalScrewCount: number;
}

export interface ScrewPuzzleRunStartProjection {
  readonly totalScrewCount: number;
  readonly colorInventory: readonly Readonly<PaletteInventoryFact>[];
}

export interface ScrewPuzzleRunOutputValidationContext {
  readonly input: Readonly<ScrewPuzzleRunInput>;
  readonly resolvedLevel: Readonly<ResolvedLevelRunIdentity>;
  readonly startFacts: Readonly<ScrewPuzzleRunStartProjection>;
}

export type CanonicalScrewPuzzleRunOutputValidationContext =
  Readonly<ScrewPuzzleRunOutputValidationContext> & {
    readonly [CANONICAL_OUTPUT_VALIDATION_CONTEXT_BRAND]: true;
  };

export interface ScrewPuzzleRunOutputValidationContextCandidate {
  readonly colorInventory: readonly Readonly<PaletteInventoryFact>[];
}

const verifiedOutputContexts = new WeakSet<object>();

/**
 * Creates the neutral proof from one canonical catalog, verified input and the
 * frozen-start color inventory produced by Base deterministic construction.
 */
export function createScrewPuzzleRunOutputValidationContext(
  catalog: CanonicalLevelCatalogSummary,
  input: Readonly<ScrewPuzzleRunInput>,
  value: unknown,
): Result<CanonicalScrewPuzzleRunOutputValidationContext, BaseRunError> {
  if (!isCanonicalLevelCatalogSummary(catalog)) {
    return err(Object.freeze({
      code: 'invalid-level-config',
      invariant: 'catalog-verification',
      message: 'Output context requires a canonical level catalog summary.',
      path: '/',
    }));
  }
  if (!verifiedInputs.has(input)) {
    return err(invalidInput(
      'run-input-verification',
      'Output context requires createScrewPuzzleRunInput() evidence.',
      '/',
    ));
  }
  const availability = getLevelCatalogAvailability(catalog, input.levelIndex);
  if (availability.kind === 'not-configured') {
    return err(Object.freeze({
      code: 'level-not-found',
      levelIndex: input.levelIndex,
      message: `No exact configured level exists at index ${input.levelIndex}.`,
    }));
  }
  if (!isRecord(value)
    || !hasExactOwnKeys(value, ['colorInventory'])
    || !Array.isArray(value.colorInventory)
    || !hasExactArrayElements(value.colorInventory)
    || value.colorInventory.length !== CONFIGURED_PALETTE_IDS.length) {
    return err(createBaseRuntimeError(
      'output-context-color-inventory',
      'Frozen-start inventory must contain the five configured colors in canonical order.',
      '/colorInventory',
    ));
  }

  const colorInventory: Readonly<PaletteInventoryFact>[] = [];
  let totalScrewCount = 0;
  for (let index = 0; index < CONFIGURED_PALETTE_IDS.length; index += 1) {
    const row = value.colorInventory[index];
    if (!isRecord(row)
      || !hasExactOwnKeys(row, ['paletteId', 'totalScrewCount'])
      || row.paletteId !== CONFIGURED_PALETTE_IDS[index]
      || !isNonNegativeSafeInteger(row.totalScrewCount)
      || (row.totalScrewCount as number) % 3 !== 0) {
      return err(createBaseRuntimeError(
        'output-context-color-inventory',
        'Every color row must be canonical and contain a whole number of triples.',
        `/colorInventory/${index}`,
      ));
    }
    totalScrewCount += row.totalScrewCount as number;
    colorInventory.push(Object.freeze({
      paletteId: row.paletteId as PaletteId,
      totalScrewCount: row.totalScrewCount as number,
    }));
  }
  const entry = availability.entry;
  if (totalScrewCount !== entry.expectedHoleCount
    || totalScrewCount !== entry.expectedTripleCount * 3) {
    return err(createBaseRuntimeError(
      'output-context-start-accounting',
      'Frozen-start color inventory must equal the catalog hole/triple totals.',
      '/colorInventory',
    ));
  }
  const expectedInventory = new Map<PaletteId, number>();
  for (const paletteId of CONFIGURED_PALETTE_IDS) {
    expectedInventory.set(paletteId, 0);
  }
  const stream = createMulberry32Random(input.randomSeed);
  if (!stream.ok) {
    return err(createBaseRuntimeError(
      'output-context-seed-inventory',
      'Could not reproduce the deterministic frozen-start inventory.',
      '/colorInventory',
    ));
  }
  for (let tripleIndex = 0;
    tripleIndex < entry.expectedTripleCount;
    tripleIndex += 1) {
    const paletteId = CONFIGURED_PALETTE_IDS[
      Math.floor(stream.value.nextFloat() * CONFIGURED_PALETTE_IDS.length)
    ];
    expectedInventory.set(
      paletteId,
      (expectedInventory.get(paletteId) ?? 0) + 3,
    );
  }
  for (const row of colorInventory) {
    if (row.totalScrewCount !== expectedInventory.get(row.paletteId)) {
      return err(createBaseRuntimeError(
        'output-context-seed-inventory',
        'Frozen-start color inventory must reproduce the injected seed exactly.',
        '/colorInventory',
      ));
    }
  }

  const resolvedLevel = Object.freeze({
    schemaVersion: catalog.schemaVersion,
    catalogId: catalog.catalogId,
    configVersion: catalog.configVersion,
    status: catalog.status,
    runtimeApproved: catalog.runtimeApproved,
    catalogDigestAlgorithm: catalog.catalogDigestAlgorithm,
    catalogDigest: catalog.catalogDigest,
    levelIndex: input.levelIndex,
    levelId: entry.levelId,
    levelRevision: entry.revision,
    proposalClassification: entry.proposalClassification,
    proposalDecisionStatus: entry.proposalDecisionStatus,
    sourceAuthority: entry.sourceAuthority,
    entryKind: entry.entryKind,
    reusesLevelId: entry.reusesLevelId,
    sourceLayoutId: entry.sourceLayoutId,
    sourceLayoutSha256: entry.sourceLayoutSha256,
    expectedLayerCount: entry.expectedLayerCount,
    expectedPlateCount: entry.expectedPlateCount,
    expectedHoleCount: entry.expectedHoleCount,
    expectedTripleCount: entry.expectedTripleCount,
    expectedFirstClearSeconds: entry.expectedFirstClearSeconds,
    durationStatus: entry.durationStatus,
    runtimeTimeLimitAllowed: entry.runtimeTimeLimitAllowed,
  }) satisfies Readonly<ResolvedLevelRunIdentity>;
  const context = Object.freeze({
    input,
    resolvedLevel,
    startFacts: Object.freeze({
      totalScrewCount,
      colorInventory: Object.freeze(colorInventory),
    }),
  }) as CanonicalScrewPuzzleRunOutputValidationContext;
  verifiedOutputContexts.add(context);
  return ok(context);
}

export type ScrewPuzzleRunOutcome =
  | Readonly<{ readonly kind: 'passed'; readonly reason: 'board-cleared' }>
  | Readonly<{
    readonly kind: 'failed';
    readonly reason: 'temporary-tray-settled-full';
  }>;

export interface ScrewPuzzleBoardFacts {
  readonly totalPlateCount: number;
  readonly totalScrewCount: number;
  readonly removedScrewCount: number;
  readonly matchedScrewCount: number;
  readonly temporaryTrayScrewCount: number;
  readonly remainingScrewCount: number;
}

export interface ScrewPuzzleColorFacts {
  readonly paletteId: PaletteId;
  readonly totalScrewCount: number;
  readonly matchedScrewCount: number;
  readonly temporaryTrayScrewCount: number;
  readonly remainingScrewCount: number;
}

export interface ScrewPuzzleDestinationFacts {
  readonly completedTargetBoxCount: number;
  readonly targetBoxCommittedScrewCount: number;
  readonly temporaryTrayCommittedScrewCount: number;
  readonly remainingTargetColorQueueCount: number;
}

export interface ScrewPuzzleSettlementFacts {
  readonly outstandingReservationCount: 0;
  readonly activeTransferCount: 0;
  readonly activeReplacementCount: 0;
  readonly activeDrainCount: 0;
  readonly pendingTerminalTransactionCount: 0;
}

export interface ScrewPuzzleRunOutput {
  readonly outcome: ScrewPuzzleRunOutcome;
  readonly resolvedLevel: Readonly<ResolvedLevelRunIdentity>;
  readonly board: Readonly<ScrewPuzzleBoardFacts>;
  readonly byColor: readonly Readonly<ScrewPuzzleColorFacts>[];
  readonly destination: Readonly<ScrewPuzzleDestinationFacts>;
  readonly settlement: Readonly<ScrewPuzzleSettlementFacts>;
}

/** Cancellation and all errors are Result alternatives, never normal output. */
export function validateScrewPuzzleRunOutput(
  value: unknown,
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): Result<Readonly<ScrewPuzzleRunOutput>, BaseRunError> {
  if (!verifiedOutputContexts.has(context)) {
    return err(createBaseRuntimeError(
      'output-context-verification',
      'Run output validation requires a verified Base context.',
    ));
  }
  const outputKeys = [
    'outcome', 'resolvedLevel', 'board', 'byColor', 'destination', 'settlement',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, outputKeys)) {
    return outputInvariant(
      'output-shape',
      `RunOutput must contain exactly: ${outputKeys.join(', ')}.`,
      '/',
    );
  }
  if (!resolvedIdentityMatches(value.resolvedLevel, context.resolvedLevel)) {
    return outputInvariant(
      'resolved-level-identity',
      'RunOutput identity must exactly match the frozen start snapshot.',
      '/resolvedLevel',
    );
  }

  const outcome = value.outcome;
  if (!isRecord(outcome)
    || !hasExactOwnKeys(outcome, ['kind', 'reason'])
    || !((outcome.kind === 'passed' && outcome.reason === 'board-cleared')
      || (outcome.kind === 'failed'
        && outcome.reason === 'temporary-tray-settled-full'))) {
    return outputInvariant(
      'outcome',
      'Outcome must be factual board-cleared pass or settled-full-tray failure.',
      '/outcome',
    );
  }

  const board = value.board;
  const boardKeys = [
    'totalPlateCount', 'totalScrewCount', 'removedScrewCount',
    'matchedScrewCount', 'temporaryTrayScrewCount', 'remainingScrewCount',
  ] as const;
  if (!isRecord(board)
    || !hasExactOwnKeys(board, boardKeys)
    || !boardKeys.every((key) => isNonNegativeSafeInteger(board[key]))) {
    return outputInvariant(
      'board-facts',
      'Every board counter must be a non-negative safe integer in the exact shape.',
      '/board',
    );
  }
  if (board.totalPlateCount !== context.resolvedLevel.expectedPlateCount
    || board.totalScrewCount !== context.startFacts.totalScrewCount
    || board.removedScrewCount
      !== (board.matchedScrewCount as number)
        + (board.temporaryTrayScrewCount as number)
    || board.totalScrewCount
      !== (board.removedScrewCount as number)
        + (board.remainingScrewCount as number)) {
    return outputInvariant(
      'board-accounting',
      'Board counts must match the catalog start and conserve every screw.',
      '/board',
    );
  }

  const destination = value.destination;
  const destinationKeys = [
    'completedTargetBoxCount', 'targetBoxCommittedScrewCount',
    'temporaryTrayCommittedScrewCount', 'remainingTargetColorQueueCount',
  ] as const;
  if (!isRecord(destination)
    || !hasExactOwnKeys(destination, destinationKeys)
    || !destinationKeys.every((key) =>
      isNonNegativeSafeInteger(destination[key]))) {
    return outputInvariant(
      'destination-facts',
      'Destination counters must be non-negative safe integers in the exact shape.',
      '/destination',
    );
  }
  if (destination.targetBoxCommittedScrewCount !== board.matchedScrewCount
    || destination.temporaryTrayCommittedScrewCount
      !== board.temporaryTrayScrewCount
    || (destination.completedTargetBoxCount as number)
      > Math.floor((destination.targetBoxCommittedScrewCount as number) / 3)
    || (destination.completedTargetBoxCount as number)
      + (destination.remainingTargetColorQueueCount as number)
      > context.resolvedLevel.expectedTripleCount
    || context.resolvedLevel.expectedTripleCount
      - (destination.completedTargetBoxCount as number)
      - (destination.remainingTargetColorQueueCount as number)
      > 3) {
    return outputInvariant(
      'destination-accounting',
      'Destination facts must agree with board counts, queue and at most three active target colors.',
      '/destination',
    );
  }

  const settlement = value.settlement;
  const settlementKeys = [
    'outstandingReservationCount', 'activeTransferCount',
    'activeReplacementCount', 'activeDrainCount',
    'pendingTerminalTransactionCount',
  ] as const;
  if (!isRecord(settlement)
    || !hasExactOwnKeys(settlement, settlementKeys)
    || !settlementKeys.every((key) => settlement[key] === 0)) {
    return outputInvariant(
      'terminal-settlement',
      'Every reservation, transfer, replacement, drain and terminal transaction must settle to zero.',
      '/settlement',
    );
  }

  if (!Array.isArray(value.byColor)
    || !hasExactArrayElements(value.byColor)
    || value.byColor.length !== CONFIGURED_PALETTE_IDS.length) {
    return outputInvariant(
      'color-facts-shape',
      'byColor must contain the five configured colors in canonical order.',
      '/byColor',
    );
  }
  const colorKeys = [
    'paletteId', 'totalScrewCount', 'matchedScrewCount',
    'temporaryTrayScrewCount', 'remainingScrewCount',
  ] as const;
  let total = 0;
  let matched = 0;
  let temporary = 0;
  let remaining = 0;
  let completedTargetBoxesFromColors = 0;
  let partialTargetColorCount = 0;
  for (let index = 0; index < CONFIGURED_PALETTE_IDS.length; index += 1) {
    const row = value.byColor[index];
    const startRow = context.startFacts.colorInventory[index];
    if (!isRecord(row)
      || !hasExactOwnKeys(row, colorKeys)
      || row.paletteId !== CONFIGURED_PALETTE_IDS[index]
      || row.paletteId !== startRow.paletteId
      || row.totalScrewCount !== startRow.totalScrewCount
      || !colorKeys.slice(1).every((key) =>
        isNonNegativeSafeInteger(row[key]))
      || row.totalScrewCount
        !== (row.matchedScrewCount as number)
          + (row.temporaryTrayScrewCount as number)
          + (row.remainingScrewCount as number)) {
      return outputInvariant(
        'color-facts-accounting',
        `Color row ${index} must match seeded inventory and conserve screws.`,
        `/byColor/${index}`,
      );
    }
    total += row.totalScrewCount as number;
    matched += row.matchedScrewCount as number;
    temporary += row.temporaryTrayScrewCount as number;
    remaining += row.remainingScrewCount as number;
    completedTargetBoxesFromColors += Math.floor(
      (row.matchedScrewCount as number) / 3,
    );
    if ((row.matchedScrewCount as number) % 3 !== 0) {
      partialTargetColorCount += 1;
    }
  }
  if (total !== board.totalScrewCount
    || matched !== board.matchedScrewCount
    || temporary !== board.temporaryTrayScrewCount
    || remaining !== board.remainingScrewCount) {
    return outputInvariant(
      'color-facts-totals',
      'Color totals must equal global board and destination totals.',
      '/byColor',
    );
  }
  if (destination.completedTargetBoxCount
    !== completedTargetBoxesFromColors) {
    return outputInvariant(
      'destination-completed-box-accounting',
      'Completed target boxes must equal the sum of complete three-screw color groups.',
      '/destination/completedTargetBoxCount',
    );
  }
  const activeTargetColorCount =
    context.resolvedLevel.expectedTripleCount
      - (destination.completedTargetBoxCount as number)
      - (destination.remainingTargetColorQueueCount as number);
  if ((destination.remainingTargetColorQueueCount as number) > 0
    && activeTargetColorCount !== 3) {
    return outputInvariant(
      'destination-queue-replacement-accounting',
      'A nonempty replacement queue requires exactly three active target colors after settlement.',
      '/destination/remainingTargetColorQueueCount',
    );
  }
  if (partialTargetColorCount > activeTargetColorCount) {
    return outputInvariant(
      'destination-active-color-capacity',
      'Partial target-color groups cannot exceed the derived active target-box count.',
      '/byColor',
    );
  }

  if (outcome.kind === 'passed') {
    if (board.remainingScrewCount !== 0
      || board.temporaryTrayScrewCount !== 0
      || board.matchedScrewCount !== board.totalScrewCount
      || destination.completedTargetBoxCount
        !== context.resolvedLevel.expectedTripleCount
      || destination.remainingTargetColorQueueCount !== 0) {
      return outputInvariant(
        'passed-terminal',
        'Pass requires a fully matched board, empty tray/queue and all boxes completed.',
        '/outcome',
      );
    }
  } else if (board.temporaryTrayScrewCount !== 5
    || board.remainingScrewCount === 0) {
    return outputInvariant(
      'failed-terminal',
      'Failure requires five settled temporary screws while board screws remain.',
      '/outcome',
    );
  }

  return ok(
    freezeJsonClone(value) as unknown as Readonly<ScrewPuzzleRunOutput>,
  );
}

export function createCancelledRunError(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): Result<Readonly<CancelledRunError>, BaseRuntimeError> {
  if (!verifiedOutputContexts.has(context)) {
    return err(createBaseRuntimeError(
      'cancel-context-verification',
      'Cancellation requires a verified Base run context.',
    ));
  }
  return ok(Object.freeze({
    code: 'cancelled',
    reason: 'confirmed-exit',
    levelIndex: context.input.levelIndex,
    levelId: context.resolvedLevel.levelId,
    cleanup: 'settled-idempotent',
    message: 'Run cancelled after idempotent Base cleanup; no normal output exists.',
  }));
}

export function createBaseRuntimeError(
  invariant: string,
  message: string,
  path?: string,
): Readonly<BaseRuntimeError> {
  return Object.freeze({
    code: 'runtime-error',
    invariant,
    message,
    ...(path === undefined ? {} : { path }),
  });
}

export type ScrewPuzzleCompletedRun = Readonly<CompletedRun<
  ScrewPuzzleRunInput,
  ScrewPuzzleRunOutput
>>;

export interface RunEnvelopeContractError {
  readonly code: 'invalid-run-envelope';
  readonly invariant: string;
  readonly message: string;
  readonly cause?: unknown;
}

/** Metadata-only Gearbox envelope; none of these fields changes Base outcome. */
export function createScrewPuzzleCompletedRun(
  value: unknown,
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): Result<ScrewPuzzleCompletedRun, RunEnvelopeContractError> {
  const keys = ['runId', 'input', 'output', 'startedAtMs', 'endedAtMs'] as const;
  if (!verifiedOutputContexts.has(context)) {
    return envelopeError(
      'output-context-verification',
      'CompletedRun requires a verified output context.',
    );
  }
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return envelopeError(
      'envelope-shape',
      `CompletedRun must contain exactly: ${keys.join(', ')}.`,
    );
  }
  const runId = createRunId(value.runId);
  if (!runId.ok) {
    return envelopeError('run-id', runId.error.message, runId.error);
  }
  const input = createScrewPuzzleRunInput(value.input);
  if (!input.ok) {
    return envelopeError('input', input.error.message, input.error);
  }
  if (input.value.levelIndex !== context.input.levelIndex
    || input.value.randomSeed !== context.input.randomSeed) {
    return envelopeError(
      'input-context-identity',
      'CompletedRun input must match context levelIndex and randomSeed exactly.',
    );
  }
  const output = validateScrewPuzzleRunOutput(value.output, context);
  if (!output.ok) {
    return envelopeError('output', output.error.message, output.error);
  }
  if (!isNonNegativeSafeInteger(value.startedAtMs)
    || !isNonNegativeSafeInteger(value.endedAtMs)
    || (value.endedAtMs as number) < (value.startedAtMs as number)) {
    return envelopeError(
      'timestamps',
      'startedAtMs and endedAtMs must be ordered non-negative safe integers.',
    );
  }
  return ok(Object.freeze({
    runId: runId.value,
    input: input.value,
    output: output.value,
    startedAtMs: value.startedAtMs as number,
    endedAtMs: value.endedAtMs as number,
  }));
}

const RESOLVED_LEVEL_KEYS = Object.freeze([
  'schemaVersion', 'catalogId', 'configVersion', 'status', 'runtimeApproved',
  'catalogDigestAlgorithm', 'catalogDigest', 'levelIndex', 'levelId',
  'levelRevision', 'proposalClassification', 'proposalDecisionStatus',
  'sourceAuthority', 'entryKind', 'reusesLevelId', 'sourceLayoutId',
  'sourceLayoutSha256', 'expectedLayerCount', 'expectedPlateCount',
  'expectedHoleCount', 'expectedTripleCount', 'expectedFirstClearSeconds',
  'durationStatus', 'runtimeTimeLimitAllowed',
] as const);

function resolvedIdentityMatches(
  value: unknown,
  expected: Readonly<ResolvedLevelRunIdentity>,
): boolean {
  return isRecord(value)
    && hasExactOwnKeys(value, RESOLVED_LEVEL_KEYS)
    && RESOLVED_LEVEL_KEYS.every((key) => value[key] === expected[key]);
}

function invalidInput(
  invariant: string,
  message: string,
  path?: string,
): Readonly<InvalidRunInputError> {
  return Object.freeze({
    code: 'invalid-input',
    invariant,
    message,
    ...(path === undefined ? {} : { path }),
  });
}

function outputInvariant(
  invariant: string,
  message: string,
  path?: string,
): Result<never, BaseRuntimeError> {
  return err(createBaseRuntimeError(invariant, message, path));
}

function envelopeError(
  invariant: string,
  message: string,
  cause?: unknown,
): Result<never, RunEnvelopeContractError> {
  return err(Object.freeze({
    code: 'invalid-run-envelope',
    invariant,
    message,
    ...(cause === undefined ? {} : { cause }),
  }));
}

function freezeJsonClone(value: unknown): unknown {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => freezeJsonClone(item)));
  }
  if (isRecord(value)) {
    const clone: Record<string, unknown> = {};
    for (const key of Object.keys(value)) {
      clone[key] = freezeJsonClone(value[key]);
    }
    return Object.freeze(clone);
  }
  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactOwnKeys(value: object, expected: readonly string[]): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) => typeof key === 'string' && expected.includes(key));
}

function hasExactArrayElements(value: readonly unknown[]): boolean {
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1 || !keys.includes('length')) return false;
  for (let index = 0; index < value.length; index += 1) {
    if (!keys.includes(String(index))) return false;
  }
  return true;
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}
