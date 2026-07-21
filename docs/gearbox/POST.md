# Post - canonical pass handoff

## Contract

Post is the second and final Gearbox phase. Its input is an unknown candidate
plus the verified context for the completed Base run. Entry requires the
canonical five-key envelope:

1. `runId`
2. `input`
3. `output`
4. `startedAtMs`
5. `endedAtMs`

Missing, extra, hidden or symbol keys; a mismatched input; an invalid factual
output; or unordered timestamps fail at the boundary before any progression
command.

## Ordered algorithm

1. Call `createScrewPuzzleCompletedRun(candidate, verifiedContext)` again at
   the Post boundary.
2. On failure, return the typed envelope error and issue no command.
3. Preserve the validated envelope and six-group factual output.
4. If the factual outcome is `failed / temporary-tray-settled-full`, return the
   envelope with no passed-level result.
5. If the factual outcome is `passed / board-cleared`, call exactly:

   ```ts
   recordPassedLevel(envelope.runId, envelope.input.levelIndex)
   ```

6. Surface the exact returned typed `Result<Receipt, Error>` without replacing
   it with an event or direct state mutation.

## Command boundary

`recordPassedLevel` is Post's sole downstream command. Post performs no
`getLevelState` query and holds no progression state. Receipt effects remain
feature-owned facts:

- `advanced`;
- `catalog-completed`;
- `replay`.

A typed command error is explicit and is surfaced from the same invocation.
Post does not claim that a failed command succeeded.

## Effect matrix

| Candidate/outcome | Post entries | `recordPassedLevel` calls | Observation |
| --- | ---: | ---: | --- |
| canonical pass | 1 | 1 | unchanged envelope plus typed receipt/error |
| canonical factual failure | 1 | 0 | unchanged envelope, no command result |
| missing/extra/mismatched envelope | 0 | 0 | typed envelope rejection |
| invalid factual output | 0 | 0 | typed envelope rejection |
| Base cancellation or error | 0 | 0 | Preparation stop; no envelope exists |

## Acceptance ownership

- `POST-CON-001`: only the exact canonical five-key envelope enters and is
  preserved.
- `POST-CON-002`: `recordPassedLevel` is the sole downstream command and Post
  owns no progression state.
- `POST-FIN-001`: canonical pass invokes the command exactly once and surfaces
  its typed receipt or error.
- `POST-FIN-002`: canonical factual failure invokes the command zero times.
- `POST-FIN-003`: cancellation, Base error, invalid output, invalid envelope and
  forgery invoke the command zero times.
