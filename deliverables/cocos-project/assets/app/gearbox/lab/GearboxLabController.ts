import { EventHub } from '../../../game-kit/src/core/EventHub.ts';
import {
  GEARBOX_COMPLETED,
  type GearboxError,
  type RunContext,
} from '../../../game-kit/src/core/Gearbox.ts';
import { err, ok, type Result } from '../../../game-kit/src/core/result.ts';
import {
  createRunSeed,
  type BaseRunCompletion,
  type RunSeed,
  type RunSeedSource,
  type ScrewPuzzleBaseLayer,
  type ScrewPuzzleRunInput,
} from '../../contracts/base-run.ts';
import {
  isCanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
} from '../../contracts/level-catalog.ts';
import {
  validateGetLevelStateInput,
  validateLevelProgressionLevelState,
  validateRecordPassedLevelInput,
  validateRecordPassedLevelReceipt,
  type ConfiguredLevelIndex,
  type LevelProgressionCapability,
  type LevelProgressionCommandError,
  type LevelProgressionLevelState,
  type RecordPassedLevelReceipt,
} from '../../contracts/level-progression.ts';
import {
  BaseLayerRunAdapter,
  type CocosRunLevelPort,
} from '../adapters/BaseLayerRunAdapter.ts';
import {
  SelectorModel,
  type SelectorModelError,
  type SelectorProjection,
} from '../SelectorModel.ts';
import {
  ScrewPuzzleGearbox,
  type ScrewPuzzleGearboxRunResult,
} from '../ScrewPuzzleGearbox.ts';
import { ScrewPuzzlePreparationPhase } from '../ScrewPuzzlePreparationPhase.ts';
import {
  SCREW_PUZZLE_PROGRESSION_CHANGED,
  ScrewPuzzlePostPhase,
} from '../ScrewPuzzlePostPhase.ts';
import { ScrewPuzzleRunAuthority } from '../output-context.ts';

export const GEARBOX_LAB_SCENARIO_SCHEMA_VERSION = 1 as const;

export const GEARBOX_LAB_RUNTIME_MARKERS = Object.freeze([
  'READY',
  'SELECTION',
  'BASE_ENTER',
  'RESULT',
  'TRACE',
  'LOCKED_BLOCKED',
  'CANCELLED',
  'ERROR',
] as const);

export type GearboxLabRuntimeMarker =
  typeof GEARBOX_LAB_RUNTIME_MARKERS[number];

export type GearboxLabInjectedFailureMode = 'success' | 'fail' | 'throw';

export interface GearboxLabControllerScenario {
  readonly schemaVersion: typeof GEARBOX_LAB_SCENARIO_SCHEMA_VERSION;
  readonly scenarioId: string;
  readonly levelIndex: number;
  readonly randomSeed: number;
  readonly currentPlayableLevelIndex: number | null;
  readonly commandMode: GearboxLabInjectedFailureMode;
  readonly saveMode: GearboxLabInjectedFailureMode;
}

export const DEFAULT_GEARBOX_LAB_SCENARIO =
  Object.freeze<GearboxLabControllerScenario>({
    schemaVersion: GEARBOX_LAB_SCENARIO_SCHEMA_VERSION,
    scenarioId: 'default-in-progress-level-6',
    levelIndex: 5,
    randomSeed: 18,
    currentPlayableLevelIndex: 5,
    commandMode: 'success',
    saveMode: 'success',
  });

export interface GearboxLabControllerError {
  readonly code: 'invalid-lab-scenario' | 'lab-runtime-error';
  readonly message: string;
  readonly cause?: unknown;
}

export interface GearboxLabBasePort extends CocosRunLevelPort {
  cancel(): boolean;
}

export interface GearboxLabTraceEntry {
  readonly sequence: number;
  readonly marker: GearboxLabRuntimeMarker;
  readonly detail: unknown;
}

export interface GearboxLabControllerSnapshot {
  readonly scenario: Readonly<GearboxLabControllerScenario>;
  readonly selection: Readonly<SelectorProjection>;
  readonly mockProgression: Readonly<{
    readonly currentPlayableLevelIndex: number | null;
  }>;
  readonly view: 'selector' | 'base';
  readonly running: boolean;
  readonly lastResult: Result<ScrewPuzzleGearboxRunResult, GearboxError> | null;
  readonly trace: readonly Readonly<GearboxLabTraceEntry>[];
}

export type GearboxLabMarkerSink = (
  marker: GearboxLabRuntimeMarker,
  detail: unknown,
) => void;

export interface GearboxLabControllerDependencies {
  readonly catalog: LevelCatalogCapability;
  readonly base: GearboxLabBasePort;
  readonly markerSink?: GearboxLabMarkerSink;
  readonly nowMs?: () => number;
}

/**
 * Creates one isolated development composition. The scenario owns only mock
 * capability state; every run still traverses the production selector,
 * Preparation, Base adapter, Post and generic Gearbox.
 */
export function createGearboxLabController(
  dependencies: Readonly<GearboxLabControllerDependencies>,
  scenarioValue: unknown,
): Result<GearboxLabController, GearboxLabControllerError> {
  const catalog = validateCatalog(dependencies.catalog);
  if (!catalog.ok) return catalog;
  const scenario = createGearboxLabControllerScenario(
    scenarioValue,
    dependencies.catalog,
  );
  if (!scenario.ok) return scenario;
  if (!dependencies.base
    || typeof dependencies.base.runLevel !== 'function'
    || typeof dependencies.base.cancel !== 'function') {
    return err(labError(
      'lab-runtime-error',
      'GearboxLab requires explicit runLevel and cancel Base ports.',
    ));
  }
  if (dependencies.markerSink !== undefined
    && typeof dependencies.markerSink !== 'function') {
    return err(labError(
      'lab-runtime-error',
      'GearboxLab markerSink must be a function when supplied.',
    ));
  }
  if (dependencies.nowMs !== undefined
    && typeof dependencies.nowMs !== 'function') {
    return err(labError(
      'lab-runtime-error',
      'GearboxLab nowMs must be a function when supplied.',
    ));
  }

  try {
    return ok(new GearboxLabController(
      dependencies,
      scenario.value,
    ));
  } catch (cause) {
    return err(labError(
      'lab-runtime-error',
      'GearboxLab production composition failed to initialize.',
      cause,
    ));
  }
}

export function createGearboxLabControllerScenario(
  value: unknown,
  catalog: LevelCatalogCapability,
): Result<Readonly<GearboxLabControllerScenario>, GearboxLabControllerError> {
  if (!isRecord(value)
    || !hasExactOwnKeys(value, [
      'schemaVersion',
      'scenarioId',
      'levelIndex',
      'randomSeed',
      'currentPlayableLevelIndex',
      'commandMode',
      'saveMode',
    ])
    || value.schemaVersion !== GEARBOX_LAB_SCENARIO_SCHEMA_VERSION
    || typeof value.scenarioId !== 'string'
    || value.scenarioId.trim().length === 0
    || !isFailureMode(value.commandMode)
    || !isFailureMode(value.saveMode)) {
    return err(labError(
      'invalid-lab-scenario',
      'Lab scenario must contain the exact versioned selector, seed, mock progression and injected failure fields.',
    ));
  }

  const selected = validateGetLevelStateInput(value.levelIndex, catalog);
  const seed = createRunSeed(value.randomSeed);
  if (!selected.ok || !seed.ok) {
    return err(labError(
      'invalid-lab-scenario',
      'Lab levelIndex and randomSeed must satisfy the production contracts.',
      selected.ok ? seed.error : selected.error,
    ));
  }

  let currentPlayableLevelIndex: ConfiguredLevelIndex | null = null;
  if (value.currentPlayableLevelIndex !== null) {
    const current = validateGetLevelStateInput(
      value.currentPlayableLevelIndex,
      catalog,
    );
    if (!current.ok) {
      return err(labError(
        'invalid-lab-scenario',
        'currentPlayableLevelIndex must be null or one exact configured index.',
        current.error,
      ));
    }
    currentPlayableLevelIndex = current.value;
  }

  return ok(Object.freeze({
    schemaVersion: GEARBOX_LAB_SCENARIO_SCHEMA_VERSION,
    scenarioId: value.scenarioId,
    levelIndex: selected.value,
    randomSeed: seed.value,
    currentPlayableLevelIndex,
    commandMode: value.commandMode,
    saveMode: value.saveMode,
  }));
}

/**
 * Pure controller: it imports no `cc` module and never bypasses production
 * selector/Preparation/Post validation.
 */
export class GearboxLabController {
  readonly #scenario: Readonly<GearboxLabControllerScenario>;
  readonly #basePort: GearboxLabBasePort;
  readonly #markerSink?: GearboxLabMarkerSink;
  readonly #seedSource = new OneShotLabSeedSource();
  readonly #progression: GearboxLabMockProgression;
  readonly #gearbox: ScrewPuzzleGearbox;
  readonly #trace: GearboxLabTraceEntry[] = [];
  #selection: Readonly<SelectorProjection>;
  #view: 'selector' | 'base' = 'selector';
  #lastResult: Result<ScrewPuzzleGearboxRunResult, GearboxError> | null = null;

  constructor(
    dependencies: Readonly<GearboxLabControllerDependencies>,
    scenario: Readonly<GearboxLabControllerScenario>,
  ) {
    this.#scenario = scenario;
    this.#basePort = dependencies.base;
    this.#markerSink = dependencies.markerSink;
    const catalog = dependencies.catalog;
    this.#progression = new GearboxLabMockProgression(
      catalog,
      scenario,
      (kind, detail) => this.#emit('TRACE', Object.freeze({ kind, detail })),
    );
    const selector = new SelectorModel(catalog, this.#progression);
    const authority = new ScrewPuzzleRunAuthority();
    const adapter = new BaseLayerRunAdapter(dependencies.base, catalog);
    const base: ScrewPuzzleBaseLayer = Object.freeze({
      run: (input: Readonly<ScrewPuzzleRunInput>) =>
        this.#runBase(adapter, input),
    });
    let runSequence = 0;
    let clockSequence = 0;
    const nowMs = dependencies.nowMs ?? (() => clockSequence++);
    const preparation = new ScrewPuzzlePreparationPhase(
      selector,
      catalog,
      base,
      {
        nextRunId: () =>
          `gearbox-lab:${scenario.scenarioId}:${runSequence++}`,
      },
      this.#seedSource,
      { nowMs },
      authority,
    );
    const events = new EventHub();
    events.subscribe(SCREW_PUZZLE_PROGRESSION_CHANGED, ({ receipt }) => {
      this.#emit('TRACE', Object.freeze({
        kind: 'progression-event',
        detail: receipt,
      }));
    });
    events.subscribe(GEARBOX_COMPLETED, (completion) => {
      this.#emit('TRACE', Object.freeze({
        kind: 'gearbox-completed',
        detail: completion,
      }));
    });
    const post = new ScrewPuzzlePostPhase(
      catalog,
      this.#progression,
      {
        saveProgression: async (receipt) => {
          this.#emit('TRACE', Object.freeze({
            kind: 'save',
            detail: receipt,
          }));
          if (scenario.saveMode === 'throw') {
            throw new Error('Injected GearboxLab save throw.');
          }
          if (scenario.saveMode === 'fail') {
            return err(Object.freeze({
              code: 'save-failed' as const,
              message: 'Injected GearboxLab save failure.',
            }));
          }
          return ok(Object.freeze({ persisted: true as const }));
        },
      },
      events,
      {
        afterProgressionChange: (receipt) => {
          this.#emit('TRACE', Object.freeze({
            kind: 'navigate',
            detail: receipt,
          }));
        },
      },
      authority,
    );
    this.#gearbox = new ScrewPuzzleGearbox(
      selector,
      preparation,
      post,
      events,
    );

    const opened = this.#gearbox.openSelector(scenario.levelIndex);
    if (!opened.ok) {
      throw new Error(
        `Default selector projection failed: ${opened.error.code}`,
      );
    }
    this.#selection = opened.value;
    this.#emitSelection();
    this.#emit('READY', Object.freeze({
      scenarioId: scenario.scenarioId,
      selectedLevelIndex: opened.value.selectedLevelIndex,
    }));
  }

  state(): Readonly<GearboxLabControllerSnapshot> {
    return Object.freeze({
      scenario: this.#scenario,
      selection: this.#selection,
      mockProgression: Object.freeze({
        currentPlayableLevelIndex:
          this.#progression.currentPlayableLevelIndex,
      }),
      view: this.#view,
      running: this.#gearbox.running,
      lastResult: this.#lastResult,
      trace: Object.freeze([...this.#trace]),
    });
  }

  select(
    levelIndex: unknown,
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
    return this.#applySelection(this.#gearbox.openSelector(levelIndex));
  }

  previous(): Result<Readonly<SelectorProjection>, SelectorModelError> {
    return this.#applySelection(
      this.#gearbox.browseSelector(this.#selection, 'previous'),
    );
  }

  next(): Result<Readonly<SelectorProjection>, SelectorModelError> {
    return this.#applySelection(
      this.#gearbox.browseSelector(this.#selection, 'next'),
    );
  }

  async challenge(): Promise<
    Result<ScrewPuzzleGearboxRunResult, GearboxError>
  > {
    const selectedLevelIndex = this.#selection.selectedLevelIndex;
    const context: Readonly<RunContext> = Object.freeze({
      requestedAtMs: 0,
      source: `gearbox-lab:${this.#scenario.scenarioId}`,
    });

    if (this.#gearbox.running) {
      const busy = await this.#gearbox.challenge(this.#selection, context);
      this.#lastResult = busy;
      this.#emit('ERROR', busy.ok ? busy.value : busy.error);
      return busy;
    }

    this.#seedSource.arm(this.#scenario.randomSeed as RunSeed);
    this.#emit('TRACE', Object.freeze({
      kind: 'challenge-requested',
      detail: Object.freeze({
        levelIndex: selectedLevelIndex,
        randomSeed: this.#scenario.randomSeed,
      }),
    }));
    try {
      const result = await this.#gearbox.challenge(this.#selection, context);
      this.#lastResult = result;
      if (result.ok) {
        this.#emit('RESULT', result.value);
      } else if (isLockedBlocked(result.error)) {
        this.#emit('LOCKED_BLOCKED', result.error);
      } else if (isCancelled(result.error)) {
        this.#emit('CANCELLED', result.error);
      } else {
        this.#emit('ERROR', result.error);
      }
      return result;
    } finally {
      this.#seedSource.clear();
      this.#view = 'selector';
      const refreshed = this.#gearbox.openSelector(selectedLevelIndex);
      if (refreshed.ok) {
        this.#selection = refreshed.value;
        this.#emitSelection();
      } else {
        this.#emit('ERROR', refreshed.error);
      }
    }
  }

  /** Cancellation delegates only to the active Base port. */
  cancel(): boolean {
    const accepted = this.#basePort.cancel();
    this.#emit('TRACE', Object.freeze({
      kind: 'cancel-request',
      detail: Object.freeze({ accepted }),
    }));
    return accepted;
  }

  get running(): boolean {
    return this.#gearbox.running;
  }

  async #runBase(
    adapter: BaseLayerRunAdapter,
    input: Readonly<ScrewPuzzleRunInput>,
  ): Promise<BaseRunCompletion> {
    this.#view = 'base';
    this.#emit('BASE_ENTER', Object.freeze({
      input,
      immutable: Object.isFrozen(input),
    }));
    try {
      const completion = await adapter.run(input);
      this.#emit('TRACE', Object.freeze({
        kind: 'base-return',
        detail: completion,
      }));
      return completion;
    } finally {
      this.#view = 'selector';
    }
  }

  #applySelection(
    result: Result<Readonly<SelectorProjection>, SelectorModelError>,
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
    if (result.ok) {
      this.#selection = result.value;
      this.#emitSelection();
    } else {
      this.#emit('ERROR', result.error);
    }
    return result;
  }

  #emitSelection(): void {
    this.#emit('SELECTION', Object.freeze({
      selectedLevelIndex: this.#selection.selectedLevelIndex,
      displayNumber: this.#selection.selectedLevelLabel.displayNumber,
      stateKind: this.#selection.stateKind,
      challengeEnabled: this.#selection.challengeEnabled,
      arrows: this.#selection.arrows,
    }));
  }

  #emit(marker: GearboxLabRuntimeMarker, detail: unknown): void {
    const entry = Object.freeze({
      sequence: this.#trace.length,
      marker,
      detail,
    });
    this.#trace.push(entry);
    try {
      this.#markerSink?.(marker, detail);
    } catch {
      // Lab logging is non-critical and must never alter production semantics.
    }
  }
}

class OneShotLabSeedSource implements RunSeedSource {
  #armed: RunSeed | null = null;

  arm(seed: RunSeed): void {
    if (this.#armed !== null) {
      throw new Error('GearboxLab seed source is already armed.');
    }
    this.#armed = seed;
  }

  async nextSeed() {
    const seed = this.#armed;
    this.#armed = null;
    return seed === null
      ? err(Object.freeze({
        code: 'unavailable' as const,
        message: 'GearboxLab has no armed one-shot run seed.',
      }))
      : ok(seed);
  }

  clear(): void {
    this.#armed = null;
  }
}

class GearboxLabMockProgression implements LevelProgressionCapability {
  #currentPlayableLevelIndex: ConfiguredLevelIndex | null;
  #commandTail: Promise<void> = Promise.resolve();

  constructor(
    private readonly catalog: LevelCatalogCapability,
    private readonly scenario: Readonly<GearboxLabControllerScenario>,
    private readonly trace: (kind: string, detail: unknown) => void,
  ) {
    this.#currentPlayableLevelIndex =
      scenario.currentPlayableLevelIndex as ConfiguredLevelIndex | null;
  }

  get currentPlayableLevelIndex(): number | null {
    return this.#currentPlayableLevelIndex;
  }

  getLevelState(levelIndexValue: unknown) {
    this.trace('query', Object.freeze({ levelIndex: levelIndexValue }));
    const levelIndex = validateGetLevelStateInput(
      levelIndexValue,
      this.catalog,
    );
    if (!levelIndex.ok) return levelIndex;
    const kind = this.#stateKind(levelIndex.value);
    return validateLevelProgressionLevelState({
      kind,
      levelIndex: levelIndex.value,
    }, this.catalog);
  }

  recordPassedLevel(
    runId: unknown,
    levelIndex: unknown,
  ): Promise<Result<
    Readonly<RecordPassedLevelReceipt>,
    LevelProgressionCommandError
  >> {
    const execution = this.#commandTail.then(() =>
      this.#recordPassedLevel(runId, levelIndex));
    this.#commandTail = execution.then(
      () => undefined,
      () => undefined,
    );
    return execution;
  }

  async #recordPassedLevel(
    runIdValue: unknown,
    levelIndexValue: unknown,
  ): Promise<Result<
    Readonly<RecordPassedLevelReceipt>,
    LevelProgressionCommandError
  >> {
    this.trace('command', Object.freeze({
      runId: runIdValue,
      levelIndex: levelIndexValue,
    }));
    if (this.scenario.commandMode === 'throw') {
      throw new Error('Injected GearboxLab progression command throw.');
    }
    if (this.scenario.commandMode === 'fail') {
      return err(Object.freeze({
        code: 'level-progression-contract-error' as const,
        invariant: 'record-passed-level-receipt' as const,
        message: 'Injected GearboxLab progression command failure.',
      }));
    }

    const input = validateRecordPassedLevelInput(
      runIdValue,
      levelIndexValue,
      this.catalog,
    );
    if (!input.ok) return input;
    const stateKind = this.#stateKind(input.value.levelIndex);
    if (stateKind === 'locked') {
      return err(Object.freeze({
        code: 'level-locked' as const,
        levelIndex: input.value.levelIndex,
        message: 'The GearboxLab mock rejected a locked level.',
      }));
    }

    const effect = stateKind === 'completed'
      ? 'replay'
      : input.value.levelIndex === 9
        ? 'catalog-completed'
        : 'advanced';
    const receipt = validateRecordPassedLevelReceipt({
      effect,
      runId: input.value.runId,
      levelIndex: input.value.levelIndex,
    }, this.catalog);
    if (!receipt.ok) return receipt;

    if (effect === 'advanced') {
      const next = validateGetLevelStateInput(
        input.value.levelIndex + 1,
        this.catalog,
      );
      if (!next.ok) {
        return err(Object.freeze({
          code: 'level-progression-contract-error' as const,
          invariant: 'catalog-availability' as const,
          message: 'GearboxLab could not resolve the next configured level.',
          cause: next.error,
        }));
      }
      this.#currentPlayableLevelIndex = next.value;
    } else if (effect === 'catalog-completed') {
      this.#currentPlayableLevelIndex = null;
    }
    return ok(receipt.value);
  }

  #stateKind(
    levelIndex: ConfiguredLevelIndex,
  ): LevelProgressionLevelState['kind'] {
    const current = this.#currentPlayableLevelIndex;
    if (current === null || levelIndex < current) return 'completed';
    return levelIndex === current ? 'playable' : 'locked';
  }
}

function validateCatalog(
  catalog: LevelCatalogCapability,
): Result<void, GearboxLabControllerError> {
  try {
    return isCanonicalLevelCatalogSummary(catalog.getSummary())
      ? ok(undefined)
      : err(labError(
        'lab-runtime-error',
        'GearboxLab requires one canonical level catalog capability.',
      ));
  } catch (cause) {
    return err(labError(
      'lab-runtime-error',
      'GearboxLab catalog provider threw during composition.',
      cause,
    ));
  }
}

function isLockedBlocked(error: GearboxError): boolean {
  return error.code === 'phase-failed'
    && error.error.phase === 'preparation'
    && (error.error.code === 'challenge-disabled'
      || error.error.code === 'challenge-not-authorized');
}

function isCancelled(error: GearboxError): boolean {
  return error.code === 'phase-failed'
    && error.error.phase === 'preparation'
    && error.error.code === 'base-cancelled';
}

function isFailureMode(
  value: unknown,
): value is GearboxLabInjectedFailureMode {
  return value === 'success' || value === 'fail' || value === 'throw';
}

function labError(
  code: GearboxLabControllerError['code'],
  message: string,
  cause?: unknown,
): Readonly<GearboxLabControllerError> {
  return Object.freeze({
    code,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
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
