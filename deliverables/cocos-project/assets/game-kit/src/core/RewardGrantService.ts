import type {
  GrantContext,
  InventoryCapability,
  InventoryError,
  InventoryReceipt,
  RewardBundle,
} from '../contracts/inventory.ts';
import { err, type Result } from './result.ts';

export interface RewardGrantRequest {
  readonly bundle: RewardBundle;
  readonly context: GrantContext;
}

export class RewardGrantService {
  constructor(private readonly inventory: InventoryCapability) {}

  async grant(
    request: RewardGrantRequest,
  ): Promise<Result<InventoryReceipt, InventoryError>> {
    const validationError = validateBundle(request.bundle);
    if (validationError) {
      return err({ code: 'invalid-bundle', message: validationError });
    }
    if (!request.context.idempotencyKey.trim()) {
      return err({ code: 'invalid-bundle', message: 'Idempotency key is required.' });
    }
    return this.inventory.grant(request.bundle, request.context);
  }
}

function validateBundle(bundle: RewardBundle): string | null {
  const currencies = bundle.currencies ?? [];
  const items = bundle.items ?? [];
  if (currencies.length === 0 && items.length === 0) {
    return 'Reward bundle must contain at least one value.';
  }
  if (currencies.some((entry) => !Number.isFinite(entry.amount) || entry.amount <= 0)) {
    return 'Currency amounts must be positive finite numbers.';
  }
  if (items.some((entry) => !Number.isInteger(entry.quantity) || entry.quantity <= 0)) {
    return 'Item quantities must be positive integers.';
  }
  return null;
}

