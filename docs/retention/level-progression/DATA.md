# Level progression - finite data and persistence

## Ownership and schema identity

`retention-level-progression-agent` owns the private state, validation, save
binding and legacy bootstrap. No caller receives a mutable state or raw cursor.
The `SaveCoordinator` envelope carries schema version, so feature data does not
duplicate it.

- Logical slot ID: `giai-do-vit.level-progression`.
- Slot version: `1`.
- Version `2` is intentionally not created: no progression runtime or persisted
  v1 release has shipped in this project, so a v2 migration would be fictional.

## Private version-1 state

```ts
interface LevelProgressionStateV1 {
  progressionCursor: LevelIndex;
  commandLedger: PassedLevelCommandRecordV1[];
}

interface PassedLevelCommandRecordV1 {
  receipt: RecordPassedLevelReceipt;
  progressionCursorBefore: LevelIndex;
  progressionCursorAfter: LevelIndex;
}
```

The ledger is a deterministic array rather than an object keyed by arbitrary
`runId`. A private runtime `Map` may accelerate lookup, but only the validated
array is persisted. Default state is:

```json
{
  "progressionCursor": 0,
  "commandLedger": []
}
```

## State invariants

1. `progressionCursor` and both cursor facts in every record are non-negative
   safe `LevelIndex` values. Raw values above `9` remain valid private data.
2. Every receipt level is exactly configured index `0..9`; no ledger record may
   create level `10`.
3. Every valid `RunId` appears once at most.
4. `advanced` is valid only for level `0..8`, has
   `newlyUnlockedLevelIndex = levelIndex + 1` in `1..9`, and moves the private
   cursor from the cleared level to that new index.
5. `catalog-completed` is valid only for level `9`, has no newly unlocked field,
   and moves cursor `9 -> 10`.
6. `replay` leaves the cursor unchanged. It is valid for an earlier configured
   level while cursor is `0..9`, or any configured level when cursor is `>=10`.
7. Record `progressionCursorBefore` equals the preceding record's cursor-after;
   state cursor equals the final record's cursor-after. An empty ledger may
   begin with any validated imported cursor.
8. Receipts are immutable after commit. An exact retry returns the stored
   receipt; the ledger is not silently pruned in v1.

The future implementation must use `FeatureState.updateAtomically()` and may not
await I/O between ledger lookup, draft validation and commit.

## Public projection

The neutral public view is derived, detached and frozen:

```text
cursor 0..9  -> highestPlayableUnlockedLevelIndex = cursor,
                campaignStatus = in-progress
cursor >= 10 -> highestPlayableUnlockedLevelIndex = 9,
                campaignStatus = catalog-completed
```

Raw compatible values `10`, `12`, `16` and `51` are preserved exactly. They are
never clamped in private state, exposed publicly or used to manufacture catalog
entries. The per-level query accepts only exact configured indices `0..9`.

## Save binding and command boundary

The feature-owned `SaveBinding<LevelProgressionStateV1>` returns detached state
and rejects a partial or invalid replacement before mutation. The logical slot
ID is also the `SaveReport` ID; integration alone owns the physical namespace.

`recordPassedLevel()` commits state in memory and returns a required-save
descriptor. It never calls storage. Gearbox Post calls
`SaveCoordinator.saveAll()` after command success and verifies the named slot.
Committed `advanced`, `catalog-completed`, `replay` and exact duplicates all
require save. Conflict, locked, not-configured, malformed and deferred-policy
results carry no save requirement.

If save fails after a commit, the in-memory record remains. Retrying the same
run/level returns the exact receipt as `duplicate` and requires save again.

## One-time raw `C_Screw` bootstrap

`C_Screw` is a separate unnamespaced raw key, not a v0 envelope. The safe
bootstrap sequence is:

1. Read and validate the versioned v1 slot.
2. If valid, install it and do not read `C_Screw`.
3. Otherwise read `C_Screw` once and first apply no-radix JavaScript semantics
   equivalent to `parseInt(value) || 0`.
4. Missing, empty, nonnumeric, parsed `NaN`, zero and negative zero become `0`.
5. Preserve every non-negative safe parsed integer, including `10`, `12`, `16`
   and `51`, as the private cursor; install an empty ledger and request v1 save.
6. For a negative, unsafe or non-finite truthy parsed result, return typed
   `legacy-policy-deferred` and stop.

The deferred branch has an exact zero-effect guarantee:

```text
owner state install = 0
versioned slot write = 0
raw C_Screw write = 0
raw C_Screw delete = 0
ready capability = false
```

It does not silently fall back to `0`, clamp, preserve as usable state or assign
product meaning. The original raw value remains recoverable. This fail-closed
defer must be recorded by the project owner before task completion.

For a safe import, migration is complete only after the v1 slot save succeeds.
The raw key is never mutated or deleted. A failed save is retryable and cannot
expose a ready profile as durably migrated.

## Invalid versioned data and future migration

Absent, malformed, wrong-version or owner-invalid v1 data is never partially
installed. It records a diagnostic and proceeds to the raw bootstrap boundary.
A future envelope/schema migration requires a separate approved version change;
this Stage 1 correction neither invents v2 nor rewrites historical user data.
