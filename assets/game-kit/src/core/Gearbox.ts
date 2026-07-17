import type { EventHub } from './EventHub.ts';
import { err, ok, type Result } from './result.ts';
import { createEventToken } from './tokens.ts';

export interface RunContext {
  readonly requestedAtMs: number;
  readonly source: string;
}

export interface BaseLayer<TInput, TOutput> {
  run(input: Readonly<TInput>): Promise<Result<TOutput, BaseRunError>>;
}

export interface BaseRunError {
  readonly code: 'cancelled' | 'invalid-input' | 'runtime-error';
  readonly message: string;
  readonly cause?: unknown;
}

export interface CompletedRun<TInput, TOutput> {
  readonly runId: string;
  readonly input: Readonly<TInput>;
  readonly output: Readonly<TOutput>;
  readonly startedAtMs: number;
  readonly endedAtMs: number;
}

export interface PreparationPhase<TInput, TOutput> {
  execute(context: RunContext): Promise<Result<CompletedRun<TInput, TOutput>, PhaseError>>;
}

export interface PostPhase<TInput, TOutput, TPostOutput> {
  execute(run: CompletedRun<TInput, TOutput>): Promise<Result<TPostOutput, PhaseError>>;
}

export interface PhaseError {
  readonly phase: 'preparation' | 'post';
  readonly code: string;
  readonly message: string;
  readonly cause?: unknown;
}

export type GearboxError =
  | { readonly code: 'busy'; readonly message: string }
  | { readonly code: 'phase-failed'; readonly error: PhaseError };

export interface GearboxResult<TInput, TOutput, TPostOutput> {
  readonly run: CompletedRun<TInput, TOutput>;
  readonly post: TPostOutput;
}

export interface GearboxCompletedEvent {
  readonly runId: string;
  readonly startedAtMs: number;
  readonly endedAtMs: number;
}

export const GEARBOX_COMPLETED = createEventToken<GearboxCompletedEvent>('gearbox.completed');

export class Gearbox<TInput, TOutput, TPostOutput> {
  #running = false;

  constructor(
    private readonly preparation: PreparationPhase<TInput, TOutput>,
    private readonly post: PostPhase<TInput, TOutput, TPostOutput>,
    private readonly events?: EventHub,
  ) {}

  async execute(
    context: RunContext,
  ): Promise<Result<GearboxResult<TInput, TOutput, TPostOutput>, GearboxError>> {
    if (this.#running) {
      return err({ code: 'busy', message: 'A Gearbox run is already active.' });
    }

    this.#running = true;
    try {
      const preparedRun = await this.preparation.execute(context);
      if (!preparedRun.ok) {
        return err({ code: 'phase-failed', error: preparedRun.error });
      }

      const postResult = await this.post.execute(preparedRun.value);
      if (!postResult.ok) {
        return err({ code: 'phase-failed', error: postResult.error });
      }

      this.events?.publish(GEARBOX_COMPLETED, {
        runId: preparedRun.value.runId,
        startedAtMs: preparedRun.value.startedAtMs,
        endedAtMs: preparedRun.value.endedAtMs,
      });
      return ok({ run: preparedRun.value, post: postResult.value });
    } finally {
      this.#running = false;
    }
  }

  get running(): boolean {
    return this.#running;
  }
}

