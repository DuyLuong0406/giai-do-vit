# Gearbox data contract - selector and pass handoff

## Data chain

Gearbox carries validated immutable facts across this chain:

```text
configured catalog entry
  -> getLevelState result
  -> ephemeral SelectorProjection
  -> final same-index getLevelState result
  -> ScrewPuzzleRunInput
  -> factual ScrewPuzzleRunOutput
  -> ScrewPuzzleCompletedRun
  -> optional recordPassedLevel Result
```

## Selector projection

The headless projection has exactly six top-level groups:

```ts
{
  selectedLevelIndex,
  selectedLevelLabel: { displayNumber },
  boardPreview: { levelId, sourceLayoutId },
  stateKind,
  challengeEnabled,
  arrows: { previousAvailable, nextAvailable }
}
```

`selectedLevelIndex` is catalog-proven. The label and preview facts match the
same entry. `stateKind` is exactly `locked | playable | completed` and its
`levelIndex` must match the selection. The Project meaning of `completed` is
completed-replayable. Every nested object and the projection itself are frozen.

No projection becomes the progression owner's private state. Browsing returns
a new projection and leaves the prior value unchanged.

## Base input and completion

After the final authorization query, Preparation creates the immutable Base
input with exactly:

```ts
{
  levelIndex,
  randomSeed
}
```

Base success remains the factual six-group output. Cancellation and error are
typed alternatives with no normal output.

Preparation creates the completed envelope with exactly:

```ts
{
  runId,
  input,
  output,
  startedAtMs,
  endedAtMs
}
```

Post revalidates this complete shape against the same verified context.

## Passed-level command result

Only a canonical factual pass produces:

```text
recordPassedLevel(runId, levelIndex)
  -> Result<RecordPassedLevelReceipt, LevelProgressionCommandError>
```

Post surfaces that exact result. A canonical failure has `null` for the
headless trace's passed-level observation and issues no command. The result is
not converted into Gearbox-owned state.

## Ownership table

| Value | Creator/owner | Gearbox use | Mutation |
| --- | --- | --- | --- |
| catalog summary and availability | Neutral catalog boundary | validate selection and bindings | none |
| per-level state | progression capability | render projection and authorize Challenge | none |
| selector projection | Preparation | browse/display context | none |
| Base input | Preparation | one Base call | none |
| factual output | Base | envelope validation and Post interpretation | none |
| completed envelope | Preparation/Neutral validator | sole Post input | none |
| passed-level receipt/error | progression capability | surface exact command result | none |

This headless correction defines no additional production subsystem or mutable
cross-layer state.
