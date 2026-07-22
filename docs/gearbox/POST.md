# Post - authorized pass interpretation and ordered effects

## Production contract

`ScrewPuzzlePostPhase` is the second and final Gearbox phase. It owns no
progression state. Its only progression command is:

```ts
recordPassedLevel(envelope.runId, envelope.input.levelIndex)
```

It also owns the Stage 3 ordering seams for save trace, post-commit event and
navigation. Those seams do not define production persistence or UI policy.

## Entry boundary

Post accepts only an exact object with these five own keys:

1. `runId`
2. `input`
3. `output`
4. `startedAtMs`
5. `endedAtMs`

The same object must be registered in the shared
`ScrewPuzzleRunAuthority`. Post then calls the canonical completed-run factory
again with the registered context. Missing/extra/hidden/symbol keys, clones,
forgeries, identity drift, invalid output and timestamp drift all fail before
any downstream effect.

## Ordered algorithm

1. Check exact public envelope shape.
2. Resolve exact-object authority.
3. Revalidate the completed envelope and preserve factual output.
4. Return `factual-failure` with zero command/save/event/navigation when Base
   reports `failed / temporary-tray-settled-full`.
5. On canonical `passed / board-cleared`, invoke `recordPassedLevel` once.
6. Validate the command `Result`, receipt shape and exact run/level identity.
7. Return `replay` immediately for a replay receipt. Replay is committed but
   not saved again by this invocation.
8. For `advanced` or `catalog-completed`, invoke save once, then publish
   `SCREW_PUZZLE_PROGRESSION_CHANGED`, then navigate.
9. Return `progression-committed` only after all required effects succeed.

`EventHub` normally isolates ordinary subscriber exceptions. Post also catches
a logger/substituted-hub publication throw and reports the already committed,
already persisted facts without navigating.

## Command commit facts

| Command observation | `commandCommit` | persisted | later effects |
| --- | --- | ---: | --- |
| typed `Result.err` | `not-committed` | false | none |
| thrown command | `indeterminate` | false | none |
| malformed command result | `indeterminate` | false | none |
| `Result.ok` with invalid/mismatched receipt | `committed` | false | none |
| valid `replay` receipt | committed output | false for this invocation | none |
| valid advancing receipt, save failure | committed output | false | none |
| valid advancing receipt, event throw after save | committed output | true | no navigation |
| all ordered effects succeed | committed output | true | navigation complete |

Errors never claim rollback. An indeterminate command outcome is not retried.
A save failure is reported as `{ committed: true, persisted: false }`; replay
on a later invocation skips saving and therefore does not repair that prior
failure.

## Deliberate Stage 3 persistence boundary

`ProgressionSavePort` is a narrow injected trace/failure seam. This task adds
no production storage slot, schema, migration, retry, recovery, repair,
transaction coordinator or durable idempotency ledger. Those require a later
owned integration decision.

## Acceptance ownership

- `POST-CON-001`: only an authorized canonical five-key envelope enters.
- `POST-CON-002`: `recordPassedLevel` is the sole progression command; Post
  owns no progression state.
- `POST-FIN-001`: canonical pass invokes that command exactly once and handles
  its exact typed receipt/error.
- `POST-FIN-002`: canonical factual failure invokes it zero times.
- `POST-FIN-003`: every invalid/no-envelope path invokes it zero times.
- `GBX-S3-OUTPUT-001`: factual output remains unchanged in Post output.
- `GBX-S3-COMMIT-001`: effects order command -> save -> event -> navigation.
- `GBX-S3-FAIL-001`: failure facts preserve command/persistence certainty.
- `GBX-S3-DUP-001`: repeated exact submission reissues the command; a replay
  receipt skips save/event/navigation for that invocation.
