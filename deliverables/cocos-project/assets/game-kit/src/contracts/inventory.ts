import type { Result } from '../core/result.ts';
import { createCapabilityToken } from '../core/tokens.ts';

export type CurrencyId = string & { readonly __brand: 'CurrencyId' };
export type ItemId = string & { readonly __brand: 'ItemId' };

export function currencyId(value: string): CurrencyId {
  return valueId(value, 'CurrencyId') as CurrencyId;
}

export function itemId(value: string): ItemId {
  return valueId(value, 'ItemId') as ItemId;
}

function valueId(value: string, name: string): string {
  const normalized = value.trim();
  if (!/^[a-z][a-z0-9._-]+$/.test(normalized)) {
    throw new Error(`${name} "${value}" is invalid.`);
  }
  return normalized;
}

export interface RewardBundle {
  readonly currencies?: readonly Readonly<{ id: CurrencyId; amount: number }>[];
  readonly items?: readonly Readonly<{ id: ItemId; quantity: number }>[];
}

export interface GrantContext {
  readonly idempotencyKey: string;
  readonly source: string;
}

export interface InventoryReceipt {
  readonly transactionId: string;
  readonly idempotencyKey: string;
  readonly granted: RewardBundle;
  readonly replayed: boolean;
}

export interface InventoryError {
  readonly code: 'invalid-bundle' | 'capacity' | 'state-error';
  readonly message: string;
}

export interface InventoryCapability {
  getCurrency(id: CurrencyId): number;
  getItemCount(id: ItemId): number;
  grant(bundle: RewardBundle, context: GrantContext): Promise<Result<InventoryReceipt, InventoryError>>;
}

export const INVENTORY_CAPABILITY = createCapabilityToken<InventoryCapability>('inventory');

