import {
  FeatureState,
  err,
  ok,
  type CurrencyId,
  type GrantContext,
  type IdGenerator,
  type InventoryCapability,
  type InventoryError,
  type InventoryReceipt,
  type ItemId,
  type Result,
  type RewardBundle,
} from '../../../../assets/game-kit/src/index.ts';

interface InventoryState {
  currencies: Record<string, number>;
  items: Record<string, number>;
  receipts: Record<string, InventoryReceipt>;
}

export class InventoryFeature implements InventoryCapability {
  readonly #state = new FeatureState<InventoryState>({
    currencies: {},
    items: {},
    receipts: {},
  });

  constructor(private readonly ids: IdGenerator) {}

  getCurrency(id: CurrencyId): number {
    return this.#state.query((state) => state.currencies[id] ?? 0);
  }

  getItemCount(id: ItemId): number {
    return this.#state.query((state) => state.items[id] ?? 0);
  }

  async grant(
    bundle: RewardBundle,
    context: GrantContext,
  ): Promise<Result<InventoryReceipt, InventoryError>> {
    const existing = this.#state.query((state) => state.receipts[context.idempotencyKey]);
    if (existing) {
      return ok({ ...existing, replayed: true });
    }

    const receipt: InventoryReceipt = {
      transactionId: this.ids.nextId('inventory'),
      idempotencyKey: context.idempotencyKey,
      granted: structuredClone(bundle),
      replayed: false,
    };

    const update = this.#state.updateAtomically('inventory.grant', (draft) => {
      for (const currency of bundle.currencies ?? []) {
        draft.currencies[currency.id] = (draft.currencies[currency.id] ?? 0) + currency.amount;
      }
      for (const item of bundle.items ?? []) {
        draft.items[item.id] = (draft.items[item.id] ?? 0) + item.quantity;
      }
      draft.receipts[context.idempotencyKey] = receipt;
    });

    if (!update.ok) {
      return err({ code: 'state-error', message: update.error.message });
    }
    return ok(receipt);
  }

  snapshot(): Readonly<InventoryState> {
    return this.#state.snapshot();
  }
}

