# Gearbox data contract - Stage 3 runtime

## Immutable data chain

```text
canonical catalog entry
  -> exact LevelState
  -> frozen SelectorProjection
  -> final same-index LevelState
  -> exact ScrewPuzzleRunInput
  -> canonical factual ScrewPuzzleRunOutput
  -> authorized ScrewPuzzleCompletedRun
  -> validated RecordPassedLevelReceipt
  -> optional save/event/navigation effects
```

## Selector and Base boundary

The selector projection has exactly six top-level groups:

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

The final authorization creates exact immutable input:

```ts
{ levelIndex, randomSeed }
```

Preparation recreates the canonical output context from the exact catalog,
input and deterministic color-inventory stream. Valid Base success becomes the
exact completed envelope:

```ts
{ runId, input, output, startedAtMs, endedAtMs }
```

No sixth provenance key is added. Process-local provenance is external to the
wire shape in `ScrewPuzzleRunAuthority`'s weak exact-object mapping.

## Post output

Post returns one frozen factual record:

```ts
{
  envelope,
  disposition: 'factual-failure' | 'progression-committed' | 'replay',
  progressionReceipt: RecordPassedLevelReceipt | null,
  committed: boolean,
  persisted: boolean
}
```

`committed` describes the progression command fact. `persisted` describes only
the injected save trace for this invocation. A replay is committed and
`persisted: false` because this invocation deliberately skips save.

Command failures carry explicit certainty:

- `commandCommit: 'not-committed'` for typed command rejection;
- `commandCommit: 'indeterminate'` for throw/malformed result;
- `commandCommit: 'committed'` for an invalid successful receipt.

Failures after a valid advancing receipt report `committed: true` plus the
actual persistence fact. They never imply rollback or recovery.

## Lab data

`GearboxLab` accepts immutable versioned scenarios containing explicit level,
seed and initial progression fixture. It can execute `preparation`, `post` or
`together` against the same production APIs. Each record retains its
`scenarioId`; the deterministic comparison digest excludes only that label and
includes normalized gameplay scenario, mode, selector projection, result and
ordered trace. Thus renamed equivalent scenarios compare equal while different
level/seed facts do not.

## Ownership table

| Value | Owner | Gearbox use | Mutation |
| --- | --- | --- | --- |
| catalog summary/entry | Neutral catalog | projection, bounds, validation context | none |
| per-level state/receipt | progression capability | authorize and interpret command | none |
| selector projection/armed request | Preparation | finite browse and one launch | ephemeral only |
| Base input/output | Base contract | one run and factual handoff | none |
| completed envelope | Neutral factory + Preparation | exact Post input | none |
| envelope authority | Gearbox composition | process-local provenance | weak registration only |
| progression private state | retention feature | accessed only through capability | none directly |
| save trace | injected Stage 3 port | order/failure evidence | no policy ownership |
| event/navigation | injected ports | post-commit observation | no state ownership |

No Stage 3 Gearbox value introduces campaign persistence, UI state, rewards or
Base gameplay policy.
