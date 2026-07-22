import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import {
  isCanonicalLevelCatalogSummary,
  type ConfiguredLevelId,
  type LevelCatalogCapability,
  type SourceLayoutId,
} from '../contracts/level-catalog.ts';
import {
  validateGetLevelStateInput,
  validateLevelProgressionLevelState,
  type ConfiguredLevelIndex,
  type LevelProgressionCapability,
  type LevelProgressionLevelState,
  type LevelProgressionQueryError,
} from '../contracts/level-progression.ts';

export interface SelectorProjection {
  readonly selectedLevelIndex: ConfiguredLevelIndex;
  readonly selectedLevelLabel: Readonly<{
    readonly displayNumber: number;
  }>;
  readonly boardPreview: Readonly<{
    readonly levelId: ConfiguredLevelId;
    readonly sourceLayoutId: SourceLayoutId;
  }>;
  readonly stateKind: LevelProgressionLevelState['kind'];
  readonly challengeEnabled: boolean;
  readonly arrows: Readonly<{
    readonly previousAvailable: boolean;
    readonly nextAvailable: boolean;
  }>;
}

export interface SelectorContractError {
  readonly code: 'selector-contract-error';
  readonly invariant:
    | 'catalog-summary'
    | 'projection-shape'
    | 'projection-facts'
    | 'state-provider'
    | 'state-result'
    | 'state-index'
    | 'arrow-unavailable'
    | 'challenge-disabled'
    | 'challenge-locked';
  readonly message: string;
  readonly cause?: unknown;
}

export type SelectorModelError =
  | LevelProgressionQueryError
  | SelectorContractError;

/** Finite, config-driven selector model; it owns no progression state. */
export class SelectorModel {
  constructor(
    private readonly catalog: LevelCatalogCapability,
    private readonly progression: LevelProgressionCapability,
  ) {}

  open(
    levelIndexValue: unknown,
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
    const state = this.#readState(levelIndexValue);
    return state.ok ? this.#projectionFor(state.value) : state;
  }

  browse(
    candidate: unknown,
    direction: 'previous' | 'next',
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
    const current = this.validate(candidate);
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
    return this.open(
      current.value.selectedLevelIndex + (direction === 'previous' ? -1 : 1),
    );
  }

  /** Final same-index Challenge authorization query. */
  authorize(
    candidate: unknown,
  ): Result<Readonly<LevelProgressionLevelState>, SelectorModelError> {
    const projection = this.validate(candidate);
    if (!projection.ok) return projection;
    if (!projection.value.challengeEnabled) {
      return err(selectorError(
        'challenge-disabled',
        'Challenge is disabled for the selected locked level.',
      ));
    }

    const state = this.#readState(projection.value.selectedLevelIndex);
    if (!state.ok) return state;
    if (state.value.levelIndex !== projection.value.selectedLevelIndex) {
      return err(selectorError(
        'state-index',
        'The final progression state must match the exact selected level.',
      ));
    }
    if (state.value.kind === 'locked') {
      return err(selectorError(
        'challenge-locked',
        'The selected level became locked before Challenge authorization.',
      ));
    }
    return state;
  }

  validate(
    value: unknown,
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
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
      this.catalog,
    );
    if (!configured.ok) return configured;
    const summary = this.#summary();
    if (!summary.ok) return summary;
    const entry = summary.value.entries[configured.value];
    const previousAvailable = configured.value > 0;
    const nextAvailable = configured.value < summary.value.entries.length - 1;
    if (entry === undefined
      || !isRecord(value.selectedLevelLabel)
      || !hasExactOwnKeys(value.selectedLevelLabel, ['displayNumber'])
      || value.selectedLevelLabel.displayNumber !== entry.displayNumber
      || !isRecord(value.boardPreview)
      || !hasExactOwnKeys(value.boardPreview, ['levelId', 'sourceLayoutId'])
      || value.boardPreview.levelId !== entry.levelId
      || value.boardPreview.sourceLayoutId !== entry.sourceLayoutId
      || !isStateKind(value.stateKind)
      || value.challengeEnabled !== (value.stateKind !== 'locked')
      || !isRecord(value.arrows)
      || !hasExactOwnKeys(value.arrows, [
        'previousAvailable', 'nextAvailable',
      ])
      || value.arrows.previousAvailable !== previousAvailable
      || value.arrows.nextAvailable !== nextAvailable) {
      return err(selectorError(
        'projection-facts',
        'Selector label, preview, state, enablement and arrows must match one exact catalog entry.',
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
      arrows: Object.freeze({ previousAvailable, nextAvailable }),
    }));
  }

  #readState(
    levelIndexValue: unknown,
  ): Result<Readonly<LevelProgressionLevelState>, SelectorModelError> {
    const configured = validateGetLevelStateInput(
      levelIndexValue,
      this.catalog,
    );
    if (!configured.ok) return configured;

    let candidate: unknown;
    try {
      candidate = this.progression.getLevelState(configured.value);
    } catch (cause) {
      return err(selectorError(
        'state-provider',
        'The progression state provider threw during selector resolution.',
        cause,
      ));
    }
    if (!isResult(candidate)) {
      return err(selectorError(
        'state-result',
        'The progression state provider returned a malformed Result.',
      ));
    }
    if (!candidate.ok) {
      return err(selectorError(
        'state-provider',
        'The progression state provider rejected the selected level.',
        candidate.error,
      ));
    }
    const state = validateLevelProgressionLevelState(
      candidate.value,
      this.catalog,
    );
    if (!state.ok) return state;
    if (state.value.levelIndex !== configured.value) {
      return err(selectorError(
        'state-index',
        'The progression state must match the exact selected level.',
      ));
    }
    return state;
  }

  #projectionFor(
    state: Readonly<LevelProgressionLevelState>,
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
    const summary = this.#summary();
    if (!summary.ok) return summary;
    const entry = summary.value.entries[state.levelIndex];
    if (entry === undefined) {
      return err(selectorError(
        'projection-facts',
        'The configured selector state has no matching catalog entry.',
      ));
    }
    return this.validate({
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
        nextAvailable: state.levelIndex < summary.value.entries.length - 1,
      },
    });
  }

  #summary() {
    let summary: unknown;
    try {
      summary = this.catalog.getSummary();
    } catch (cause) {
      return err(selectorError(
        'catalog-summary',
        'The catalog provider threw while projecting the selector.',
        cause,
      ));
    }
    return isCanonicalLevelCatalogSummary(summary)
      ? ok(summary)
      : err(selectorError(
        'catalog-summary',
        'Selector projection requires a canonical catalog summary.',
      ));
  }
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

function isStateKind(
  value: unknown,
): value is LevelProgressionLevelState['kind'] {
  return value === 'locked' || value === 'playable' || value === 'completed';
}

function isResult(
  value: unknown,
): value is Readonly<{
  readonly ok: boolean;
  readonly value?: unknown;
  readonly error?: unknown;
}> {
  if (!isRecord(value) || typeof value.ok !== 'boolean') return false;
  return value.ok
    ? hasExactOwnKeys(value, ['ok', 'value'])
    : hasExactOwnKeys(value, ['ok', 'error']);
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
