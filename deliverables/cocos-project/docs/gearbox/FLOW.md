# Gearbox flow - Stage 3 two-phase runtime

## Current authority and end state

Gate 2 is approved and task `stage3-implement-two-phase-gearbox-core` owns this
headless Stage 3 slice. The runtime end state is one finite selector feeding an
exactly two-phase Gearbox. Preparation is the only Base caller; Post is the
only progression-command caller. Gate 3 remains closed until independent
orchestrator audit.

```mermaid
flowchart LR
    S["Finite selector projection"] --> A["Final same-index authorization"]
    A -->|"playable or completed"| P["Preparation"]
    P -->|"exact RunInput"| B["Base adapter"]
    B -->|"validated factual output"| E["canonical five-key envelope"]
    E -->|"exact-object authority"| O["Post"]
    O -->|"canonical pass"| C["recordPassedLevel"]
    C -->|"advanced or catalog-completed"| V["save trace"]
    V --> N["progression event"]
    N --> R["navigation"]
    A -->|"locked or invalid"| X["typed stop"]
    B -->|"cancel, error, invalid output"| X
    O -->|"failure or unauthorized envelope"| X
```

The phase list is exactly:

1. `Preparation`
2. `Post`

Base is the independent run boundary between them, not a third phase.

## Preparation sequence

1. Build or browse a detached frozen selector projection for one configured
   index in `0..9`; arrows never wrap and never call Base.
2. Arm one explicit Challenge request from that projection.
3. Immediately re-query the exact selected index. Locked, stale, malformed,
   mismatched, typed-error and unconfigured results stop before Base.
4. Create the run ID, uint32 seed, exact immutable
   `{ levelIndex, randomSeed }`, timestamps and canonical output context.
5. Call the structural Cocos Base port once through `BaseLayerRunAdapter`.
6. Revalidate the returned `Result` and factual output against the recreated
   catalog/seed context.
7. Create the canonical five-key completed envelope and register that exact
   object with the composition-scoped `ScrewPuzzleRunAuthority`.

The generic Gearbox busy guard covers the whole armed execution. A concurrent
attempt fails before a second arm or Base call, and busy is released on every
success and failure path.

## Post sequence

1. Require the exact five own keys and the same envelope object registered by
   the paired Preparation composition.
2. Revalidate it again with the registered canonical output context.
3. Preserve factual failure and issue no command, save, event or navigation.
4. For factual pass, call
   `recordPassedLevel(runId, levelIndex)` exactly once.
5. Reject typed command failure as `not-committed`; treat thrown or malformed
   command results as `indeterminate`; treat an invalid successful receipt as
   `committed` but unpersisted.
6. For `replay`, return the receipt and skip save, event and navigation for
   that invocation.
7. For `advanced` or `catalog-completed`, order effects strictly as command,
   injected save trace, progression event, then navigation.

The save port is only a Stage 3 ordering/failure seam. It defines no production
slot, schema, retry, repair, recovery or durable idempotency policy.

## Required traces

| Trace | Base | command | save | event | navigation |
| --- | ---: | ---: | ---: | ---: | ---: |
| browse or disabled locked Challenge | 0 | 0 | 0 | 0 | 0 |
| stale/malformed/mismatched/unconfigured final state | 0 | 0 | 0 | 0 | 0 |
| playable or completed final state | 1 | outcome-dependent | outcome-dependent | outcome-dependent | outcome-dependent |
| canonical factual failure | already 1 | 0 | 0 | 0 | 0 |
| unauthorized/forged envelope | n/a | 0 | 0 | 0 | 0 |
| canonical pass, `advanced`/`catalog-completed` | already 1 | 1 | 1 | 1 | 1 |
| canonical pass, `replay` | already 1 | 1 | 0 | 0 | 0 |
| save failure after command commit | already 1 | 1 | 1 failed | 0 | 0 |
| event publication throw after save | already 1 | 1 | 1 | 1 failed | 0 |

Executable Stage 3 evidence is under
[`test/gearbox/stage3`](../../test/gearbox/stage3). The accepted Stage 1 finite
contract traces remain regression evidence and are not replaced.
