# Level progression - data and persistence

## Ownership

`retention-level-progression-agent` owns this feature's private state, validation, save binding and legacy-import policy. No caller receives a mutable state reference. Callers receive neutral readonly views and command results from [level-progression.ts](../../../assets/app/contracts/level-progression.ts).

## Version 1 private state

The `SaveCoordinator` envelope carries the version, so the feature data does not duplicate a schema-version field.

```ts
interface LevelProgressionStateV1 {
  highestUnlockedLevelIndex: LevelIndex;
  commandLedger: PassedLevelCommandRecordV1[];
}

interface PassedLevelCommandRecordV1 {
  receipt: RecordPassedLevelReceipt;
}
```

The persisted ledger is an array, not a JSON object keyed by an unrestricted `runId`. This avoids prototype-key ambiguity and keeps the serialized shape deterministic. Runtime lookup may derive a private `Map`, but only the validated array is saved. The receipt already contains `runId`, `levelIndex`, effect, first-clear fact and previous/current frontier.

Default state:

```json
{
  "highestUnlockedLevelIndex": 0,
  "commandLedger": []
}
```

## State invariants

1. `highestUnlockedLevelIndex` and every receipt index pass the neutral `LevelIndex` validation.
2. Every `runId` passes neutral `RunId` validation and appears at most once in the ledger.
3. An `advanced` receipt has `firstClear: true`, `levelIndex = previousHighestUnlockedLevelIndex`, and `currentHighestUnlockedLevelIndex = levelIndex + 1`.
4. A `replay` receipt has `firstClear: false`, `levelIndex < previousHighestUnlockedLevelIndex`, and equal previous/current frontier values.
5. The current state frontier is greater than or equal to every stored receipt's current frontier.
6. Receipt facts are immutable after commit. A duplicate retry returns the stored receipt.
7. V1 performs no silent ledger pruning because duplicate/conflict behavior must survive reload. A future retention policy is a schema change.

The owner uses `FeatureState.updateAtomically()` for a new command. Validation occurs on the draft before one commit; no await or external call may occur between ledger lookup and commit. `replaceFromPersistence()` accepts only a fully validated v1 candidate.

## Public save identity

- Neutral logical slot ID: `giai-do-vit.level-progression`.
- Slot version: `1`.
- Constants: `LEVEL_PROGRESSION_SAVE_SLOT_ID` and `LEVEL_PROGRESSION_SAVE_SLOT_VERSION` from the neutral contract.

The logical slot ID is also the ID reported in `SaveReport`. `SaveCoordinator` constructs its physical storage key as `<integration namespace>.<logical slot ID>`. The integration owner supplies that namespace; this feature must not duplicate the namespace or invent another public slot identity.

The feature provides a `SaveBinding<LevelProgressionStateV1>`:

- `read()` returns a detached, validated state snapshot;
- `replace(value)` validates the complete candidate before replacing owner state;
- invalid stored data returns an error and is never partially applied.

## One-time legacy bootstrap

The legacy key is the literal, unnamespaced reference key `C_Screw`. It is not a v0 `SaveCoordinator` envelope. `SaveSlot.migrate()` can migrate older envelopes but cannot read a separate raw key, so legacy import is an explicit feature-owned bootstrap around the save boundary with injected storage access and integration-resolved physical slot key.

The bootstrap sequence is:

1. Read and decode the versioned physical slot.
2. If it contains a valid v1 envelope and valid feature state, load it and do not read `C_Screw`.
3. If no valid v1 slot exists, read `C_Screw` once.
4. First apply ECMAScript semantics equivalent to `parseInt(value) || 0` with no radix argument. This preserves whitespace/sign handling, decimal or hexadecimal recognition and numeric prefixes such as `"12abc" -> 12`.
5. Validate the parsed result as a neutral `LevelIndex`.
6. Missing, empty, nonnumeric, parsed `NaN`, parsed zero and negative zero resolve to `0` as in the reference.
7. Every non-negative safe parsed integer is preserved without a product clamp, including `51`.
8. A negative parsed value reports `invalid-legacy-state` and deliberately falls back to `0`. This policy is proposed and remains pending developer Gate 1 approval.
9. A non-finite or unsafe parsed value cannot form a neutral `LevelIndex`; report `invalid-legacy-state` and fall back to `0` rather than clamp or persist imprecise state.
10. Install `{ highestUnlockedLevelIndex: importedIndex, commandLedger: [] }` in owner state and save the v1 slot.
11. Treat migration as complete only when the save report confirms the public slot succeeded with no matching save issue.

The existence of a valid persisted v1 slot is the completion marker. After successful persistence, later boots never read or delete `C_Screw`. If persistence fails, migration is not complete; surface a retryable issue and repeat the bootstrap on retry or next boot. The raw legacy value remains untouched so failure is recoverable.

## Invalid versioned data

An absent, malformed, wrong-version or owner-invalid v1 slot is not accepted as state. The bootstrap records a diagnostic issue, then follows the legacy path. If legacy data is also absent/invalid, it imports the reference-compatible default `0` and attempts to persist a clean v1 slot.

Envelope-version migration after v1 is separate from raw-key import and must be added through an explicit schema migration. It must never cause a successfully persisted v1 profile to reread `C_Screw`.

## Command/save transaction boundary

`recordPassedLevel()` atomically commits the private frontier/ledger in memory and returns the neutral required-save descriptor. It does not call storage. Post calls `SaveCoordinator.saveAll()` and verifies the named slot using `didSaveRequiredLevelProgression()`.

Every successful new command and identical duplicate retry requires save. If save fails, the in-memory commit remains available; retrying the same command returns its original receipt as `duplicate` and safely requests save again. No platform handoff or player-success route may occur before the required save succeeds.
