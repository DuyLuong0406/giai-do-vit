# Preparation - selector authorization and Base handoff

## Production contract

`ScrewPuzzlePreparationPhase` is the first of exactly two phases. It consumes
the canonical level catalog, the injected progression query capability, run ID,
seed and clock sources, and `BaseLayerRunAdapter`. It owns only ephemeral
selection/armed-request state and never owns progression data.

## Exact selector projection

`SelectorModel` returns one detached frozen value with exactly six groups:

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

The label and preview come from the exact configured catalog entry. The state
must be an exact same-index `locked | playable | completed` progression result.
`completed` means completed-replayable. Previous/next traversal is finite over
configured indices `0..9`; it never wraps, clamps or calls Base.

## Challenge algorithm

1. Arm one explicit projection/request pair.
2. Validate the projection against the current catalog entry.
3. Reject disabled `locked` immediately.
4. Re-query `getLevelState(selectedLevelIndex)` immediately before run
   construction.
5. Require an exact same-index `playable` or `completed` result. A typed error,
   throw, malformed value, mismatched index, newly locked state or missing
   entry stops with zero Base calls.
6. Validate one run ID and one uint32 seed, then create exact immutable input
   `{ levelIndex, randomSeed }`.
7. Recreate the canonical Base output-validation context from the same catalog,
   input and deterministic random stream.
8. Call Base once through the structural adapter. The adapter accepts no Cocos
   import and converts thrown/malformed Cocos results into typed Base errors.
9. On success, validate the factual output and create exact timestamps and the
   canonical five-key completed envelope.
10. Register that exact envelope object and context with the shared
    composition-scoped `ScrewPuzzleRunAuthority`, then return it to Post.

No envelope is produced for cancellation, Base error or invalid successful
output.

## Atomic arming and busy behavior

`ScrewPuzzleGearbox.execute(request)` checks generic busy state before arming.
There is no await boundary between arming and the generic Gearbox execution,
so a rejected concurrent call cannot replace the active request. The generic
Gearbox clears busy after Preparation, Base, Post, command and save failures.

## Exact-object authority

The authority is a composition-local `WeakMap<object, context>`. Registration
occurs only after canonical envelope creation. Post must receive that exact
object; a clone or fully self-consistent forged value has no authority even if
its public bytes validate. This is process-local provenance, not a run ledger,
serialized token or duplicate-submission policy.

## Stop matrix

| Condition | final query | run construction | Base | envelope authority |
| --- | ---: | ---: | ---: | ---: |
| locked displayed projection | 0 | 0 | 0 | 0 |
| stale-to-locked, typed error/throw | 1 | 0 | 0 | 0 |
| malformed, mismatched or unconfigured | 0 or 1 | 0 | 0 | 0 |
| invalid run ID or seed | 1 | 0 | 0 | 0 |
| playable/completed remains eligible | 1 | 1 | 1 | 1 on valid output |
| Base cancellation/error/invalid output | 1 | 1 | 1 | 0 |

## Acceptance ownership

- `PRE-CON-001`: exactly `Preparation` and `Post`.
- `PRE-CON-002`: ephemeral selector plus final exact same-index authorization.
- `PRE-FIN-001`: finite `0..9` browse with zero Base calls.
- `PRE-FIN-002`: all locked/stale/invalid sources fail before Base.
- `PRE-FIN-003`: playable and completed-replayable each call Base exactly once
  with the exact immutable input.
- `GBX-S3-BUSY-001`: overlap is rejected before a second arm/Base call and busy
  is released after all terminal paths.
- `GBX-S3-COCOS-001`: the structural adapter drives real Stage 2 Base output
  and fails closed without importing `cc`.
