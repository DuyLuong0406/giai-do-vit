import type { EventHub } from '../../../game-kit/src/core/EventHub.ts';
import {
  createSaveSlot,
  type SaveBinding,
  type SaveSlot,
} from '../../../game-kit/src/core/SaveCoordinator.ts';
import { FeatureState } from '../../../game-kit/src/core/FeatureState.ts';
import { err, ok, type Result } from '../../../game-kit/src/core/result.ts';
import { createEventToken, type EventToken } from '../../../game-kit/src/core/tokens.ts';
import type { RunId } from '../../contracts/base-run.ts';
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
} from '../../contracts/level-progression.ts';
import type { LevelCatalogCapability } from '../../contracts/level-catalog.ts';

export const LEVEL_PROGRESSION_PERSISTENCE_VERSION = 1 as const;
export const LEVEL_PROGRESSION_SAVE_SLOT_ID = 'level-progression' as const;

export type LevelProgressionPrivateState =
  | Readonly<{ readonly kind: 'in-progress'; readonly currentPlayableLevelIndex: ConfiguredLevelIndex }>
  | Readonly<{ readonly kind: 'catalog-completed' }>;

export type LevelProgressionPersistenceState =
  | Readonly<{ readonly schemaVersion: typeof LEVEL_PROGRESSION_PERSISTENCE_VERSION; readonly kind: 'in-progress'; readonly currentPlayableLevelIndex: number }>
  | Readonly<{ readonly schemaVersion: typeof LEVEL_PROGRESSION_PERSISTENCE_VERSION; readonly kind: 'catalog-completed' }>;

export interface LevelProgressionFeatureOptions {
  readonly catalog: LevelCatalogCapability;
  /** The explicit player state to use when no save exists. */
  readonly initialState: unknown;
  readonly events?: EventHub;
}

export interface LevelProgressionFeatureInitError {
  readonly code: 'invalid-level-progression-initial-state';
  readonly message: string;
  readonly cause?: unknown;
}

export type LevelProgressionPersistenceError =
  | Readonly<{ readonly code: 'invalid-level-progression-persistence'; readonly message: string; readonly cause?: unknown }>
  | Readonly<{ readonly code: 'level-progression-contract-error'; readonly message: string; readonly cause?: unknown }>;

export interface LevelProgressionChangedEvent {
  readonly receipt: Readonly<RecordPassedLevelReceipt>;
}

export const LEVEL_PROGRESSION_CHANGED: EventToken<LevelProgressionChangedEvent> =
  createEventToken<LevelProgressionChangedEvent>('giai-do-vit.level-progression.changed');

/** Explicit first-player seed; callers still choose when to apply it. */
export function createFreshLevelProgressionState(
  catalog: LevelCatalogCapability,
): Result<LevelProgressionPrivateState, LevelProgressionFeatureInitError> {
  const first = validateGetLevelStateInput(0, catalog);
  if (!first.ok) {
    return err(initError(
      'The canonical catalog must contain level index 0 before a fresh player can start.',
      first.error,
    ));
  }
  return ok(Object.freeze({ kind: 'in-progress', currentPlayableLevelIndex: first.value }));
}

/** Production level-progression owner, independent of Base and Gearbox. */
export class LevelProgressionFeature implements LevelProgressionCapability {
  readonly #catalog: LevelCatalogCapability;
  readonly #events?: EventHub;
  readonly #state: FeatureState<LevelProgressionPrivateState>;
  #commandTail: Promise<void> = Promise.resolve();

  private constructor(
    catalog: LevelCatalogCapability,
    initialState: LevelProgressionPrivateState,
    events?: EventHub,
  ) {
    this.#catalog = catalog;
    this.#events = events;
    this.#state = new FeatureState(initialState, {
      clone: clonePrivateState,
      validate: (value) => validatePrivateState(value, this.#catalog),
    });
  }

  static create(
    options: LevelProgressionFeatureOptions,
  ): Result<LevelProgressionFeature, LevelProgressionFeatureInitError> {
    const initial = validatePrivateState(options.initialState, options.catalog);
    if (!initial.ok) return err(initError(initial.error));
    return ok(new LevelProgressionFeature(
      options.catalog,
      clonePrivateState(options.initialState as LevelProgressionPrivateState),
      options.events,
    ));
  }

  getLevelState(
    levelIndexValue: number,
  ): Result<Readonly<LevelProgressionLevelState>, LevelProgressionQueryError> {
    const input = validateGetLevelStateInput(levelIndexValue, this.#catalog);
    if (!input.ok) return input;
    const state = this.#state.query((value) => value);
    const kind: LevelProgressionLevelState['kind'] =
      state.kind === 'catalog-completed'
        ? 'completed'
        : input.value < state.currentPlayableLevelIndex
          ? 'completed'
          : input.value === state.currentPlayableLevelIndex
            ? 'playable'
            : 'locked';
    return validateLevelProgressionLevelState({ kind, levelIndex: input.value }, this.#catalog);
  }

  recordPassedLevel(
    runIdValue: RunId,
    levelIndexValue: number,
  ): Promise<Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError>> {
    const operation = this.#commandTail.then(() => this.#recordPassedLevel(runIdValue, levelIndexValue));
    this.#commandTail = operation.then(() => undefined, () => undefined);
    return operation;
  }

  /** Detached state for SaveCoordinator; callers cannot mutate private state. */
  readPersistence(): LevelProgressionPersistenceState {
    const state = this.#state.snapshot();
    return state.kind === 'catalog-completed'
      ? Object.freeze({ schemaVersion: LEVEL_PROGRESSION_PERSISTENCE_VERSION, kind: 'catalog-completed' })
      : Object.freeze({
        schemaVersion: LEVEL_PROGRESSION_PERSISTENCE_VERSION,
        kind: 'in-progress',
        currentPlayableLevelIndex: state.currentPlayableLevelIndex as number,
      });
  }

  /** Replace state only after validating the complete persistence payload. */
  replaceFromPersistence(value: unknown): Result<void, LevelProgressionPersistenceError> {
    const parsed = parsePersistenceState(value, this.#catalog);
    if (!parsed.ok) return parsed;
    const replaced = this.#state.replaceFromPersistence(parsed.value);
    if (!replaced.ok) {
      return err(Object.freeze({
        code: 'level-progression-contract-error',
        message: replaced.error.message,
        cause: replaced.error,
      }));
    }
    return ok(undefined);
  }

  createSaveSlot(): SaveSlot<LevelProgressionPersistenceState> {
    const defaultState = this.readPersistence();
    return createSaveSlot({
      id: LEVEL_PROGRESSION_SAVE_SLOT_ID,
      version: LEVEL_PROGRESSION_PERSISTENCE_VERSION,
      defaultState: () => defaultState,
      migrate: migrateLevelProgressionPersistence,
    });
  }

  #recordPassedLevel(
    runIdValue: RunId,
    levelIndexValue: number,
  ): Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError> {
    const input = validateRecordPassedLevelInput(runIdValue, levelIndexValue, this.#catalog);
    if (!input.ok) return input;
    const current = this.#state.query((state) => state);
    if (current.kind === 'catalog-completed' || input.value.levelIndex < current.currentPlayableLevelIndex) {
      return validateRecordPassedLevelReceipt({ effect: 'replay', runId: input.value.runId, levelIndex: input.value.levelIndex }, this.#catalog);
    }
    if (input.value.levelIndex > current.currentPlayableLevelIndex) {
      return err(Object.freeze({
        code: 'level-locked',
        levelIndex: input.value.levelIndex,
        message: `Level ${input.value.levelIndex} is locked until the current level is passed.`,
      }));
    }
    const isFinal = input.value.levelIndex === this.#lastConfiguredLevelIndex();
    const receipt = validateRecordPassedLevelReceipt({
      effect: isFinal ? 'catalog-completed' : 'advanced',
      runId: input.value.runId,
      levelIndex: input.value.levelIndex,
    }, this.#catalog);
    if (!receipt.ok) return receipt;
    const update = this.#state.updateAtomically('recordPassedLevel', (draft) => {
      if (isFinal) {
        delete (draft as { currentPlayableLevelIndex?: unknown }).currentPlayableLevelIndex;
        Object.assign(draft, { kind: 'catalog-completed' });
      }
      else Object.assign(draft, { kind: 'in-progress', currentPlayableLevelIndex: input.value.levelIndex + 1 });
    });
    if (!update.ok) {
      return err(Object.freeze({
        code: 'level-progression-contract-error',
        invariant: 'level-state',
        message: update.error.message,
        cause: update.error,
      }));
    }
    this.#publishChanged(receipt.value);
    return receipt;
  }

  #publishChanged(receipt: Readonly<RecordPassedLevelReceipt>): void {
    if (!this.#events) return;
    try {
      this.#events.publish(LEVEL_PROGRESSION_CHANGED, Object.freeze({ receipt }));
    } catch {
      // Event delivery is post-commit and never changes command correctness.
    }
  }

  #lastConfiguredLevelIndex(): number {
    return this.#catalog.getSummary().entries.length - 1;
  }
}

export function createLevelProgressionFeature(
  options: LevelProgressionFeatureOptions,
): Result<LevelProgressionFeature, LevelProgressionFeatureInitError> {
  return LevelProgressionFeature.create(options);
}

export function createLevelProgressionSaveBinding(
  feature: LevelProgressionFeature,
): SaveBinding<LevelProgressionPersistenceState> {
  return Object.freeze({
    read: () => feature.readPersistence(),
    replace: (value) => feature.replaceFromPersistence(value),
  });
}

export function migrateLevelProgressionPersistence(
  storedVersion: number,
  value: unknown,
): Result<LevelProgressionPersistenceState, string> {
  if (storedVersion === LEVEL_PROGRESSION_PERSISTENCE_VERSION) {
    if (!isRecord(value) || value.schemaVersion !== LEVEL_PROGRESSION_PERSISTENCE_VERSION) {
      return err('Current level-progression save payload has an invalid schemaVersion.');
    }
    if (value.kind === 'catalog-completed' && hasExactKeys(value, ['schemaVersion', 'kind'])) {
      return ok(Object.freeze({ schemaVersion: LEVEL_PROGRESSION_PERSISTENCE_VERSION, kind: 'catalog-completed' }));
    }
    if (value.kind === 'in-progress'
      && hasExactKeys(value, ['schemaVersion', 'kind', 'currentPlayableLevelIndex'])
      && Number.isSafeInteger(value.currentPlayableLevelIndex)
      && (value.currentPlayableLevelIndex as number) >= 0) {
      return ok(Object.freeze({
        schemaVersion: LEVEL_PROGRESSION_PERSISTENCE_VERSION,
        kind: 'in-progress',
        currentPlayableLevelIndex: value.currentPlayableLevelIndex as number,
      }));
    }
    return err('Current level-progression save payload has an invalid state shape.');
  }
  if (storedVersion === 0) {
    if (isRecord(value) && hasExactKeys(value, ['currentPlayableLevelIndex'])
      && Number.isSafeInteger(value.currentPlayableLevelIndex)
      && (value.currentPlayableLevelIndex as number) >= 0) {
      return ok(Object.freeze({
        schemaVersion: LEVEL_PROGRESSION_PERSISTENCE_VERSION,
        kind: 'in-progress',
        currentPlayableLevelIndex: value.currentPlayableLevelIndex as number,
      }));
    }
    if (isRecord(value) && hasExactKeys(value, ['completed']) && value.completed === true) {
      return ok(Object.freeze({ schemaVersion: LEVEL_PROGRESSION_PERSISTENCE_VERSION, kind: 'catalog-completed' }));
    }
    return err('Legacy level-progression save payload is not recognised.');
  }
  return err(`No migration from level-progression save version ${storedVersion}.`);
}

function parsePersistenceState(
  value: unknown,
  catalog: LevelCatalogCapability,
): Result<LevelProgressionPrivateState, LevelProgressionPersistenceError> {
  const migrated = migrateLevelProgressionPersistence(LEVEL_PROGRESSION_PERSISTENCE_VERSION, value);
  if (!migrated.ok) return err(Object.freeze({ code: 'invalid-level-progression-persistence', message: migrated.error }));
  const candidate = migrated.value;
  if (candidate.kind === 'catalog-completed') return ok(candidate);
  const configured = validateGetLevelStateInput(candidate.currentPlayableLevelIndex, catalog);
  if (!configured.ok) return err(Object.freeze({
    code: configured.error.code === 'level-not-configured' ? 'invalid-level-progression-persistence' : 'level-progression-contract-error',
    message: configured.error.message,
    cause: configured.error,
  }));
  return ok(Object.freeze({ kind: 'in-progress', currentPlayableLevelIndex: configured.value }));
}

function validatePrivateState(value: unknown, catalog: LevelCatalogCapability): Result<void, string> {
  if (!isRecord(value)) return err('Private progression state must be an object.');
  if (value.kind === 'catalog-completed') return hasExactKeys(value, ['kind']) ? ok(undefined) : err('Completed state has unexpected fields.');
  if (value.kind !== 'in-progress' || !hasExactKeys(value, ['kind', 'currentPlayableLevelIndex'])) return err('In-progress state has an invalid shape.');
  const configured = validateGetLevelStateInput(value.currentPlayableLevelIndex, catalog);
  return configured.ok ? ok(undefined) : err(configured.error.message);
}

function clonePrivateState(value: LevelProgressionPrivateState): LevelProgressionPrivateState {
  return value.kind === 'catalog-completed'
    ? { kind: 'catalog-completed' }
    : { kind: 'in-progress', currentPlayableLevelIndex: value.currentPlayableLevelIndex };
}

function initError(message: string, cause?: unknown): LevelProgressionFeatureInitError {
  return Object.freeze({ code: 'invalid-level-progression-initial-state', message, ...(cause === undefined ? {} : { cause }) });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: object, expected: readonly string[]): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length && keys.every((key) => typeof key === 'string' && expected.includes(key));
}
