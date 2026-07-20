# Giai Do Vit - Finite Post contract

## Purpose and boundary

Post accepts only a normal canonical completed Base envelope plus the same
canonical frozen-start validation context retained by Preparation. It
revalidates those facts before effects. For a pass it calls one finite
progression command and then the required save. No other retention or
presentation behavior is authorized in the replacement baseline.

Post never accepts a `BaseRunError`, raw `RunOutput`, enriched envelope or
selector hint. Configuration errors, cancellation, runtime errors and invalid
completions create no envelope and therefore never enter Post.

## Injected dependencies

| Dependency | Use | Boundary |
| --- | --- | --- |
| Finite `LevelProgressionCapability` | `recordPassedLevel(runId, levelIndex)` for canonical passes only. | No private cursor/state, geometry or map data. |
| `SaveCoordinator` | Save after every successful committed or duplicate command. | Accept only proof that the required progression slot succeeded without a matching issue. |
| Trace sink | Record ordered factual steps and typed errors. | Trace acknowledgement never decides success. |

The historical `FirstClearHandoffCapability` source remains in the repository
only as dormant provenance/regression evidence. This Gearbox composition does
not inject, resolve or call it. Result presenter, reward/economy, energy, shop,
map/navigation, hard badge and celebration dependencies are absent.

## Entry validation

Before any command or save, Post calls `createScrewPuzzleCompletedRun()` with:

- the exact five-key envelope;
- the separate canonical `outputValidationContext` retained from Base success.

The validator rechecks the immutable input, factual output, catalog/definition
identity, phase/palette totals, settlement and timing. Hidden, symbol,
geometry, reward, route or embedded-context fields fail `invalid-envelope`.
Post does not strip an extra field and continue.

## Non-pass branches

### Invalid envelope

Return a typed Post error. Effect counts are all zero: progression, save,
handoff, reward, navigation and result presentation.

### Factual `failed/rack-full`

Record the factual branch and finish headlessly. Do not call progression or
save. Do not call/present any dormant or unapproved feature. Failure UI/routing
is later player-visible scope and cannot be inferred from reference images.

## Passed branch

### Finite command

Call exactly:

```text
recordPassedLevel(run.runId, run.input.levelIndex)
```

The progression owner returns a typed `Promise<Result>`. Post consumes but does
not calculate these receipt effects:

| Effect | Meaning to Post |
| --- | --- |
| `advanced` | First clear of index `0..8`; receipt may name one newly playable index `1..9`. |
| `catalog-completed` | First clear of final index `9`; no index `10` exists or is named. |
| `replay` | Configured cleared level was replayed; no new unlock. |

`execution` is `committed` or `duplicate`. Duplicate must carry the exact stored
receipt, so it preserves `advanced`, `catalog-completed` or `replay` truth. A
same-run/different-level conflict is a command error. Post never derives
first-clear truth from the Preparation view.

Any typed command error is critical. No save or later effect runs.

### Required save

Every successful command result requires a save, including:

- committed `advanced`;
- committed `catalog-completed`;
- committed `replay`;
- duplicate of any of those effects.

Post calls `SaveCoordinator.saveAll()` and accepts success only when the
progression slot is in `succeeded` with no matching save issue. Save failure is
critical. The owner commit is not rolled back; a retry reuses the exact same
envelope/run ID, receives the stored duplicate receipt and saves again.

### Completion

After accepted save, return a headless Post result containing only the
authoritative effect/execution and inspection trace. Do not invoke handoff,
reward, result UI or navigation. A later approved presentation layer may consume
committed facts but cannot be smuggled into this baseline contract.

## Effect and retry matrix

| Condition | Progression | Save | Handoff/reward/map/result UI |
| --- | ---: | ---: | ---: |
| Invalid envelope | 0 | 0 | 0 |
| Rack-full | 0 | 0 | 0 |
| Command error/conflict | 1 attempt | 0 | 0 |
| Command success + save failure | 1 attempt | 1 attempt | 0 |
| Committed success + accepted save | 1 | 1 | 0 |
| Duplicate success + accepted save | 1 | 1 | 0 |

Full Gearbox/Base execution is never rerun to repair a Post save failure. The
retry boundary is the retained canonical envelope and context.

## Final-level invariants

- The only configured final index is `9` (`level-10`).
- Its first clear returns `catalog-completed`; it does not return `advanced`
  with `newlyUnlockedLevelIndex: 10`.
- A completed campaign may replay index `9`; public selector initialization
  remains at the finite highest playable entry `9`.
- Raw private progression cursors above `9` do not enter Post or alter the
  command's attempted configured index.

## Stage 1 dependency status

`POST-CON-001..004` retain validation, command/save and retry ownership.
`POST-FIN-001..003` add rack-full zero effects, dormant handoff and finite final
completion. The Phase-A test uses a local consumer projection for these
expected receipts. Gearbox remains blocked until the progression owner and
neutral owner deliver the current typed capability and the traces import it.
