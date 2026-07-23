# Level progression - independent session contract

## Authority and shared boundary

The canonical shared interface is owned by Neutral in
`assets/app/contracts/level-progression.ts`. This feature consumes that file
directly and defines no parallel shipping interface.

The public token remains `LEVEL_PROGRESSION`
(`giai-do-vit.level-progression`). Its surface is exactly:

```ts
interface LevelProgressionCapability {
  getLevelState(
    levelIndex: LevelIndex,
  ): Result<LevelProgressionLevelState, LevelProgressionQueryError>;

  recordPassedLevel(
    runId: RunId,
    levelIndex: LevelIndex,
  ): Promise<Result<RecordPassedLevelReceipt,
                    LevelProgressionCommandError>>;
}
```

Neutral owns the token, types, runtime validators and exact catalog proof.
This feature owns the private session state and transition implementation.

## Query contract

`getLevelState()` first calls `validateGetLevelStateInput()` against the
injected canonical catalog. It then projects one exact state:

```ts
{ kind: 'locked',    levelIndex: ConfiguredLevelIndex }
{ kind: 'playable',  levelIndex: ConfiguredLevelIndex }
{ kind: 'completed', levelIndex: ConfiguredLevelIndex }
```

Neutral `completed` is the Project's `completed-replayable` meaning. It is not
a launch terminal. The query is synchronous and side-effect free, and its
result is passed through `validateLevelProgressionLevelState()` so the returned
object is detached, frozen and has exactly two own keys.

There is no aggregate `getView()`, public frontier, raw cursor or default
selection query.

## Passed-level command contract

`recordPassedLevel()` is a critical command. The contract model queues calls
and evaluates each command serially:

1. `validateRecordPassedLevelInput()` validates `runId`, scalar index and exact
   configured availability;
2. a configured index greater than the current playable index returns
   `level-locked` with no mutation;
3. a completed index returns `replay` and preserves state;
4. current playable `0..8` returns `advanced` and changes the private current
   index to the exact next configured index;
5. current playable `9` returns `catalog-completed` and changes the private
   state to catalog-completed; and
6. the candidate receipt passes `validateRecordPassedLevelReceipt()` before
   the private state replacement commits.

The receipt contains exactly `effect`, `runId`, and `levelIndex`. It contains no
next index, owner-state snapshot, save requirement or reward. Consumers must
query the capability again to observe the resulting per-level states.

`runId` is correlation only. This feature does not look it up, reject reuse,
return a stored receipt or persist it. If the same level is submitted again
after an advance, current session state makes that call a `replay`.

## Concurrency and Stage 4 runtime rule

Overlapping commands share one private serialization tail. The queue orders
state read, transition selection, receipt validation and commit as one critical
section. It performs no external I/O and awaits no event inside that section.

Consequently, overlapping calls for one current playable level cannot both
return `advanced` or both return `catalog-completed`: the first changes state
and the next observes `completed` and returns `replay`.

The production owner preserves this behavior with the game-kit
`FeatureState.updateAtomically` primitive. It serializes commands on one
private promise tail, validates the candidate receipt before committing and
publishes `LEVEL_PROGRESSION_CHANGED` only after a successful commit. Event
delivery is post-commit and informational; handlers cannot roll back a pass.

Stage 1 deliberately omitted persistence. Stage 4 adds only the version-1
`level-progression` SaveCoordinator slot and version-0 legacy migration; the
neutral capability surface remains exactly two methods.

## Typed error behavior

The feature returns the existing Neutral errors:

- `invalid-level-progression-query` for invalid query input;
- `invalid-record-passed-level-command` for invalid positional command input;
- `level-not-configured` for every absent catalog index;
- `level-locked` for a configured future level;
- `level-progression-contract-error` for catalog/provider, state-shape or
  receipt invariant failures.

Every error path preserves the prior private state and returns no receipt.
Exceptions from catalog providers are converted by the Neutral validators.

## Dependency and isolation boundary

Required dependencies are only:

- `LevelCatalogCapability`;
- Neutral level/run scalar factories and progression validators;
- Neutral `Result`; and
- an explicit session fixture supplied before initialization.

The model has no concrete Base or Gearbox dependency. It does not validate a
Base envelope; future Gearbox Post owns canonical-pass validation and is the
only authorized command caller.

Forbidden Stage 1 dependencies and exports include storage, save coordination,
slot/schema/version, migration, `C_Screw`, raw cursor, command ledger, durable
deduplication, EventHub, first-clear handoff, reward/economy/`X2`, selector UI,
navigation, Cocos scenes, production Lab and platform services.
