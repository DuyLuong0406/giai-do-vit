import type {
  PhaseError,
  PreparationPhase,
  RunContext,
} from '../../game-kit/src/core/Gearbox.ts';
import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import {
  createRunId,
  createRunSeed,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  type RunSeedSource,
  type ScrewPuzzleBaseLayer,
  type ScrewPuzzleCompletedRun,
  type ScrewPuzzleRunInput,
  type ScrewPuzzleRunOutput,
} from '../contracts/base-run.ts';
import type { LevelCatalogCapability } from '../contracts/level-catalog.ts';
import {
  SelectorModel,
  type SelectorProjection,
} from './SelectorModel.ts';
import {
  ScrewPuzzleRunAuthority,
  createGearboxOutputValidationContext,
} from './output-context.ts';

export interface GearboxRunIdSource {
  nextRunId(): unknown;
}

export interface GearboxClock {
  nowMs(): unknown;
}

/** Production Preparation phase with one explicitly armed selector request. */
export class ScrewPuzzlePreparationPhase implements PreparationPhase<
  ScrewPuzzleRunInput,
  ScrewPuzzleRunOutput
> {
  #armed: Readonly<SelectorProjection> | null = null;

  constructor(
    private readonly selector: SelectorModel,
    private readonly catalog: LevelCatalogCapability,
    private readonly base: ScrewPuzzleBaseLayer,
    private readonly runIds: GearboxRunIdSource,
    private readonly seeds: RunSeedSource,
    private readonly clock: GearboxClock,
    private readonly authority: ScrewPuzzleRunAuthority,
  ) {}

  arm(candidate: unknown): Result<void, PhaseError> {
    if (this.#armed !== null) {
      return err(preparationError(
        'preparation-already-armed',
        'Preparation already has one pending Challenge request.',
      ));
    }
    const projection = this.selector.validate(candidate);
    if (!projection.ok) {
      return err(preparationError(
        'selector-invalid',
        'Challenge requires one canonical selector projection.',
        projection.error,
      ));
    }
    this.#armed = projection.value;
    return ok(undefined);
  }

  async execute(
    _context: RunContext,
  ): Promise<Result<ScrewPuzzleCompletedRun, PhaseError>> {
    const projection = this.#armed;
    this.#armed = null;
    if (projection === null) {
      return err(preparationError(
        'preparation-not-armed',
        'Preparation has no pending Challenge request.',
      ));
    }

    const authorization = this.selector.authorize(projection);
    if (!authorization.ok) {
      return err(preparationError(
        authorization.error.code === 'selector-contract-error'
          && authorization.error.invariant === 'challenge-disabled'
          ? 'challenge-disabled'
          : 'challenge-not-authorized',
        'The final same-index progression query did not authorize Base.',
        authorization.error,
      ));
    }
    const levelIndex = authorization.value.levelIndex;

    let runIdCandidate: unknown;
    try {
      runIdCandidate = this.runIds.nextRunId();
    } catch (cause) {
      return err(preparationError(
        'run-id-source-failed',
        'The run identity source threw.',
        cause,
      ));
    }
    const runId = createRunId(runIdCandidate);
    if (!runId.ok) {
      return err(preparationError(
        'invalid-run-id',
        runId.error.message,
        runId.error,
      ));
    }

    let seedCandidate: unknown;
    try {
      seedCandidate = await this.seeds.nextSeed();
    } catch (cause) {
      return err(preparationError(
        'seed-source-failed',
        'The random seed source threw.',
        cause,
      ));
    }
    if (!isResult(seedCandidate)) {
      return err(preparationError(
        'seed-source-malformed',
        'The random seed source returned a malformed Result.',
      ));
    }
    if (!seedCandidate.ok) {
      return err(preparationError(
        'seed-source-rejected',
        'The random seed source rejected the Challenge request.',
        seedCandidate.error,
      ));
    }
    const seed = createRunSeed(seedCandidate.value);
    if (!seed.ok) {
      return err(preparationError(
        'invalid-run-seed',
        seed.error.message,
        seed.error,
      ));
    }

    const input = createScrewPuzzleRunInput({
      levelIndex,
      randomSeed: seed.value,
    });
    if (!input.ok) {
      return err(preparationError(
        'invalid-run-input',
        input.error.message,
        input.error,
      ));
    }
    const outputContext = createGearboxOutputValidationContext(
      this.catalog,
      input.value,
    );
    if (!outputContext.ok) {
      return err(preparationError(
        'output-context-invalid',
        outputContext.error.message,
        outputContext.error,
      ));
    }

    const startedAtMs = readClock(this.clock, 'started-at');
    if (!startedAtMs.ok) return startedAtMs;
    let completion: unknown;
    try {
      completion = await this.base.run(input.value);
    } catch (cause) {
      return err(preparationError(
        'base-threw',
        'The Base Layer threw instead of returning its typed completion.',
        cause,
      ));
    }
    if (!isResult(completion)) {
      return err(preparationError(
        'base-result-malformed',
        'The Base Layer returned a malformed Result.',
      ));
    }
    if (!completion.ok) {
      const baseCode = isRecord(completion.error)
        && typeof completion.error.code === 'string'
        ? completion.error.code
        : 'unknown';
      return err(preparationError(
        baseCode === 'cancelled' ? 'base-cancelled' : 'base-failed',
        `Base ended without factual output (${baseCode}).`,
        completion.error,
      ));
    }
    const endedAtMs = readClock(this.clock, 'ended-at');
    if (!endedAtMs.ok) return endedAtMs;

    const envelope = createScrewPuzzleCompletedRun({
      runId: runId.value,
      input: input.value,
      output: completion.value,
      startedAtMs: startedAtMs.value,
      endedAtMs: endedAtMs.value,
    }, outputContext.value);
    if (!envelope.ok) {
      return err(preparationError(
        'completed-run-invalid',
        envelope.error.message,
        envelope.error,
      ));
    }
    const authorized = this.authority.register(
      envelope.value,
      outputContext.value,
    );
    if (!authorized.ok) {
      return err(preparationError(
        'completed-run-authority',
        'Preparation could not authorize the completed run for Post.',
        authorized.error,
      ));
    }
    return ok(envelope.value);
  }
}

function readClock(
  clock: GearboxClock,
  boundary: 'started-at' | 'ended-at',
): Result<number, PhaseError> {
  let value: unknown;
  try {
    value = clock.nowMs();
  } catch (cause) {
    return err(preparationError(
      'clock-failed',
      `The Gearbox clock threw at ${boundary}.`,
      cause,
    ));
  }
  return Number.isSafeInteger(value) && (value as number) >= 0
    ? ok(value as number)
    : err(preparationError(
      'clock-invalid',
      `The Gearbox clock must return a non-negative safe integer at ${boundary}.`,
      value,
    ));
}

function preparationError(
  code: string,
  message: string,
  cause?: unknown,
): Readonly<PhaseError> {
  return Object.freeze({
    phase: 'preparation',
    code,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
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
