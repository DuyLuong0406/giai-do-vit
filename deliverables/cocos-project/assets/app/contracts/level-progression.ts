import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';
import { createRunId, type RunId } from './base-run.ts';
import {
  createLevelIndex,
  isCanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
  type LevelCatalogEntrySummary,
  type LevelIndex,
} from './level-catalog.ts';

declare const CONFIGURED_LEVEL_INDEX_BRAND: unique symbol;

/** Scalar identity proven available through the injected catalog capability. */
export type ConfiguredLevelIndex = LevelIndex & {
  readonly [CONFIGURED_LEVEL_INDEX_BRAND]: 'ConfiguredLevelIndex';
};

/** Per-level session fact. `completed` is explicitly replayable. */
export type LevelProgressionLevelState =
  | Readonly<{
    readonly kind: 'locked';
    readonly levelIndex: ConfiguredLevelIndex;
  }>
  | Readonly<{
    readonly kind: 'playable';
    readonly levelIndex: ConfiguredLevelIndex;
  }>
  | Readonly<{
    readonly kind: 'completed';
    readonly levelIndex: ConfiguredLevelIndex;
  }>;

/** Factual effect of recording one accepted passed-level command. */
export type RecordPassedLevelReceipt =
  | Readonly<{
    readonly effect: 'advanced';
    readonly runId: RunId;
    readonly levelIndex: ConfiguredLevelIndex;
  }>
  | Readonly<{
    readonly effect: 'catalog-completed';
    readonly runId: RunId;
    readonly levelIndex: ConfiguredLevelIndex;
  }>
  | Readonly<{
    readonly effect: 'replay';
    readonly runId: RunId;
    readonly levelIndex: ConfiguredLevelIndex;
  }>;

export interface InvalidLevelProgressionQueryError {
  readonly code: 'invalid-level-progression-query';
  readonly field: 'levelIndex';
  readonly message: string;
  readonly cause: unknown;
}

export interface InvalidRecordPassedLevelCommandError {
  readonly code: 'invalid-record-passed-level-command';
  readonly field: 'runId' | 'levelIndex';
  readonly message: string;
  readonly cause: unknown;
}

export interface LevelNotConfiguredError {
  readonly code: 'level-not-configured';
  readonly levelIndex: LevelIndex;
  readonly message: string;
}

export interface LevelLockedError {
  readonly code: 'level-locked';
  readonly levelIndex: ConfiguredLevelIndex;
  readonly message: string;
}

export interface LevelProgressionContractError {
  readonly code: 'level-progression-contract-error';
  readonly invariant:
    | 'catalog-summary'
    | 'catalog-availability'
    | 'level-state'
    | 'record-passed-level-receipt';
  readonly message: string;
  readonly cause?: unknown;
}

export type LevelProgressionQueryError =
  | InvalidLevelProgressionQueryError
  | LevelNotConfiguredError
  | LevelProgressionContractError;

export type LevelProgressionCommandError =
  | InvalidRecordPassedLevelCommandError
  | LevelNotConfiguredError
  | LevelLockedError
  | LevelProgressionContractError;

/** Neutral boundary only; the concrete feature privately owns session state. */
export interface LevelProgressionCapability {
  getLevelState(
    levelIndex: LevelIndex,
  ): Result<Readonly<LevelProgressionLevelState>, LevelProgressionQueryError>;

  recordPassedLevel(
    runId: RunId,
    levelIndex: LevelIndex,
  ): Promise<Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError>>;
}

export const LEVEL_PROGRESSION = createCapabilityToken<LevelProgressionCapability>(
  'giai-do-vit.level-progression',
);

/** Runtime validation for the positional `getLevelState` argument. */
export function validateGetLevelStateInput(
  value: unknown,
  catalog: LevelCatalogCapability,
): Result<ConfiguredLevelIndex, LevelProgressionQueryError> {
  const levelIndex = createLevelIndex(value);
  if (!levelIndex.ok) {
    return err(Object.freeze({
      code: 'invalid-level-progression-query',
      field: 'levelIndex',
      message: levelIndex.error.message,
      cause: levelIndex.error,
    }));
  }
  return resolveConfiguredLevelIndex(levelIndex.value, catalog);
}

/** Runtime validation for the two positional `recordPassedLevel` arguments. */
export function validateRecordPassedLevelInput(
  runIdValue: unknown,
  levelIndexValue: unknown,
  catalog: LevelCatalogCapability,
): Result<
  Readonly<{ readonly runId: RunId; readonly levelIndex: ConfiguredLevelIndex }>,
  LevelProgressionCommandError
> {
  const runId = createRunId(runIdValue);
  if (!runId.ok) {
    return err(Object.freeze({
      code: 'invalid-record-passed-level-command',
      field: 'runId',
      message: runId.error.message,
      cause: runId.error,
    }));
  }
  const levelIndex = createLevelIndex(levelIndexValue);
  if (!levelIndex.ok) {
    return err(Object.freeze({
      code: 'invalid-record-passed-level-command',
      field: 'levelIndex',
      message: levelIndex.error.message,
      cause: levelIndex.error,
    }));
  }
  const configured = resolveConfiguredLevelIndex(levelIndex.value, catalog);
  if (!configured.ok) return configured;
  return ok(Object.freeze({
    runId: runId.value,
    levelIndex: configured.value,
  }));
}

/**
 * Validates, detaches and freezes one feature-owned state result. Exact keys
 * are checked with Reflect.ownKeys so hidden and symbol fields also fail.
 */
export function validateLevelProgressionLevelState(
  value: unknown,
  catalog: LevelCatalogCapability,
): Result<Readonly<LevelProgressionLevelState>, LevelProgressionQueryError> {
  if (!isRecord(value)
    || !hasExactOwnKeys(value, ['kind', 'levelIndex'])
    || !isLevelStateKind(value.kind)) {
    return err(contractError(
      'level-state',
      'Level state must contain exactly kind and levelIndex with kind locked, playable, or completed.',
    ));
  }
  const levelIndex = createLevelIndex(value.levelIndex);
  if (!levelIndex.ok) {
    return err(contractError(
      'level-state',
      levelIndex.error.message,
      levelIndex.error,
    ));
  }
  const configured = resolveConfiguredLevelIndex(levelIndex.value, catalog);
  if (!configured.ok) return configured;
  return ok(Object.freeze({
    kind: value.kind,
    levelIndex: configured.value,
  }));
}

/**
 * Validates, detaches and freezes one command receipt. It never exposes a next
 * index: `advanced` is valid only at 0..8 and `catalog-completed` only at 9.
 */
export function validateRecordPassedLevelReceipt(
  value: unknown,
  catalog: LevelCatalogCapability,
): Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError> {
  if (!isRecord(value)
    || !hasExactOwnKeys(value, ['effect', 'runId', 'levelIndex'])
    || !isRecordPassedLevelEffect(value.effect)) {
    return err(contractError(
      'record-passed-level-receipt',
      'Passed-level receipt must contain exactly effect, runId, and levelIndex with a supported effect.',
    ));
  }
  const runId = createRunId(value.runId);
  if (!runId.ok) {
    return err(contractError(
      'record-passed-level-receipt',
      runId.error.message,
      runId.error,
    ));
  }
  const levelIndex = createLevelIndex(value.levelIndex);
  if (!levelIndex.ok) {
    return err(contractError(
      'record-passed-level-receipt',
      levelIndex.error.message,
      levelIndex.error,
    ));
  }
  const configured = resolveConfiguredLevelIndex(levelIndex.value, catalog);
  if (!configured.ok) return configured;

  if ((value.effect === 'advanced' && configured.value > 8)
    || (value.effect === 'catalog-completed' && configured.value !== 9)) {
    return err(contractError(
      'record-passed-level-receipt',
      'advanced is valid only at indices 0..8 and catalog-completed only at index 9.',
    ));
  }
  return ok(Object.freeze({
    effect: value.effect,
    runId: runId.value,
    levelIndex: configured.value,
  }));
}

function resolveConfiguredLevelIndex(
  levelIndex: LevelIndex,
  catalog: LevelCatalogCapability,
): Result<
  ConfiguredLevelIndex,
  LevelNotConfiguredError | LevelProgressionContractError
> {
  let summary: unknown;
  let availability: unknown;
  try {
    summary = catalog.getSummary();
    availability = catalog.getAvailability(levelIndex);
  } catch (cause) {
    return err(contractError(
      'catalog-availability',
      'The injected catalog provider failed while resolving exact availability.',
      cause,
    ));
  }

  if (!isCanonicalLevelCatalogSummary(summary)) {
    return err(contractError(
      'catalog-summary',
      'The injected catalog provider did not return a canonical summary.',
    ));
  }

  const expectedEntry = summary.entries[levelIndex];
  if (expectedEntry === undefined) {
    if (isRecord(availability)
      && hasExactOwnKeys(availability, ['kind', 'levelIndex'])
      && availability.kind === 'not-configured'
      && availability.levelIndex === levelIndex) {
      return err(Object.freeze({
        code: 'level-not-configured',
        levelIndex,
        message: `No configured level exists at index ${levelIndex}.`,
      }));
    }
    return err(contractError(
      'catalog-availability',
      'The injected catalog availability fact conflicts with the finite canonical catalog.',
    ));
  }

  if (!isRecord(availability)
    || !hasExactOwnKeys(availability, ['kind', 'entry'])
    || availability.kind !== 'available'
    || !catalogEntryMatches(availability.entry, expectedEntry)) {
    return err(contractError(
      'catalog-availability',
      'The injected available fact must exactly match the requested canonical catalog entry.',
    ));
  }

  return ok(levelIndex as ConfiguredLevelIndex);
}

function catalogEntryMatches(
  value: unknown,
  expected: Readonly<LevelCatalogEntrySummary>,
): boolean {
  if (!isRecord(value)) return false;
  const expectedKeys = Reflect.ownKeys(expected);
  const expectedRecord = expected as unknown as Record<PropertyKey, unknown>;
  return hasExactOwnKeys(value, expectedKeys)
    && expectedKeys.every((key) => value[key] === expectedRecord[key]);
}

function contractError(
  invariant: LevelProgressionContractError['invariant'],
  message: string,
  cause?: unknown,
): Readonly<LevelProgressionContractError> {
  return Object.freeze({
    code: 'level-progression-contract-error',
    invariant,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
}

function isLevelStateKind(
  value: unknown,
): value is LevelProgressionLevelState['kind'] {
  return value === 'locked' || value === 'playable' || value === 'completed';
}

function isRecordPassedLevelEffect(
  value: unknown,
): value is RecordPassedLevelReceipt['effect'] {
  return value === 'advanced'
    || value === 'catalog-completed'
    || value === 'replay';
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
