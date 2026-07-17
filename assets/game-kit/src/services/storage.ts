import type { StorageService } from '../contracts/services.ts';

export class MemoryStorageService implements StorageService {
  readonly #values = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.#values.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.#values.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.#values.delete(key);
  }
}

export interface StringStorageBridge {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export class BridgeStorageService implements StorageService {
  constructor(private readonly bridge: StringStorageBridge) {}

  async getItem(key: string): Promise<string | null> {
    return this.bridge.get(key);
  }

  async setItem(key: string, value: string): Promise<void> {
    this.bridge.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.bridge.remove(key);
  }
}

