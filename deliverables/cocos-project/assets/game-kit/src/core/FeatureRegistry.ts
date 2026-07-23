import type { Logger } from '../contracts/services.ts';
import type { CapabilityToken } from './tokens.ts';

export class MissingCapabilityError extends Error {
  constructor(readonly capabilityName: string) {
    super(`Capability "${capabilityName}" has not been registered.`);
    this.name = 'MissingCapabilityError';
  }
}

export class FeatureRegistry {
  readonly #implementations = new Map<symbol, unknown>();
  readonly #missingOptionalLogs = new Set<symbol>();
  #sealed = false;

  constructor(private readonly logger?: Logger) {}

  register<T>(token: CapabilityToken<T>, implementation: T): void {
    if (this.#sealed) {
      throw new Error('FeatureRegistry is sealed. Register capabilities only during bootstrap.');
    }
    if (this.#implementations.has(token.key)) {
      throw new Error(`Capability "${token.debugName}" has already been registered.`);
    }
    this.#implementations.set(token.key, implementation);
  }

  resolveRequired<T>(token: CapabilityToken<T>): T {
    if (!this.#implementations.has(token.key)) {
      throw new MissingCapabilityError(token.debugName);
    }
    return this.#implementations.get(token.key) as T;
  }

  resolveOptional<T>(token: CapabilityToken<T>, fallback: T): T {
    if (this.#implementations.has(token.key)) {
      return this.#implementations.get(token.key) as T;
    }
    if (!this.#missingOptionalLogs.has(token.key)) {
      this.#missingOptionalLogs.add(token.key);
      this.logger?.warn('Optional capability is not implemented; using fallback.', {
        capability: token.debugName,
      });
    }
    return fallback;
  }

  has<T>(token: CapabilityToken<T>): boolean {
    return this.#implementations.has(token.key);
  }

  seal(): void {
    this.#sealed = true;
  }

  get sealed(): boolean {
    return this.#sealed;
  }
}

