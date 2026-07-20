# Giai Do Vit - Post phase

## Purpose and boundary

Post owns the complete normal exit path after Preparation returns a validated
ScrewPuzzleCompletedRun. It interprets gameplay facts, invokes the typed
progression command when required, proves the required save, optionally calls
the first-clear platform boundary, presents the correct result and returns a
selector route.

Post does not accept BaseRunError, an unwrapped RunOutput or selector hints. A
confirmed cancellation, invalid input or Base runtime error has no completed
envelope and therefore cannot enter Post. The canonical contracts are
[the neutral Stage 1 contracts](../contracts/STAGE-1-CONTRACTS.md) and
[the level-progression owner contract](../retention/level-progression/CONTRACT.md).

## Injected dependencies

| Dependency | Post use | Boundary |
| --- | --- | --- |
| LevelProgressionCapability | Call recordPassedLevel for a passed run only. | Never inspect or mutate private state. |
| SaveCoordinator | Call saveAll after every successful progression command result. | Require the public progression slot through didSaveRequiredLevelProgression. |
| FirstClearHandoffCapability | Optional advanced-only request after successful save. | Value 2 is opaque and non-economic; absence/failure is noncritical. |
| Result presenter | Show failure, first-clear or replay result after required domain work. | Presentation does not grant value or mutate progression. |
| Trace/diagnostic sink | Record ordered command, save, handoff and presentation facts. | A diagnostic failure cannot become a domain success signal. |

These dependencies are injected by composition. Post never imports a concrete
retention feature, storage adapter, portal SDK, wallet or inventory.

## Input validation

Post revalidates the exact envelope through createScrewPuzzleCompletedRun before
any command, save, handoff or result UI. The accepted value has only runId,
input, output, startedAtMs and endedAtMs. Its input and output are the unchanged
canonical values produced around Base.

Invalid or enriched envelopes return a typed invalid-envelope Post error. Post
does not strip extra reward/navigation fields and continue, because that would
silently accept a second contract. The same defensive validation rejects an
under-accounted output whose removedScrewCount is below completed target-box
screws plus committed tray screws; the nested canonical invariant is
removed-accounting. Rejection happens before progression, save, handoff or
result presentation.

## Failed outcome

For failed/temporary-tray-full:

1. Record the factual failure branch.
2. Do not invoke LevelProgressionCapability at all.
3. Do not call SaveCoordinator.
4. Do not resolve or invoke FirstClearHandoffCapability.
5. Present the reference failure result.
6. Return a selector route only after the presenter succeeds.

The next Preparation entry queries the highest unlocked index and initializes
the selector there. Post neither snapshots nor embeds a frontier in the route,
which preserves the observed return-to-highest behavior without owning
progression. A failure presenter error is explicit and retryable; it does not
create progression or save work.

## Passed outcome

### Command

Post calls:

recordPassedLevel(run.runId, run.input.levelIndex)

The command returns Promise<Result>. A typed invalid-command,
idempotency-conflict or state-error is critical. Post returns a
progression-command-failed error, performs no save or handoff and does not show
a success result.

The command receipt is authoritative for first clear:

- advanced with firstClear true selects first-clear behavior;
- replay with firstClear false selects replay behavior;
- execution committed versus duplicate controls diagnostics, not the visible
  first-clear/replay fact.

Preparation isFirstClear was only a selector hint and is ignored here.

### Required save

Every command success requires SaveCoordinator.saveAll, including:

- a newly committed advanced receipt;
- a newly committed replay receipt, because its durable ledger entry changed;
- an identical duplicate receipt, because Post cannot assume an earlier
  attempt persisted.

Post passes the command result and SaveReport to
didSaveRequiredLevelProgression. Success requires the named
giai-do-vit.level-progression slot in succeeded and no matching save issue.
Otherwise Post returns save-failed. It performs no handoff or success
presentation.

The progression owner commit remains in memory after a storage failure. A Post
retry must reuse the same completed envelope and runId. The command then returns
the original receipt as duplicate, requests save again and prevents a second
frontier advance or ledger record.

### Optional advanced-only handoff

After required save succeeds:

- an advanced receipt creates the frozen request with the same runId and
  levelIndex, idempotency ID first-clear:<runId>, and literal opaque value 2;
- a duplicate advanced receipt is still eligible to retry this same request,
  because the platform boundary is idempotent and an earlier Post attempt may
  have stopped before or during handoff;
- replay receipts, whether committed or duplicate, never invoke handoff.

An accepted or duplicate handoff receipt is a successful diagnostic fact.
Unavailable, rejected and runtime-error results are recorded but noncritical.
They do not roll back saved progression, change first-clear truth, block the
standalone build or turn value 2 into currency/inventory.

### Result and route

After the required save and any optional handoff attempt:

- advanced presents the reference first-clear success with X2 copy;
- replay presents the regular success without the first-clear panel;
- presenter success returns a selector route;
- presenter failure returns result-presentation-failed while preserving the
  already committed/saved domain facts and handoff diagnostic.

A retry after presenter failure uses the same envelope. The command is
duplicate, save is safely repeated and an advanced handoff uses the same
idempotency ID before another presenter attempt.

## Retry and effect matrix

| Progression result | Save required | Handoff after save | Result presentation |
| --- | --- | --- | --- |
| committed advanced | Yes | Optional first-clear request | First-clear |
| committed replay | Yes | Never | Regular replay success |
| duplicate original advanced | Yes | Safe idempotent retry | First-clear |
| duplicate original replay | Yes | Never | Regular replay success |
| conflict or command error | No success save | Never | None |
| any command success with failed required save | Attempted but not accepted | Never | None |

## Error criticality

| Error | Critical to Post success | State rollback | Required response |
| --- | --- | --- | --- |
| Invalid envelope | Yes | None was changed | Return explicit Post error. |
| Progression command error | Yes | Owner guarantees failed command has no commit | Return error; do not save/handoff/present success. |
| Required progression save failure | Yes | No rollback of in-memory owner commit | Keep envelope for same-run Post retry. |
| Optional handoff absent/fails | No | Forbidden | Record diagnostic and continue to result. |
| Result presenter failure | Yes for flow completion | Never roll back saved progression | Return explicit error and allow same-envelope retry. |
| Completion notification handler fails | No | Forbidden | EventHub isolates it after Post success. |

No timeout or event acknowledgement completes a command, save, handoff or
presenter. The generic GEARBOX_COMPLETED event may publish only after Post
returns success.

## Gate 1 acceptance ownership

POST-CON-001 owns the failed branch. POST-CON-002 owns passed command/save/order.
POST-CON-003 owns first-clear, replay and duplicate semantics. POST-CON-004 owns
critical command/save failures, noncritical handoff failures and retry safety.
Exact fixtures, actions, oracles and future test paths are in
[ACCEPTANCE.md](ACCEPTANCE.md).
