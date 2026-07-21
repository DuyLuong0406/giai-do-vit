# Gearbox flow - selector and progression correction

## Authority and outcome

This headless Stage 1 contract is owned by corrective task
`stage1-correct-selector-progression-flow` and accepted request
`stage1-selector-challenge-gearbox-contract-20260721`.

The expected end state is a finite selector whose locked state cannot start
Base, whose playable and completed states are re-queried before Base, and whose
canonical passed completion is the only path to `recordPassedLevel`. Gate 1 and
Stage 2 remain closed.

## Exactly two phases

```mermaid
flowchart LR
    S["Configured selector"] --> P["Preparation"]
    P -->|"eligible after final query"| B["Base"]
    B -->|"canonical five-key envelope"| O["Post"]
    O -->|"canonical pass only"| C["recordPassedLevel"]
    P -->|"locked or invalid"| X["stop"]
    B -->|"cancel, error, or invalid output"| X
    O -->|"failure or invalid envelope"| X
```

The Gearbox phase list is exactly:

1. Preparation
2. Post

Base is the independent run boundary between the phases, not a third phase.

## Preparation sequence

1. Resolve the selected index against the canonical ten-entry catalog.
2. Call `getLevelState(selectedLevelIndex)` and validate an exact same-index
   state.
3. Build an ephemeral selector projection for the label binding, preview
   binding, available arrows, state and Challenge enablement.
4. Browse only to an adjacent configured entry. Browsing queries the new entry
   but never calls Base.
5. Treat `locked` as disabled. A disabled Challenge attempt stops immediately.
6. For an enabled `playable` or `completed` projection, call
   `getLevelState` again for the same selected index when Challenge is invoked.
7. Stop if that final result is locked, a typed error, malformed, mismatched or
   no longer configured.
8. Only a validated same-index `playable` or `completed` result may create the
   immutable two-key `{ levelIndex, randomSeed }` input and call Base once.
9. A successful factual output is wrapped only in the canonical five-key
   completed envelope for Post.

The Neutral state `completed` carries the Project meaning
`completed-replayable`; it remains eligible after the final query.

## Post sequence

1. Revalidate the candidate through the canonical completed-envelope factory.
2. Reject every missing, extra, mismatched or invalid fact before phase entry.
3. Preserve the validated envelope and factual output.
4. For `failed / temporary-tray-settled-full`, return without a progression
   command.
5. For `passed / board-cleared`, call
   `recordPassedLevel(envelope.runId, envelope.input.levelIndex)` exactly once.
6. Surface that exact typed command `Result`, whether receipt or error.

Post does not query or mutate progression state. The progression owner
interprets `advanced`, `catalog-completed` and `replay` receipts.

## Required boundary traces

| Trace | State queries | Base calls | Passed-level commands |
| --- | ---: | ---: | ---: |
| browse `5 -> 6`, where `6` is locked | one per displayed entry | 0 | 0 |
| invoke disabled locked Challenge | display query only | 0 | 0 |
| displayed playable `5`, final query becomes locked | display + final | 0 | 0 |
| final query returns typed error or malformed/mismatched state | display + final | 0 | 0 |
| unconfigured index | catalog rejection | 0 | 0 |
| playable `5` remains playable | display + final | 1 | post-dependent |
| completed `0` remains completed | display + final | 1 | post-dependent |
| canonical pass | already completed | already completed | 1 |
| canonical failure | already completed | already completed | 0 |
| cancel, Base error, invalid output or forged envelope | stops before valid Post pass | 0 or 1 | 0 |

Executable evidence is
[`finite-contract-traces.test.ts`](../../test/gearbox/stage1/finite-contract-traces.test.ts).
This slice adds no production presentation or gameplay implementation.
