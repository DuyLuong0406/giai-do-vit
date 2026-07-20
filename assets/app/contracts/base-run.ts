import type {
  BaseRunError as GameKitBaseRunError,
  CompletedRun,
} from '../../game-kit/src/core/Gearbox.ts';
import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';
import {
  CONFIGURED_LEVEL_IDS,
  createLevelIndex,
  getLevelCatalogAvailability,
  isLevelIndex,
  isCanonicalLevelCatalogSummary,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_DEFINITION_DIGEST_ALGORITHM,
  LEVEL_DEFINITION_REVISION,
  type ConfiguredLevelId,
  type CanonicalLevelCatalogSummary,
  type LevelCatalogDigest,
  type LevelDefinitionDigest,
  type LevelIndex,
} from './level-catalog.ts';

export { createLevelIndex, isLevelIndex } from './level-catalog.ts';
export type { LevelIndex } from './level-catalog.ts';

declare const RUN_SEED_BRAND: unique symbol;
declare const RUN_ID_BRAND: unique symbol;
declare const PALETTE_ID_BRAND: unique symbol;
declare const CANONICAL_OUTPUT_VALIDATION_CONTEXT_BRAND: unique symbol;
declare const CANONICAL_BASE_RUN_COMPLETION_BRAND: unique symbol;

const canonicalOutputValidationContexts = new WeakSet<object>();

/** A validated unsigned 32-bit seed. */
export type RunSeed = number & { readonly [RUN_SEED_BRAND]: 'RunSeed' };

/** A non-blank identity created once by Preparation for one Base run. */
export type RunId = string & { readonly [RUN_ID_BRAND]: 'RunId' };

/** A non-blank Base-owned palette identity carried only as an accounting key. */
export type PaletteId = string & { readonly [PALETTE_ID_BRAND]: 'PaletteId' };

export interface ScalarContractError {
  readonly code: 'invalid-run-seed' | 'invalid-run-id' | 'invalid-palette-id';
  readonly message: string;
  readonly value: unknown;
}

export function isRunSeed(value: unknown): value is RunSeed {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 0xffff_ffff;
}

export function createRunSeed(value: unknown): Result<RunSeed, ScalarContractError> {
  return isRunSeed(value)
    ? ok(value)
    : err(Object.freeze({
      code: 'invalid-run-seed',
      message: 'randomSeed must be an unsigned 32-bit integer.',
      value,
    }));
}

export function createRunId(value: unknown): Result<RunId, ScalarContractError> {
  return typeof value === 'string' && value.trim().length > 0
    ? ok(value as RunId)
    : err(Object.freeze({
      code: 'invalid-run-id',
      message: 'runId must be a non-blank string.',
      value,
    }));
}

export function createPaletteId(value: unknown): Result<PaletteId, ScalarContractError> {
  return typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value)
    ? ok(value as PaletteId)
    : err(Object.freeze({
      code: 'invalid-palette-id',
      message: 'paletteId must be a stable ASCII identifier without whitespace or control characters.',
      value,
    }));
}

/** The complete immutable cross-layer Base input. */
export interface ScrewPuzzleRunInput {
  readonly levelIndex: LevelIndex;
  readonly randomSeed: RunSeed;
}

export function createScrewPuzzleRunInput(
  value: unknown,
): Result<Readonly<ScrewPuzzleRunInput>, BaseRunError> {
  if (!isRecord(value) || !hasExactOwnKeys(value, ['levelIndex', 'randomSeed'])) {
    return invalidInput('RunInput must contain exactly levelIndex and randomSeed.');
  }

  const levelIndex = createLevelIndex(value.levelIndex);
  if (!levelIndex.ok) return invalidInput(levelIndex.error.message, levelIndex.error);

  const randomSeed = createRunSeed(value.randomSeed);
  if (!randomSeed.ok) return invalidInput(randomSeed.error.message, randomSeed.error);

  return ok(Object.freeze({
    levelIndex: levelIndex.value,
    randomSeed: randomSeed.value,
  }));
}

export const RUN_RANDOM_ALGORITHM = 'mulberry32-v1' as const;

export interface RunRandomStream {
  readonly algorithm: typeof RUN_RANDOM_ALGORITHM;
  readonly initialSeed: RunSeed;
  readonly draws: number;
  nextUint32(): number;
  nextFloat(): number;
}

/** Deterministic project-owned stream; `nextFloat()` returns [0, 1). */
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

/** Game-local Base failures not present in the pinned game-kit union. */
export interface LevelNotFoundRunError {
  readonly code: 'level-not-found';
  readonly levelIndex: LevelIndex;
  readonly message: string;
}

export interface InvalidLevelConfigRunError {
  readonly code: 'invalid-level-config';
  readonly invariant: string;
  readonly message: string;
  readonly levelIndex?: LevelIndex;
  readonly path?: string;
  readonly cause?: unknown;
}

export interface LevelConfigIntegrityRunError {
  readonly code: 'level-config-integrity';
  readonly reference: string;
  readonly message: string;
  readonly expectedDigest?: string;
  readonly actualDigest?: string;
  readonly cause?: unknown;
}

export type BaseRunError =
  | GameKitBaseRunError
  | LevelNotFoundRunError
  | InvalidLevelConfigRunError
  | LevelConfigIntegrityRunError;

export type ScrewPuzzleBaseRunError = BaseRunError;

export type ScrewPuzzleRunOutcome =
  | { readonly kind: 'passed'; readonly reason: 'all-phases-cleared' }
  | { readonly kind: 'failed'; readonly reason: 'rack-full' };

export interface ResolvedLevelRunIdentity {
  readonly levelIndex: LevelIndex;
  readonly levelId: ConfiguredLevelId;
  readonly levelRevision: typeof LEVEL_DEFINITION_REVISION;
  readonly catalogId: typeof LEVEL_CATALOG_ID;
  readonly configVersion: typeof LEVEL_CATALOG_CONFIG_VERSION;
  readonly catalogDigestAlgorithm: typeof LEVEL_CATALOG_DIGEST_ALGORITHM;
  readonly catalogDigest: LevelCatalogDigest;
  readonly levelDefinitionDigestAlgorithm: typeof LEVEL_DEFINITION_DIGEST_ALGORITHM;
  readonly levelDefinitionDigest: LevelDefinitionDigest;
}

export interface PaletteScrewAccounting {
  readonly paletteId: PaletteId;
  readonly totalScrewCount: number;
  readonly matchedScrewCount: number;
  readonly rackCommittedScrewCount: number;
  readonly remainingScrewCount: number;
}

/** Exact palette identity and total inventory copied from the frozen start snapshot. */
export interface PaletteScrewInventoryExpectation {
  readonly paletteId: PaletteId;
  readonly totalScrewCount: number;
}

/**
 * Validation-only facts copied from the frozen start snapshot. This is neither
 * RunInput nor RunOutput and carries no geometry, mechanic, reward or route data.
 */
export interface ScrewPuzzleRunOutputValidationContext {
  readonly resolvedLevel: Readonly<ResolvedLevelRunIdentity>;
  readonly phaseCount: number;
  readonly paletteInventory: readonly Readonly<PaletteScrewInventoryExpectation>[];
}

export type CanonicalScrewPuzzleRunOutputValidationContext =
  Readonly<ScrewPuzzleRunOutputValidationContext> & {
    readonly [CANONICAL_OUTPUT_VALIDATION_CONTEXT_BRAND]:
      'CanonicalScrewPuzzleRunOutputValidationContext';
  };

export interface RunOutputValidationContextContractError {
  readonly code: 'invalid-run-output-validation-context';
  readonly invariant: string;
  readonly message: string;
  readonly cause?: unknown;
}

/** Normal terminal facts only; cancellation and errors never use this shape. */
export interface ScrewPuzzleRunOutput {
  readonly outcome: ScrewPuzzleRunOutcome;
  readonly resolvedLevel: Readonly<ResolvedLevelRunIdentity>;
  readonly phaseCount: number;
  readonly completedPhaseCount: number;
  readonly totalScrewCount: number;
  readonly removedScrewCount: number;
  readonly matchedScrewCount: number;
  readonly rackCommittedScrewCount: number;
  readonly remainingScrewCount: number;
  readonly byPalette: readonly Readonly<PaletteScrewAccounting>[];
  readonly outstandingReservationCount: number;
  readonly activeTransferCount: number;
  readonly activeTripleRemovalCount: number;
}

/** Exact payload canonicalized before Base hands a successful run to Gearbox. */
export interface ScrewPuzzleBaseRunCompletionFields {
  readonly output: Readonly<ScrewPuzzleRunOutput>;
  readonly outputValidationContext: CanonicalScrewPuzzleRunOutputValidationContext;
}

export type ScrewPuzzleBaseRunCompletion = Readonly<ScrewPuzzleBaseRunCompletionFields> & {
  readonly [CANONICAL_BASE_RUN_COMPLETION_BRAND]: 'ScrewPuzzleBaseRunCompletion';
};

export interface BaseRunCompletionContractError {
  readonly code: 'invalid-base-run-completion';
  readonly invariant: 'completion-shape' | 'validation-context' | 'output';
  readonly message: string;
  readonly cause?: unknown;
}

/** Game-local Base boundary; it extends the pinned error union without mutation. */
export interface ScrewPuzzleBaseLayer {
  run(
    input: Readonly<ScrewPuzzleRunInput>,
  ): Promise<Result<ScrewPuzzleBaseRunCompletion, BaseRunError>>;
}

export interface RunOutputContractError {
  readonly code: 'invalid-run-output';
  readonly invariant: string;
  readonly message: string;
  readonly cause?: unknown;
}

/**
 * Builds the only accepted validation context from one canonical catalog
 * summary plus exact output-relevant facts copied from the frozen Base snapshot.
 */
export function createScrewPuzzleRunOutputValidationContext(
  catalogSummary: CanonicalLevelCatalogSummary,
  value: unknown,
): Result<CanonicalScrewPuzzleRunOutputValidationContext, RunOutputValidationContextContractError> {
  if (!isCanonicalLevelCatalogSummary(catalogSummary)) {
    return invalidValidationContext(
      'catalog-summary',
      'catalogSummary must be the canonical result of createLevelCatalogSummary().',
    );
  }
  const keys = ['levelIndex', 'phaseCount', 'paletteInventory'] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return invalidValidationContext(
      'context-shape',
      `Output validation expectation must contain exactly: ${keys.join(', ')}.`,
    );
  }

  const levelIndex = createLevelIndex(value.levelIndex);
  if (!levelIndex.ok) {
    return invalidValidationContext('level-index', levelIndex.error.message, levelIndex.error);
  }
  const availability = getLevelCatalogAvailability(catalogSummary, levelIndex.value);
  if (availability.kind !== 'available') {
    return invalidValidationContext(
      'level-availability',
      `No exact configured level exists at index ${levelIndex.value}.`,
    );
  }
  if (!isNonNegativeSafeInteger(value.phaseCount) || value.phaseCount === 0) {
    return invalidValidationContext('phase-count', 'phaseCount must be a positive safe integer.');
  }

  const paletteInventory = canonicalPaletteInventoryExpectation(value.paletteInventory);
  if (!paletteInventory.ok) return paletteInventory;

  const entry = availability.entry;
  const resolvedLevel = Object.freeze({
    levelIndex: entry.levelIndex,
    levelId: entry.levelId,
    levelRevision: entry.revision,
    catalogId: catalogSummary.catalogId,
    configVersion: catalogSummary.configVersion,
    catalogDigestAlgorithm: catalogSummary.catalogDigestAlgorithm,
    catalogDigest: catalogSummary.catalogDigest,
    levelDefinitionDigestAlgorithm: entry.levelDefinitionDigestAlgorithm,
    levelDefinitionDigest: entry.levelDefinitionDigest,
  });
  const context = Object.freeze({
    resolvedLevel,
    phaseCount: value.phaseCount,
    paletteInventory: paletteInventory.value,
  }) as CanonicalScrewPuzzleRunOutputValidationContext;
  canonicalOutputValidationContexts.add(context);
  return ok(context);
}

/** Strictly validates, detaches and recursively freezes a factual terminal. */
export function validateScrewPuzzleRunOutput(
  value: unknown,
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): Result<Readonly<ScrewPuzzleRunOutput>, RunOutputContractError> {
  if (!isCanonicalOutputValidationContext(context)) {
    return invalidOutput(
      'validation-context',
      'A canonical frozen-start output validation context is required.',
    );
  }
  const outputKeys = [
    'outcome', 'resolvedLevel', 'phaseCount', 'completedPhaseCount',
    'totalScrewCount', 'removedScrewCount', 'matchedScrewCount',
    'rackCommittedScrewCount', 'remainingScrewCount', 'byPalette',
    'outstandingReservationCount', 'activeTransferCount',
    'activeTripleRemovalCount',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, outputKeys)) {
    return invalidOutput(
      'output-shape',
      `RunOutput must contain exactly: ${outputKeys.join(', ')}.`,
    );
  }

  const outcome = canonicalOutcome(value.outcome);
  if (!outcome.ok) return outcome;
  const resolvedLevel = canonicalResolvedLevel(value.resolvedLevel, context.resolvedLevel);
  if (!resolvedLevel.ok) return resolvedLevel;

  const counterValues = {
    phaseCount: value.phaseCount,
    completedPhaseCount: value.completedPhaseCount,
    totalScrewCount: value.totalScrewCount,
    removedScrewCount: value.removedScrewCount,
    matchedScrewCount: value.matchedScrewCount,
    rackCommittedScrewCount: value.rackCommittedScrewCount,
    remainingScrewCount: value.remainingScrewCount,
    outstandingReservationCount: value.outstandingReservationCount,
    activeTransferCount: value.activeTransferCount,
    activeTripleRemovalCount: value.activeTripleRemovalCount,
  } as const;
  for (const [name, counter] of Object.entries(counterValues)) {
    if (!isNonNegativeSafeInteger(counter)) {
      return invalidOutput('counter-domain', `${name} must be a non-negative safe integer.`);
    }
  }

  const phaseCount = value.phaseCount as number;
  const completedPhaseCount = value.completedPhaseCount as number;
  const totalScrewCount = value.totalScrewCount as number;
  const removedScrewCount = value.removedScrewCount as number;
  const matchedScrewCount = value.matchedScrewCount as number;
  const rackCommittedScrewCount = value.rackCommittedScrewCount as number;
  const remainingScrewCount = value.remainingScrewCount as number;
  const outstandingReservationCount = value.outstandingReservationCount as number;
  const activeTransferCount = value.activeTransferCount as number;
  const activeTripleRemovalCount = value.activeTripleRemovalCount as number;

  if (phaseCount === 0) {
    return invalidOutput('phase-count', 'phaseCount must be positive.');
  }
  if (phaseCount !== context.phaseCount) {
    return invalidOutput(
      'phase-expectation',
      'phaseCount must equal the configured count in the frozen start snapshot.',
    );
  }
  if (completedPhaseCount > phaseCount) {
    return invalidOutput(
      'completed-phase-range',
      'completedPhaseCount must be between zero and phaseCount.',
    );
  }
  if (totalScrewCount === 0) {
    return invalidOutput('total-count', 'totalScrewCount must be positive.');
  }

  const paletteRows = canonicalPaletteAccounting(value.byPalette, context.paletteInventory);
  if (!paletteRows.ok) return paletteRows;

  if (totalScrewCount
    !== matchedScrewCount + rackCommittedScrewCount + remainingScrewCount) {
    return invalidOutput(
      'total-conservation',
      'totalScrewCount must equal matched + rack-committed + remaining screws.',
    );
  }
  if (removedScrewCount !== matchedScrewCount + rackCommittedScrewCount) {
    return invalidOutput(
      'removed-conservation',
      'removedScrewCount must equal matched + rack-committed screws.',
    );
  }

  const paletteSums = sumPaletteAccounting(paletteRows.value);
  if (!paletteSums.ok) return paletteSums;
  if (paletteSums.value.totalScrewCount !== totalScrewCount
    || paletteSums.value.matchedScrewCount !== matchedScrewCount
    || paletteSums.value.rackCommittedScrewCount !== rackCommittedScrewCount
    || paletteSums.value.remainingScrewCount !== remainingScrewCount) {
    return invalidOutput(
      'palette-global-sums',
      'The byPalette sums must equal every corresponding global screw counter.',
    );
  }

  if (outstandingReservationCount !== 0
    || activeTransferCount !== 0
    || activeTripleRemovalCount !== 0) {
    return invalidOutput(
      'terminal-settled',
      'A terminal output requires zero reservations, transfers and triple removals.',
    );
  }

  if (outcome.value.kind === 'passed') {
    if (completedPhaseCount !== phaseCount
      || matchedScrewCount !== totalScrewCount
      || removedScrewCount !== totalScrewCount
      || rackCommittedScrewCount !== 0
      || remainingScrewCount !== 0) {
      return invalidOutput(
        'passed-terminal',
        'A pass requires every phase complete, every screw matched/removed, and an empty rack/board.',
      );
    }
  } else {
    if (completedPhaseCount >= phaseCount) {
      return invalidOutput(
        'failed-phase',
        'A rack-full failure requires completedPhaseCount strictly below phaseCount.',
      );
    }
    if (rackCommittedScrewCount !== 5) {
      return invalidOutput(
        'failed-rack',
        'A rack-full failure requires exactly five committed rack screws.',
      );
    }
    if (remainingScrewCount === 0) {
      return invalidOutput(
        'failed-remaining',
        'A rack-full failure requires at least one screw remaining on the board.',
      );
    }
    if (paletteRows.value.some((row) => row.rackCommittedScrewCount >= 3)) {
      return invalidOutput(
        'failed-rack-palette',
        'Every palette must have fewer than three committed rack screws at failure.',
      );
    }
  }

  return ok(Object.freeze({
    outcome: outcome.value,
    resolvedLevel: resolvedLevel.value,
    phaseCount,
    completedPhaseCount,
    totalScrewCount,
    removedScrewCount,
    matchedScrewCount,
    rackCommittedScrewCount,
    remainingScrewCount,
    byPalette: paletteRows.value,
    outstandingReservationCount,
    activeTransferCount,
    activeTripleRemovalCount,
  }));
}

/**
 * Revalidates and detaches Base terminal facts, then freezes the exact two-key
 * success wrapper that may cross from Base into Gearbox.
 */
export function createScrewPuzzleBaseRunCompletion(
  value: unknown,
): Result<ScrewPuzzleBaseRunCompletion, BaseRunCompletionContractError> {
  const completionKeys = ['output', 'outputValidationContext'] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, completionKeys)) {
    return invalidBaseRunCompletion(
      'completion-shape',
      `Base run completion must contain exactly: ${completionKeys.join(', ')}.`,
    );
  }

  if (!isCanonicalOutputValidationContext(value.outputValidationContext)) {
    return invalidBaseRunCompletion(
      'validation-context',
      'outputValidationContext must be the canonical frozen-start context.',
    );
  }
  const output = validateScrewPuzzleRunOutput(value.output, value.outputValidationContext);
  if (!output.ok) {
    return invalidBaseRunCompletion('output', output.error.message, output.error);
  }

  return ok(Object.freeze({
    output: output.value,
    outputValidationContext: value.outputValidationContext,
  }) as ScrewPuzzleBaseRunCompletion);
}

export type ScrewPuzzleCompletedRun = Omit<
  CompletedRun<ScrewPuzzleRunInput, ScrewPuzzleRunOutput>,
  'runId'
> & { readonly runId: RunId };

export interface RunEnvelopeContractError {
  readonly code: 'invalid-run-envelope';
  readonly field:
    | 'envelope'
    | 'runId'
    | 'input'
    | 'output'
    | 'input-output'
    | 'startedAtMs'
    | 'endedAtMs';
  readonly message: string;
  readonly cause?: unknown;
}

/** Canonical five-key envelope revalidated against the same frozen-start context. */
export function createScrewPuzzleCompletedRun(
  value: unknown,
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): Result<Readonly<ScrewPuzzleCompletedRun>, RunEnvelopeContractError> {
  const envelopeKeys = ['runId', 'input', 'output', 'startedAtMs', 'endedAtMs'] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, envelopeKeys)) {
    return invalidEnvelope(
      'envelope',
      `CompletedRun must contain exactly: ${envelopeKeys.join(', ')}.`,
    );
  }

  const runId = createRunId(value.runId);
  if (!runId.ok) return invalidEnvelope('runId', runId.error.message, runId.error);

  const input = createScrewPuzzleRunInput(value.input);
  if (!input.ok) return invalidEnvelope('input', input.error.message, input.error);

  const output = validateScrewPuzzleRunOutput(value.output, context);
  if (!output.ok) return invalidEnvelope('output', output.error.message, output.error);
  if (output.value.resolvedLevel.levelIndex !== input.value.levelIndex) {
    return invalidEnvelope(
      'input-output',
      'output.resolvedLevel.levelIndex must equal input.levelIndex.',
    );
  }

  if (!isNonNegativeFiniteNumber(value.startedAtMs)) {
    return invalidEnvelope('startedAtMs', 'startedAtMs must be a non-negative finite number.');
  }
  if (!isNonNegativeFiniteNumber(value.endedAtMs)) {
    return invalidEnvelope('endedAtMs', 'endedAtMs must be a non-negative finite number.');
  }
  if (value.endedAtMs < value.startedAtMs) {
    return invalidEnvelope('endedAtMs', 'endedAtMs cannot precede startedAtMs.');
  }

  return ok(Object.freeze({
    runId: runId.value,
    input: input.value,
    output: output.value,
    startedAtMs: value.startedAtMs,
    endedAtMs: value.endedAtMs,
  }));
}

function canonicalOutcome(
  value: unknown,
): Result<Readonly<ScrewPuzzleRunOutcome>, RunOutputContractError> {
  if (!isRecord(value) || !hasExactOwnKeys(value, ['kind', 'reason'])) {
    return invalidOutput('outcome-shape', 'outcome must contain exactly kind and reason.');
  }
  if (value.kind === 'passed' && value.reason === 'all-phases-cleared') {
    return ok(Object.freeze({ kind: 'passed', reason: 'all-phases-cleared' }));
  }
  if (value.kind === 'failed' && value.reason === 'rack-full') {
    return ok(Object.freeze({ kind: 'failed', reason: 'rack-full' }));
  }
  return invalidOutput(
    'outcome-kind',
    'outcome must be passed/all-phases-cleared or failed/rack-full.',
  );
}

function canonicalResolvedLevel(
  value: unknown,
  expected: Readonly<ResolvedLevelRunIdentity>,
): Result<Readonly<ResolvedLevelRunIdentity>, RunOutputContractError> {
  const keys = [
    'levelIndex', 'levelId', 'levelRevision', 'catalogId', 'configVersion',
    'catalogDigestAlgorithm', 'catalogDigest', 'levelDefinitionDigestAlgorithm',
    'levelDefinitionDigest',
  ] as const;
  if (!isRecord(value) || !hasExactOwnKeys(value, keys)) {
    return invalidOutput(
      'resolved-level-shape',
      `resolvedLevel must contain exactly: ${keys.join(', ')}.`,
    );
  }
  if (!isLevelIndex(value.levelIndex)
    || value.levelIndex >= CONFIGURED_LEVEL_IDS.length
    || value.levelId !== CONFIGURED_LEVEL_IDS[value.levelIndex]
    || value.levelRevision !== LEVEL_DEFINITION_REVISION
    || value.catalogId !== LEVEL_CATALOG_ID
    || value.configVersion !== LEVEL_CATALOG_CONFIG_VERSION
    || value.catalogDigestAlgorithm !== LEVEL_CATALOG_DIGEST_ALGORITHM
    || value.levelDefinitionDigestAlgorithm !== LEVEL_DEFINITION_DIGEST_ALGORITHM) {
    return invalidOutput(
      'resolved-level-identity',
      'resolvedLevel must identify one exact approved catalog entry and digest algorithm.',
    );
  }
  if (!isLowercaseSha256(value.catalogDigest)
    || !isLowercaseSha256(value.levelDefinitionDigest)) {
    return invalidOutput(
      'resolved-level-digest',
      'resolvedLevel digests must be 64-character lowercase SHA-256 strings.',
    );
  }

  const resolvedLevel = Object.freeze({
    levelIndex: value.levelIndex,
    levelId: value.levelId as ConfiguredLevelId,
    levelRevision: LEVEL_DEFINITION_REVISION,
    catalogId: LEVEL_CATALOG_ID,
    configVersion: LEVEL_CATALOG_CONFIG_VERSION,
    catalogDigestAlgorithm: LEVEL_CATALOG_DIGEST_ALGORITHM,
    catalogDigest: value.catalogDigest as LevelCatalogDigest,
    levelDefinitionDigestAlgorithm: LEVEL_DEFINITION_DIGEST_ALGORITHM,
    levelDefinitionDigest: value.levelDefinitionDigest as LevelDefinitionDigest,
  });
  if (!sameResolvedLevelIdentity(resolvedLevel, expected)) {
    return invalidOutput(
      'resolved-level-expectation',
      'resolvedLevel must exactly match the catalog-bound frozen start snapshot.',
    );
  }
  return ok(resolvedLevel);
}

function canonicalPaletteInventoryExpectation(
  value: unknown,
): Result<
  readonly Readonly<PaletteScrewInventoryExpectation>[],
  RunOutputValidationContextContractError
> {
  if (!Array.isArray(value) || !hasExactArrayElements(value) || value.length === 0) {
    return invalidValidationContext(
      'palette-inventory-shape',
      'paletteInventory must be a non-empty dense array without hidden or symbol properties.',
    );
  }

  const rows: Readonly<PaletteScrewInventoryExpectation>[] = [];
  const seen = new Set<string>();
  let totalScrewCount = 0;
  for (let index = 0; index < value.length; index += 1) {
    const row = value[index];
    if (!isRecord(row) || !hasExactOwnKeys(row, ['paletteId', 'totalScrewCount'])) {
      return invalidValidationContext(
        'palette-inventory-row-shape',
        `paletteInventory[${index}] must contain exactly paletteId and totalScrewCount.`,
      );
    }
    const paletteId = createPaletteId(row.paletteId);
    if (!paletteId.ok) {
      return invalidValidationContext('palette-inventory-id', paletteId.error.message, paletteId.error);
    }
    if (seen.has(paletteId.value)) {
      return invalidValidationContext(
        'palette-inventory-duplicate',
        `Duplicate configured paletteId: ${paletteId.value}.`,
      );
    }
    seen.add(paletteId.value);
    if (!isNonNegativeSafeInteger(row.totalScrewCount)
      || row.totalScrewCount % 3 !== 0) {
      return invalidValidationContext(
        'palette-inventory-total',
        `paletteInventory[${index}].totalScrewCount must be non-negative, safe and divisible by three.`,
      );
    }
    totalScrewCount += row.totalScrewCount;
    if (!Number.isSafeInteger(totalScrewCount)) {
      return invalidValidationContext(
        'palette-inventory-overflow',
        'The configured palette inventory total must remain a safe integer.',
      );
    }
    rows.push(Object.freeze({
      paletteId: paletteId.value,
      totalScrewCount: row.totalScrewCount,
    }));
  }
  if (totalScrewCount === 0) {
    return invalidValidationContext(
      'palette-inventory-empty',
      'The frozen start snapshot must contain at least one screw.',
    );
  }
  return ok(Object.freeze(rows));
}

function canonicalPaletteAccounting(
  value: unknown,
  expectedInventory: readonly Readonly<PaletteScrewInventoryExpectation>[],
): Result<readonly Readonly<PaletteScrewAccounting>[], RunOutputContractError> {
  if (!Array.isArray(value)
    || !hasExactArrayElements(value)
    || value.length !== expectedInventory.length) {
    return invalidOutput(
      'palette-shape',
      'byPalette must exactly match the configured dense palette inventory length.',
    );
  }
  const seen = new Set<string>();
  const rows: Readonly<PaletteScrewAccounting>[] = [];
  const rowKeys = [
    'paletteId', 'totalScrewCount', 'matchedScrewCount',
    'rackCommittedScrewCount', 'remainingScrewCount',
  ] as const;

  for (let index = 0; index < value.length; index += 1) {
    const row = value[index];
    if (!isRecord(row) || !hasExactOwnKeys(row, rowKeys)) {
      return invalidOutput(
        'palette-row-shape',
        `byPalette[${index}] must contain exactly: ${rowKeys.join(', ')}.`,
      );
    }
    const paletteId = createPaletteId(row.paletteId);
    if (!paletteId.ok) {
      return invalidOutput('palette-id', paletteId.error.message, paletteId.error);
    }
    if (seen.has(paletteId.value)) {
      return invalidOutput('palette-duplicate', `Duplicate paletteId: ${paletteId.value}.`);
    }
    seen.add(paletteId.value);
    const expected = expectedInventory[index];
    if (paletteId.value !== expected.paletteId) {
      return invalidOutput(
        'palette-expectation-identity',
        `byPalette[${index}].paletteId must match the frozen snapshot order.`,
      );
    }

    const counters = [
      ['totalScrewCount', row.totalScrewCount],
      ['matchedScrewCount', row.matchedScrewCount],
      ['rackCommittedScrewCount', row.rackCommittedScrewCount],
      ['remainingScrewCount', row.remainingScrewCount],
    ] as const;
    for (const [name, counter] of counters) {
      if (!isNonNegativeSafeInteger(counter)) {
        return invalidOutput(
          'palette-counter-domain',
          `byPalette[${index}].${name} must be a non-negative safe integer.`,
        );
      }
    }

    const totalScrewCount = row.totalScrewCount as number;
    const matchedScrewCount = row.matchedScrewCount as number;
    const rackCommittedScrewCount = row.rackCommittedScrewCount as number;
    const remainingScrewCount = row.remainingScrewCount as number;
    if (totalScrewCount !== expected.totalScrewCount) {
      return invalidOutput(
        'palette-expectation-total',
        `byPalette[${index}].totalScrewCount must match the frozen snapshot inventory.`,
      );
    }
    if (totalScrewCount
      !== matchedScrewCount + rackCommittedScrewCount + remainingScrewCount) {
      return invalidOutput(
        'palette-conservation',
        `byPalette[${index}] total must equal matched + rack-committed + remaining.`,
      );
    }
    if (totalScrewCount % 3 !== 0 || matchedScrewCount % 3 !== 0) {
      return invalidOutput(
        'palette-triples',
        `byPalette[${index}] total and matched counts must be divisible by three.`,
      );
    }

    rows.push(Object.freeze({
      paletteId: paletteId.value,
      totalScrewCount,
      matchedScrewCount,
      rackCommittedScrewCount,
      remainingScrewCount,
    }));
  }

  return ok(Object.freeze(rows));
}

function sumPaletteAccounting(
  rows: readonly Readonly<PaletteScrewAccounting>[],
): Result<Readonly<Omit<PaletteScrewAccounting, 'paletteId'>>, RunOutputContractError> {
  const sums = {
    totalScrewCount: 0,
    matchedScrewCount: 0,
    rackCommittedScrewCount: 0,
    remainingScrewCount: 0,
  };
  for (const row of rows) {
    sums.totalScrewCount += row.totalScrewCount;
    sums.matchedScrewCount += row.matchedScrewCount;
    sums.rackCommittedScrewCount += row.rackCommittedScrewCount;
    sums.remainingScrewCount += row.remainingScrewCount;
    if (!Object.values(sums).every(Number.isSafeInteger)) {
      return invalidOutput(
        'palette-sum-overflow',
        'The sum of byPalette counters must remain a safe integer.',
      );
    }
  }
  return ok(Object.freeze(sums));
}

function sameResolvedLevelIdentity(
  actual: Readonly<ResolvedLevelRunIdentity>,
  expected: Readonly<ResolvedLevelRunIdentity>,
): boolean {
  return actual.levelIndex === expected.levelIndex
    && actual.levelId === expected.levelId
    && actual.levelRevision === expected.levelRevision
    && actual.catalogId === expected.catalogId
    && actual.configVersion === expected.configVersion
    && actual.catalogDigestAlgorithm === expected.catalogDigestAlgorithm
    && actual.catalogDigest === expected.catalogDigest
    && actual.levelDefinitionDigestAlgorithm === expected.levelDefinitionDigestAlgorithm
    && actual.levelDefinitionDigest === expected.levelDefinitionDigest;
}

function isCanonicalOutputValidationContext(
  value: unknown,
): value is CanonicalScrewPuzzleRunOutputValidationContext {
  return typeof value === 'object'
    && value !== null
    && canonicalOutputValidationContexts.has(value);
}

function invalidValidationContext(
  invariant: string,
  message: string,
  cause?: unknown,
): Result<never, RunOutputValidationContextContractError> {
  return err(Object.freeze({
    code: 'invalid-run-output-validation-context',
    invariant,
    message,
    cause,
  }));
}

function invalidInput(
  message: string,
  cause?: unknown,
): Result<never, BaseRunError> {
  return err(Object.freeze({ code: 'invalid-input', message, cause }));
}

function invalidOutput(
  invariant: string,
  message: string,
  cause?: unknown,
): Result<never, RunOutputContractError> {
  return err(Object.freeze({ code: 'invalid-run-output', invariant, message, cause }));
}

function invalidBaseRunCompletion(
  invariant: BaseRunCompletionContractError['invariant'],
  message: string,
  cause?: unknown,
): Result<never, BaseRunCompletionContractError> {
  return err(Object.freeze({
    code: 'invalid-base-run-completion',
    invariant,
    message,
    cause,
  }));
}

function invalidEnvelope(
  field: RunEnvelopeContractError['field'],
  message: string,
  cause?: unknown,
): Result<never, RunEnvelopeContractError> {
  return err(Object.freeze({ code: 'invalid-run-envelope', field, message, cause }));
}

function isLowercaseSha256(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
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

function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
