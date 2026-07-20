# Level progression - contract

## Canonical neutral surface

The executable neutral authority is [level-progression.ts](../../../assets/app/contracts/level-progression.ts) and its normative explanation is [STAGE-1-CONTRACTS.md](../../contracts/STAGE-1-CONTRACTS.md#level-progression-contract). This feature implements those names, fields, result variants, tokens and constants verbatim. It does not create a second public interface.

Public token: `LEVEL_PROGRESSION` (`giai-do-vit.level-progression`).

```ts
interface LevelProgressionCapability {
  getView(): Readonly<LevelProgressionView>;
  isLevelUnlocked(levelIndex: LevelIndex): boolean;
  isFirstClear(levelIndex: LevelIndex): boolean;
  recordPassedLevel(
    runId: RunId,
    levelIndex: LevelIndex,
  ): Promise<Result<RecordPassedLevelResult, LevelProgressionCommandError>>;
}
```

## Queries

| Query | Result | Side effects | Rule |
| --- | --- | --- | --- |
| `getView()` | Frozen/detached `LevelProgressionView` | None | Returns the current highest unlocked index. |
| `isLevelUnlocked(levelIndex)` | `boolean` | None | True when `levelIndex <= highestUnlockedLevelIndex`. |
| `isFirstClear(levelIndex)` | `boolean` | None | UI/trace hint: true only when the index equals the current frontier. It is not authoritative for Post. |

Queries never mutate, save, emit an event, read storage or expose the ledger. Runtime callers must provide a valid neutral `LevelIndex`; invalid external data is rejected before capability invocation by its owning boundary.

## Command algorithm

`recordPassedLevel()` is the only mutation command. The implementation validates runtime values even when TypeScript brands are present and linearizes overlapping calls in invocation order. It performs ledger lookup and `FeatureState.updateAtomically()` without awaiting an external operation between them.

1. If `runId` or `levelIndex` is invalid, return `invalid-command`; state is unchanged.
2. Look up the durable ledger by `runId`.
3. If the run exists with the same level, return the stored receipt with `execution: duplicate`, `ownerStateChanged: false` and the required-save descriptor. Do not mutate again.
4. If the run exists with another level, return `idempotency-conflict` containing original and attempted indices. Do not save or hand off as success.
5. If the level is greater than the current highest unlocked index, return `invalid-command` for `levelIndex`; a caller cannot use this command to skip a locked frontier.
6. If the level equals the frontier, create an `advanced` receipt whose current frontier is exactly `levelIndex + 1`. Validate that result as `LevelIndex`, then atomically update frontier and append the receipt.
7. If the level is lower than the frontier, create a `replay` receipt with unchanged previous/current frontier and atomically append it to the ledger.
8. Return the new receipt with `execution: committed`, `ownerStateChanged: true` and the required-save descriptor.

A state-validation or atomic-update failure returns `state-error` and no draft is committed.

## Result and save semantics

Every success carries:

```ts
save: {
  required: true,
  slotId: LEVEL_PROGRESSION_SAVE_SLOT_ID,
  reason: 'persist-command-ledger-and-frontier'
}
```

This applies to new first clear, new replay and identical duplicate retry. Post cannot infer whether an earlier attempt saved. It calls `SaveCoordinator.saveAll()` and uses `didSaveRequiredLevelProgression()`; command success alone is not completed Post success.

| Command result | Frontier | Ledger this call | First-clear handoff eligibility |
| --- | --- | --- | --- |
| committed `advanced` | `+1` | append | Only after required save succeeds. |
| committed `replay` | unchanged | append | Never. |
| duplicate original `advanced` or `replay` | unchanged | none | Receipt retains its fact; Post still saves. Handoff remains idempotent and only follows an advanced receipt plus successful save. |
| conflict/error | unchanged | none | Never. |

## Required and optional dependencies

Required domain dependencies:

- neutral `LevelIndex`, `RunId`, capability and result types;
- pinned `FeatureState` for private atomic state;
- pinned `SaveSlot`/`SaveBinding` and `SaveCoordinator` report semantics;
- injected storage/bootstrap access for the separate raw `C_Screw` import.

Optional dependency:

- a diagnostic logger/issue sink. Its absence cannot change state semantics.

Forbidden dependencies:

- concrete Base Layer or Gearbox modules;
- selector/result presenters or navigation;
- `FIRST_CLEAR_HANDOFF`, wallet, inventory, reward or portal services;
- a global service locator or raw-string capability lookup.

## Events

Gate 1 defines no public progression `EventToken`. The command `Result` and required `SaveReport` are the critical completion path. `FeatureState` listeners, if used internally by a feature Lab, are not cross-feature events and cannot prove persistence.

Any future public event requires a neutral-contract owner request and may describe only a fact after both the owner commit and required save succeed. No caller may wait for an event to complete the command, save or handoff.

## Failure and retry rules

- `invalid-command`, `idempotency-conflict` and `state-error` are typed command failures.
- Storage/bootstrap failures are persistence issues, not successful command results.
- Save failure is critical and retryable. It does not roll back the in-memory owner commit, manufacture first-clear success or authorize platform handoff.
- Retrying the same run/level is safe because it returns the original durable receipt and requests save again.
- The optional value-`2` platform handoff is outside this feature and cannot mutate or roll back progression.
