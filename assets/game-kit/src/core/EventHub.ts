import type { Logger } from '../contracts/services.ts';
import type { EventToken } from './tokens.ts';

export type EventHandler<TPayload> = (payload: Readonly<TPayload>) => void;
export type Unsubscribe = () => void;

export interface EventDeliveryError {
  readonly eventName: string;
  readonly cause: unknown;
}

export interface EventDeliveryReport {
  readonly delivered: number;
  readonly errors: readonly EventDeliveryError[];
}

export class EventHub {
  readonly #handlers = new Map<symbol, Set<EventHandler<unknown>>>();

  constructor(private readonly logger?: Logger) {}

  subscribe<TPayload>(token: EventToken<TPayload>, handler: EventHandler<TPayload>): Unsubscribe {
    const handlers = this.#handlers.get(token.key) ?? new Set<EventHandler<unknown>>();
    handlers.add(handler as EventHandler<unknown>);
    this.#handlers.set(token.key, handlers);

    return () => {
      handlers.delete(handler as EventHandler<unknown>);
      if (handlers.size === 0) {
        this.#handlers.delete(token.key);
      }
    };
  }

  publish<TPayload>(token: EventToken<TPayload>, payload: Readonly<TPayload>): EventDeliveryReport {
    const handlers = [...(this.#handlers.get(token.key) ?? [])];
    const errors: EventDeliveryError[] = [];

    for (const handler of handlers) {
      try {
        handler(payload);
      } catch (cause) {
        const error = { eventName: token.debugName, cause };
        errors.push(error);
        this.logger?.error('Event handler failed.', error);
      }
    }

    return { delivered: handlers.length - errors.length, errors };
  }

  clear(): void {
    this.#handlers.clear();
  }
}

