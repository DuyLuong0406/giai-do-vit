# Data ownership and communication

## Data is the backbone, not a shared mutable bag

Every feature creates a private `FeatureState<T>`. Only the owning feature keeps the state reference. Other modules see typed queries and commands exposed by a capability interface.

`FeatureState.updateAtomically()` clones, applies, validates and commits one feature's state. If the updater throws or validation fails, the previous state remains unchanged.

## Communication channels

### Query

A synchronous, side-effect-free method returning a typed view.

```ts
interface InventoryCapability {
  getCurrency(id: CurrencyId): number;
}
```

### Command

A method that asks the owner to change its state and returns a typed result.

```ts
grant(bundle, context): Promise<Result<InventoryReceipt, InventoryError>>;
```

Use commands for anything whose success changes the caller's next action.

### Event

A post-commit notification. Event handlers must not be required for the initiating command to be correct. Delivery is synchronous, registration ordered and failure-isolated; handlers should be short.

```ts
events.publish(BATTLE_PASS_TIER_CLAIMED, { seasonId, tier });
```

Do not publish per-frame gameplay messages through `EventHub`.

## Where shared interfaces live

If feature A calls feature B, put the interface and exported token in a neutral `contracts` folder. Both features depend on that contract. Neither imports the other's concrete class.

The contract travels with the capability's meaning. A game that does not implement it may register a Null implementation or resolve it optionally with an explicit fallback.

## Strings

Raw strings are not allowed for capability or event lookup. Symbols hide identity behind typed exported constants.

Strings remain valid where data must be serialized or configured:

- item/currency IDs;
- save slot IDs;
- analytics names;
- audio/VFX cues;
- ad placements.

Wrap these values with branded factories or export constants from the owning module. Validate them at startup.

## Claim and reward flow

```mermaid
sequenceDiagram
    participant BP as BattlePass
    participant R as RewardGrantService
    participant I as InventoryCapability
    BP->>BP: Check eligibility in owned state
    BP->>R: grant(bundle, idempotencyKey)
    R->>I: grant(bundle, context)
    I->>I: Atomic grant + receipt ledger
    I-->>R: Result<Receipt>
    R-->>BP: Result<Receipt>
    alt success
      BP->>BP: Mark tier claimed
      BP-->>BP: Publish notification event
    else failure
      BP->>BP: Leave claim state unchanged
    end
```

The inventory owner performs the idempotent grant. If the game stops after granting but before marking the tier, retrying the same key returns the previous receipt without duplicating value.

`RewardGrantService` grants player value only. Unlocking a feature, changing a quest or starting a timer uses that domain's own typed command.

## Persistence

Each owner exports a typed `SaveSlot<T>` with a stable ID and schema version. `SaveCoordinator` handles storage I/O and migration dispatch; it does not interpret feature data.

Local storage is the initial backend. A later server implementation can replace `StorageService` without changing feature state contracts.

