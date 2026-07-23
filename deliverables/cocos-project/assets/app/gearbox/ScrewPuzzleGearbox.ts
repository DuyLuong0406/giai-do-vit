import type { EventHub } from '../../game-kit/src/core/EventHub.ts';
import {
  Gearbox,
  type GearboxError,
  type GearboxResult,
  type RunContext,
} from '../../game-kit/src/core/Gearbox.ts';
import { err, type Result } from '../../game-kit/src/core/result.ts';
import type {
  ScrewPuzzleRunInput,
  ScrewPuzzleRunOutput,
} from '../contracts/base-run.ts';
import {
  SelectorModel,
  type SelectorModelError,
  type SelectorProjection,
} from './SelectorModel.ts';
import { ScrewPuzzlePreparationPhase } from './ScrewPuzzlePreparationPhase.ts';
import {
  ScrewPuzzlePostPhase,
  type ScrewPuzzlePostOutput,
} from './ScrewPuzzlePostPhase.ts';

export const SCREW_PUZZLE_GEARBOX_PHASES = Object.freeze([
  'Preparation',
  'Post',
] as const);

export type ScrewPuzzleGearboxRunResult = GearboxResult<
  ScrewPuzzleRunInput,
  ScrewPuzzleRunOutput,
  ScrewPuzzlePostOutput
>;

/** Exactly-two-phase production orchestrator around the pinned game-kit. */
export class ScrewPuzzleGearbox {
  readonly #runtime: Gearbox<
    ScrewPuzzleRunInput,
    ScrewPuzzleRunOutput,
    ScrewPuzzlePostOutput
  >;

  constructor(
    private readonly selector: SelectorModel,
    private readonly preparation: ScrewPuzzlePreparationPhase,
    post: ScrewPuzzlePostPhase,
    events?: EventHub,
  ) {
    this.#runtime = new Gearbox(preparation, post, events);
  }

  openSelector(
    levelIndex: unknown,
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
    return this.selector.open(levelIndex);
  }

  browseSelector(
    projection: unknown,
    direction: 'previous' | 'next',
  ): Result<Readonly<SelectorProjection>, SelectorModelError> {
    return this.selector.browse(projection, direction);
  }

  challenge(
    projection: unknown,
    context: RunContext,
  ): Promise<Result<ScrewPuzzleGearboxRunResult, GearboxError>> {
    if (this.#runtime.running) {
      return Promise.resolve(err({
        code: 'busy',
        message: 'A Gearbox run is already active.',
      }));
    }
    const armed = this.preparation.arm(projection);
    if (!armed.ok) {
      return Promise.resolve(err({
        code: 'phase-failed',
        error: armed.error,
      }));
    }

    // Intentionally no await between arming and the game-kit busy transition.
    return this.#runtime.execute(context);
  }

  get running(): boolean {
    return this.#runtime.running;
  }
}
