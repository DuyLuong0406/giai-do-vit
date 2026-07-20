import type {
  BaseRunError,
  CompletedRun,
} from '../../game-kit/src/core/Gearbox.ts';
import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';

declare const LEVEL_INDEX_BRAND: unique symbol;
declare const RUN_SEED_BRAND: unique symbol;
declare const RUN_ID_BRAND: unique symbol;

/** A validated, zero-based level identity. */
export type LevelIndex = number & { readonly [LEVEL_INDEX_BRAND]: 'LevelIndex' };

/** A validated unsigned 32-bit seed. */
export type RunSeed = number & { readonly [RUN_SEED_BRAND]: 'RunSeed' };

/** A non-blank identity created once by Preparation for one Base run. */
export type RunId = string & { readonly [RUN_ID_BRAND]: 'RunId' };

export type { BaseRunError } from '../../game-kit/src/core/Gearbox.ts';

export interface ScalarContractError {
  readonly code: 'invalid-level-index' | 'invalid-run-seed' | 'invalid-run-id';
  readonly message: string;
  readonly value: unknown;
}

export function isLevelIndex(value: unknown): value is LevelIndex {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

export function isRunSeed(value: unknown): value is RunSeed {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 0xffff_ffff;
}

export function createLevelIndex(value: unknown): Result<LevelIndex, ScalarContractError> {
  return isLevelIndex(value)
    ? ok(value)
    : err({
      code: 'invalid-level-index',
      message: 'levelIndex must be a non-negative safe integer.',
      value,
    });
}

export function createRunSeed(value: unknown): Result<RunSeed, ScalarContractError> {
  return isRunSeed(value)
    ? ok(value)
    : err({
      code: 'invalid-run-seed',
      message: 'randomSeed must be an unsigned 32-bit integer.',
      value,
    });
}

export function createRunId(value: unknown): Result<RunId, ScalarContractError> {
  return typeof value === 'string' && value.trim().length > 0
    ? ok(value as RunId)
    : err({
      code: 'invalid-run-id',
      message: 'runId must be a non-blank string.',
      value,
    });
}

/**
 * The complete immutable Base input. Its runtime factory rejects every extra
 * own key so layout, display and retention facts cannot leak across the boundary.
 */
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

/**
 * Project-owned deterministic random stream. `nextFloat()` returns [0, 1),
 * matching the range needed by the reference Fisher-Yates shuffle.
 */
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

/** Production adapters provide seeds; Base must never read clock or Math.random. */
export interface RunSeedSource {
  nextSeed(): Promise<Result<RunSeed, RunSeedSourceError>>;
}

export const RUN_SEED_SOURCE = createCapabilityToken<RunSeedSource>(
  'giai-do-vit.run-seed-source',
);

export const AUTHORED_LAYOUT_IDS = [
  'Customs1',
  'Customs2',
  'Customs3',
  'Customs4',
  'Customs5',
  'Customs6',
  'Customs7',
  'Customs8',
] as const;

export type AuthoredLayoutId = (typeof AUTHORED_LAYOUT_IDS)[number];

export const SCREW_COLORS = ['yellow', 'green', 'pink', 'orange', 'brown'] as const;
export type ScrewColor = (typeof SCREW_COLORS)[number];

export interface RemainingByColor {
  readonly yellow: number;
  readonly green: number;
  readonly pink: number;
  readonly orange: number;
  readonly brown: number;
}

export type ScrewPuzzleRunOutcome =
  | { readonly kind: 'passed'; readonly reason: 'all-screws-cleared' }
  | { readonly kind: 'failed'; readonly reason: 'temporary-tray-full' };

/** Normal terminal gameplay facts only. Cancellation is a BaseRunError. */
export interface ScrewPuzzleRunOutput {
  readonly outcome: ScrewPuzzleRunOutcome;
  readonly resolvedLayoutId: AuthoredLayoutId;
  readonly totalScrewCount: number;
  readonly removedScrewCount: number;
  readonly completedTargetBoxCount: number;
  readonly remainingByColor: RemainingByColor;
  readonly temporaryTrayCommittedCount: number;
  readonly outstandingReservationCount: number;
  readonly activeTransferCount: number;
}

export interface RunOutputContractError {
  readonly code: 'invalid-run-output';
  readonly invariant: string;
  readonly message: string;
  readonly cause?: unknown;
}

/**
 * Validates and canonicalizes a terminal output. This is intentionally strict:
 * callers cannot append reward, progression, save or navigation decisions.
 */
export function validateScrewPuzzleRunOutput(
  value: unknown,
): Result<Readonly<ScrewPuzzleRunOutput>, RunOutputContractError> {
  const outputKeys = [
    'outcome',
    'resolvedLayoutId',
    'totalScrewCount',
    'removedScrewCount',
    'completedTargetBoxCount',
    'remainingByColor',
    'temporaryTrayCommittedCount',
    'outstandingReservationCount',
    'activeTransferCount',
  ] as const;

  if (!isRecord(value) || !hasExactOwnKeys(value, outputKeys)) {
    return invalidOutput(
      'output-shape',
      `RunOutput must contain exactly: ${outputKeys.join(', ')}.`,
    );
  }

  if (!isRecord(value.outcome) || !hasExactOwnKeys(value.outcome, ['kind', 'reason'])) {
    return invalidOutput('outcome-shape', 'outcome must contain exactly kind and reason.');
  }

  let outcome: ScrewPuzzleRunOutcome;
  if (value.outcome.kind === 'passed' && value.outcome.reason === 'all-screws-cleared') {
    outcome = Object.freeze({ kind: 'passed', reason: 'all-screws-cleared' });
  } else if (value.outcome.kind === 'failed' && value.outcome.reason === 'temporary-tray-full') {
    outcome = Object.freeze({ kind: 'failed', reason: 'temporary-tray-full' });
  } else {
    return invalidOutput(
      'outcome-kind',
      'outcome must be passed/all-screws-cleared or failed/temporary-tray-full.',
    );
  }

  if (!AUTHORED_LAYOUT_IDS.includes(value.resolvedLayoutId as AuthoredLayoutId)) {
    return invalidOutput('layout-id', 'resolvedLayoutId must identify Customs1 through Customs8.');
  }

  const counters = [
    ['totalScrewCount', value.totalScrewCount],
    ['removedScrewCount', value.removedScrewCount],
    ['completedTargetBoxCount', value.completedTargetBoxCount],
    ['temporaryTrayCommittedCount', value.temporaryTrayCommittedCount],
    ['outstandingReservationCount', value.outstandingReservationCount],
    ['activeTransferCount', value.activeTransferCount],
  ] as const;
  for (const [name, counter] of counters) {
    if (!isNonNegativeSafeInteger(counter)) {
      return invalidOutput('counter-domain', `${name} must be a non-negative safe integer.`);
    }
  }

  const totalScrewCount = value.totalScrewCount as number;
  const removedScrewCount = value.removedScrewCount as number;
  const completedTargetBoxCount = value.completedTargetBoxCount as number;
  const temporaryTrayCommittedCount = value.temporaryTrayCommittedCount as number;
  const outstandingReservationCount = value.outstandingReservationCount as number;
  const activeTransferCount = value.activeTransferCount as number;

  if (totalScrewCount === 0 || totalScrewCount % 3 !== 0) {
    return invalidOutput('triple-balance', 'totalScrewCount must be positive and divisible by three.');
  }
  if (removedScrewCount > totalScrewCount) {
    return invalidOutput('removed-range', 'removedScrewCount cannot exceed totalScrewCount.');
  }
  if (temporaryTrayCommittedCount > 5) {
    return invalidOutput('tray-capacity', 'temporaryTrayCommittedCount cannot exceed five.');
  }
  if (outstandingReservationCount !== 0 || activeTransferCount !== 0) {
    return invalidOutput(
      'terminal-settled',
      'A terminal output requires zero outstanding reservations and active transfers.',
    );
  }

  if (!isRecord(value.remainingByColor)
    || !hasExactOwnKeys(value.remainingByColor, SCREW_COLORS)) {
    return invalidOutput(
      'remaining-shape',
      `remainingByColor must contain exactly: ${SCREW_COLORS.join(', ')}.`,
    );
  }

  const remainingValues: Record<ScrewColor, number> = {
    yellow: value.remainingByColor.yellow as number,
    green: value.remainingByColor.green as number,
    pink: value.remainingByColor.pink as number,
    orange: value.remainingByColor.orange as number,
    brown: value.remainingByColor.brown as number,
  };
  for (const color of SCREW_COLORS) {
    if (!isNonNegativeSafeInteger(remainingValues[color])) {
      return invalidOutput(
        'remaining-domain',
        `remainingByColor.${color} must be a non-negative safe integer.`,
      );
    }
    if (remainingValues[color] % 3 !== 0) {
      return invalidOutput(
        'remaining-color-triples',
        `remainingByColor.${color} must preserve the reference groups of three.`,
      );
    }
  }

  const remainingTotal = SCREW_COLORS.reduce(
    (sum, color) => sum + remainingValues[color],
    0,
  );
  if (remainingTotal > totalScrewCount || (totalScrewCount - remainingTotal) % 3 !== 0) {
    return invalidOutput(
      'remaining-triples',
      'Completed screws derived from remainingByColor must form complete triples.',
    );
  }
  if (completedTargetBoxCount !== (totalScrewCount - remainingTotal) / 3) {
    return invalidOutput(
      'completed-box-count',
      'completedTargetBoxCount must equal (totalScrewCount - remaining total) / 3.',
    );
  }
  if (removedScrewCount
    < completedTargetBoxCount * 3 + temporaryTrayCommittedCount) {
    return invalidOutput(
      'removed-accounting',
      'removedScrewCount must include completed target-box screws and committed tray screws.',
    );
  }

  if (outcome.kind === 'passed') {
    if (remainingTotal !== 0
      || removedScrewCount !== totalScrewCount
      || temporaryTrayCommittedCount !== 0) {
      return invalidOutput(
        'passed-terminal',
        'A passed run requires all remaining counts zero, every screw removed and an empty tray.',
      );
    }
  } else {
    if (remainingTotal === 0
      || temporaryTrayCommittedCount !== 5
      || removedScrewCount < temporaryTrayCommittedCount) {
      return invalidOutput(
        'failed-terminal',
        'A failed run requires five committed tray screws and at least one remaining screw.',
      );
    }
  }

  const remainingByColor: RemainingByColor = Object.freeze({ ...remainingValues });
  return ok(Object.freeze({
    outcome,
    resolvedLayoutId: value.resolvedLayoutId as AuthoredLayoutId,
    totalScrewCount,
    removedScrewCount,
    completedTargetBoxCount,
    remainingByColor,
    temporaryTrayCommittedCount,
    outstandingReservationCount,
    activeTransferCount,
  }));
}

export type ScrewPuzzleCompletedRun = Omit<
  CompletedRun<ScrewPuzzleRunInput, ScrewPuzzleRunOutput>,
  'runId'
> & { readonly runId: RunId };

export interface RunEnvelopeContractError {
  readonly code: 'invalid-run-envelope';
  readonly field: 'envelope' | 'runId' | 'input' | 'output' | 'startedAtMs' | 'endedAtMs';
  readonly message: string;
  readonly cause?: unknown;
}

/** Canonical Gearbox envelope with no retention, reward or navigation fields. */
export function createScrewPuzzleCompletedRun(
  value: unknown,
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

  const output = validateScrewPuzzleRunOutput(value.output);
  if (!output.ok) return invalidEnvelope('output', output.error.message, output.error);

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

function invalidInput(message: string, cause?: unknown): Result<never, BaseRunError> {
  return err({ code: 'invalid-input', message, cause });
}

function invalidOutput(
  invariant: string,
  message: string,
  cause?: unknown,
): Result<never, RunOutputContractError> {
  return err({ code: 'invalid-run-output', invariant, message, cause });
}

function invalidEnvelope(
  field: RunEnvelopeContractError['field'],
  message: string,
  cause?: unknown,
): Result<never, RunEnvelopeContractError> {
  return err({ code: 'invalid-run-envelope', field, message, cause });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactOwnKeys(
  value: object,
  expected: readonly string[],
): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) => typeof key === 'string' && expected.includes(key));
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
