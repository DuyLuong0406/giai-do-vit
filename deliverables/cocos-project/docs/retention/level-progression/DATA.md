# Level progression - private state and persistence

## Ownership and state

`retention-level-progression-agent` owns one private session value:

```ts
type SessionLevelProgressionState =
  | Readonly<{
      kind: 'in-progress';
      currentPlayableLevelIndex: ConfiguredLevelIndex;
    }>
  | Readonly<{
      kind: 'catalog-completed';
    }>;
```

This union is a session-domain model, not a persistence schema. It has no
schema version, slot ID, raw cursor, command ledger or timestamps. No caller
receives a mutable reference to it.

## Explicit fixture boundary

Construction requires an unknown fixture value plus an injected canonical
`LevelCatalogCapability`.

Validation is exact:

1. `in-progress` contains only `kind` and
   `currentPlayableLevelIndex`;
2. the current index must be proven configured by the Neutral catalog-backed
   validator;
3. `catalog-completed` contains only `kind`;
4. missing, malformed, extra-field and unconfigured fixtures fail before a
   capability exists; and
5. accepted values are copied and frozen.

There is no no-argument constructor and no fallback to index `0`. Fresh-player
initialization remains a separate unapproved product/persistence decision.

## Projection invariants

For an in-progress current index `n`:

```text
configured index < n  -> completed
configured index = n  -> playable
configured index > n  -> locked
```

For `catalog-completed`, every configured index is `completed`. The public
query result contains exactly `kind` and `levelIndex`; it exposes neither the
private union nor an aggregate cursor/view.

Scalar-valid values outside the catalog, including `10` and `51`, remain
`level-not-configured`. They cannot enter private session state.

## Atomic session transitions

The command queue serializes all `recordPassedLevel` evaluations. Each queued
operation follows this order without awaiting between state read and commit:

1. validate `runId`, `levelIndex` and exact catalog availability;
2. read the current private state;
3. reject a locked level without a draft;
4. compute `replay`, `advanced` or `catalog-completed` and its next private
   state;
5. validate the canonical Neutral receipt; and
6. replace private state only after receipt validation succeeds.

For two overlapping commands targeting the same current playable index, the
first serialized operation advances or completes it. The second observes that
the level is now completed and returns `replay`. State advances at most once.

This is session-state stability, not durable `runId` idempotency. Reusing the
same `runId` has no special lookup behavior; the value is preserved only in the
individual receipt.

## Stage 1 historical boundary

Stage 1 defines no:

- `SaveBinding`, `SaveCoordinator` call or storage service;
- logical/physical slot, schema version or serialized envelope;
- load, save, retry, recovery or reload behavior;
- legacy `C_Screw` read/parse/write/delete behavior;
- migration or compatibility cursor;
- durable command history, pruning or conflict rule.

Those concerns were intentionally absent from the Stage 1 contract trace.

## Stage 4 production persistence

The Stage 4 owner stores a detached versioned payload through the game-kit
`SaveCoordinator`:

```ts
{ schemaVersion: 1, kind: 'in-progress', currentPlayableLevelIndex: number }
{ schemaVersion: 1, kind: 'catalog-completed' }
```

The save slot is `level-progression` (version `1`). The owner validates exact
shape and catalog membership before `FeatureState.replaceFromPersistence`.
Invalid or unconfigured values leave the existing private state untouched.
Version `0` migration accepts the legacy cursor shape
`{ currentPlayableLevelIndex }` or `{ completed: true }`; unknown versions and
malformed payloads fail closed. Persistence is not a command ledger and does
not revive the old `C_Screw` key.
