import { err, ok, type Result } from './result.ts';

export interface StateUpdateError {
  readonly label: string;
  readonly message: string;
  readonly cause?: unknown;
}

export interface FeatureStateOptions<TState> {
  readonly clone?: (value: TState) => TState;
  readonly validate?: (value: Readonly<TState>) => Result<void, string>;
}

export type StateListener<TState> = (state: Readonly<TState>) => void;

export class FeatureState<TState> {
  readonly #clone: (value: TState) => TState;
  readonly #validate?: (value: Readonly<TState>) => Result<void, string>;
  readonly #listeners = new Set<StateListener<TState>>();
  #state: TState;

  constructor(initialState: TState, options: FeatureStateOptions<TState> = {}) {
    this.#clone = options.clone ?? defaultClone;
    this.#validate = options.validate;
    this.#state = this.#clone(initialState);
  }

  snapshot(): Readonly<TState> {
    return this.#clone(this.#state);
  }

  query<TResult>(selector: (state: Readonly<TState>) => TResult): TResult {
    return selector(this.#state);
  }

  updateAtomically(label: string, update: (draft: TState) => void): Result<Readonly<TState>, StateUpdateError> {
    const draft = this.#clone(this.#state);
    try {
      update(draft);
      const validation = this.#validate?.(draft);
      if (validation && !validation.ok) {
        return err({ label, message: validation.error });
      }
    } catch (cause) {
      return err({ label, message: 'State update threw before commit.', cause });
    }

    this.#state = draft;
    const snapshot = this.snapshot();
    for (const listener of [...this.#listeners]) {
      listener(snapshot);
    }
    return ok(snapshot);
  }

  replaceFromPersistence(state: TState): Result<void, StateUpdateError> {
    const candidate = this.#clone(state);
    const validation = this.#validate?.(candidate);
    if (validation && !validation.ok) {
      return err({ label: 'load', message: validation.error });
    }
    this.#state = candidate;
    return ok(undefined);
  }

  subscribe(listener: StateListener<TState>): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
}

function defaultClone<T>(value: T): T {
  return structuredClone(value);
}

