# Level progression - runtime design

## Classification and phase

- Feature ID: `level-progression`.
- Classification: `simple` retention feature.
- Active task: `stage4-implement-level-progression-runtime`.
- Presentation: headless owner runtime; selector presentation remains Gearbox-owned.

The feature owns one private progression state for the ten configured catalog
entries (`0..9`). It runs independently without Base or Gearbox and exposes the
neutral `LevelProgressionCapability` only to injected callers.

## Player meaning

For an in-progress current index `n`, indices below `n` are completed and
replayable, `n` is playable, and indices above `n` are locked. A completed
catalog marks every configured index completed and never creates index `10`.

Passing the current level advances one configured entry (or completes the
catalog at the final configured entry). Passing a completed entry returns
`replay`; locked, invalid and unconfigured commands return typed errors without
mutation. Overlapping commands are serialized so one pass can advance at most
once. `runId` remains correlation-only and is not a durable ledger key.

## Runtime lifecycle

The composition root supplies an explicit state fixture or a validated save;
there is no hidden default. `createFreshLevelProgressionState()` is the
explicit index-0 seed helper. The state is copied into `FeatureState` and is
never returned by reference.

`getLevelState(levelIndex)` validates exact catalog availability and returns the
detached frozen `locked | playable | completed` fact. `recordPassedLevel` uses
`FeatureState.updateAtomically` for the transition, validates the neutral
receipt, then publishes `LEVEL_PROGRESSION_CHANGED` after commit. Event delivery
is informational and cannot make a committed command fail.

## Persistence boundary

The owner serializes only its private state through `SaveCoordinator` slot
`level-progression`, version `1`. Version `0` legacy payloads containing either
`currentPlayableLevelIndex` or `{ completed: true }` migrate to the version-1
shape. Corrupt, unconfigured or out-of-range payloads are rejected before
replacement, preserving the previous state. The feature never reads/writes
the superseded `C_Screw` key and owns no reward, wallet, `X2`, UI, navigation,
Base or Gearbox state.

## Acceptance authority

`test/retention/level-progression/stage4/level-progression-feature.test.ts`
owns `RET-S4-LP-001..008`: explicit construction, atomic transitions,
rejection/no mutation, overlap serialization, final completion, persistence,
migration and detached events/outputs. This is logic-only QC; no visual claim
is made here. The later integrated player-visible task remains responsible for
selector and result presentation.

Stage 1 session docs remain historical contract evidence; this runtime adds
only the approved persistence and event boundary.
