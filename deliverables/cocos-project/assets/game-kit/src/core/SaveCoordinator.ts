import type { Logger, StorageService } from '../contracts/services.ts';
import { err, ok, type Result } from './result.ts';

export interface SaveSlot<TState> {
  readonly id: string;
  readonly version: number;
  readonly defaultState: () => TState;
  readonly migrate?: (storedVersion: number, data: unknown) => Result<TState, string>;
}

export function createSaveSlot<TState>(slot: SaveSlot<TState>): SaveSlot<TState> {
  if (!/^[a-z][a-z0-9.-]+$/.test(slot.id)) {
    throw new Error(`Invalid save slot id "${slot.id}".`);
  }
  if (!Number.isInteger(slot.version) || slot.version < 1) {
    throw new Error(`Save slot "${slot.id}" must have a positive integer version.`);
  }
  return Object.freeze(slot);
}

export interface SaveBinding<TState> {
  read(): TState;
  replace(value: TState): Result<void, unknown>;
}

interface StoredEnvelope {
  readonly version: number;
  readonly data: unknown;
}

interface RegisteredSave {
  readonly slot: SaveSlot<unknown>;
  readonly binding: SaveBinding<unknown>;
}

export interface SaveIssue {
  readonly slotId: string;
  readonly operation: 'load' | 'save';
  readonly message: string;
  readonly cause?: unknown;
}

export interface SaveReport {
  readonly succeeded: readonly string[];
  readonly issues: readonly SaveIssue[];
}

export class SaveCoordinator {
  readonly #registrations = new Map<string, RegisteredSave>();

  constructor(
    private readonly storage: StorageService,
    private readonly namespace: string,
    private readonly logger?: Logger,
  ) {}

  register<TState>(slot: SaveSlot<TState>, binding: SaveBinding<TState>): void {
    if (this.#registrations.has(slot.id)) {
      throw new Error(`Save slot "${slot.id}" has already been registered.`);
    }
    this.#registrations.set(slot.id, {
      slot: slot as SaveSlot<unknown>,
      binding: binding as SaveBinding<unknown>,
    });
  }

  async loadAll(): Promise<SaveReport> {
    const succeeded: string[] = [];
    const issues: SaveIssue[] = [];

    for (const registration of this.#registrations.values()) {
      const { slot, binding } = registration;
      try {
        const raw = await this.storage.getItem(this.#key(slot.id));
        const stateResult = raw === null
          ? ok(slot.defaultState())
          : this.#decode(slot, raw);
        if (!stateResult.ok) {
          issues.push({ slotId: slot.id, operation: 'load', message: stateResult.error });
          continue;
        }
        const replaceResult = binding.replace(stateResult.value);
        if (!replaceResult.ok) {
          issues.push({
            slotId: slot.id,
            operation: 'load',
            message: 'Loaded state was rejected by its owner.',
            cause: replaceResult.error,
          });
          continue;
        }
        succeeded.push(slot.id);
      } catch (cause) {
        issues.push({ slotId: slot.id, operation: 'load', message: 'Storage read failed.', cause });
      }
    }

    this.#logIssues(issues);
    return { succeeded, issues };
  }

  async saveAll(): Promise<SaveReport> {
    const succeeded: string[] = [];
    const issues: SaveIssue[] = [];

    for (const { slot, binding } of this.#registrations.values()) {
      try {
        const envelope: StoredEnvelope = { version: slot.version, data: binding.read() };
        await this.storage.setItem(this.#key(slot.id), JSON.stringify(envelope));
        succeeded.push(slot.id);
      } catch (cause) {
        issues.push({ slotId: slot.id, operation: 'save', message: 'Storage write failed.', cause });
      }
    }

    this.#logIssues(issues);
    return { succeeded, issues };
  }

  #decode(slot: SaveSlot<unknown>, raw: string): Result<unknown, string> {
    let envelope: StoredEnvelope;
    try {
      envelope = JSON.parse(raw) as StoredEnvelope;
    } catch {
      return err('Stored JSON is invalid.');
    }
    if (!Number.isInteger(envelope.version)) {
      return err('Stored save version is invalid.');
    }
    if (envelope.version === slot.version) {
      return ok(envelope.data);
    }
    if (!slot.migrate) {
      return err(`No migration from version ${envelope.version} to ${slot.version}.`);
    }
    return slot.migrate(envelope.version, envelope.data);
  }

  #key(slotId: string): string {
    return `${this.namespace}.${slotId}`;
  }

  #logIssues(issues: readonly SaveIssue[]): void {
    for (const issue of issues) {
      this.logger?.error('Save operation failed.', { ...issue });
    }
  }
}

