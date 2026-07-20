# Giai Do Vit - Gearbox data

## Ownership and canonical types

Gearbox owns ephemeral orchestration data only. It does not own a persistent
feature state or define another RunInput, RunOutput, progression receipt or
handoff request. Canonical TypeScript authority remains in:

- [base-run.ts](../../assets/app/contracts/base-run.ts) for LevelIndex, RunSeed,
  RunId, ScrewPuzzleRunInput, ScrewPuzzleRunOutput and
  ScrewPuzzleCompletedRun;
- [level-progression.ts](../../assets/app/contracts/level-progression.ts) for
  views, command results, receipts and required-save checks;
- [first-clear-handoff.ts](../../assets/app/contracts/first-clear-handoff.ts)
  for the optional request, receipt and literal opaque value 2;
- [the pinned Gearbox core](../../assets/game-kit/src/core/Gearbox.ts) for
  RunContext, PhaseError, busy handling and the two-phase lifecycle.

The sketches below describe planned Gearbox-owned projections and traces for
Stage 3. They do not replace those exports.

## Per-execution data

| Data | Lifetime | Owner/use | Forbidden content |
| --- | --- | --- | --- |
| RunContext | One execute request | Entry source/request timing for trace. | Gameplay randomness or retention state. |
| SelectionSnapshot | Preparation selector session | Highest/selected/display/unlocked/first-clear hint. | Mutable progression reference or Base layout. |
| ScrewPuzzleRunInput | Frozen Base call | Exact levelIndex and randomSeed. | Display, layout, reward, first-clear, route or platform data. |
| ScrewPuzzleCompletedRun | Preparation success through Post/retry | Stable runId, unchanged input/output and timing facts. | Save, handoff, result UI or progression decisions. |
| PostProcessingTrace | One Post attempt, linked by runId | Ordered command/save/handoff/presenter facts. | Authoritative retention state. |
| GearboxPostResult | Successful Post return | Branch, route and detached receipts needed for inspection. | Private state references or concrete service handles. |

Gearbox keeps no profile data between application boots. The completed envelope
may be retained in memory only while an explicit Post retry is offered. Durable
idempotency belongs to the progression command ledger and optional platform
handoff, not to an in-memory Gearbox flag.

## SelectionSnapshot

The Stage 3 Preparation model will expose a detached immutable snapshot with:

| Field | Source and meaning |
| --- | --- |
| highestUnlockedLevelIndex | Current progression view at selector entry. |
| selectedLevelIndex | Current validated selection. Initializes to the frontier without clamping. |
| displayLevel | selectedLevelIndex + 1 for presenter copy only. |
| unlocked | Result of isLevelUnlocked for this selection. |
| firstClearHint | Result of isFirstClear for selector copy/trace only. |
| leftEnabled | True only when selectedLevelIndex is greater than 0. |
| rightEnabled | True only when selectedLevelIndex is less than 50. |

The snapshot is replaced after an accepted arrow action. It is not passed to
Base or persisted. The required boundary case is highest and selected index 51:
display 52, unlocked true, left enabled and right disabled. Left then reaches
50; right remains disabled at 50.

## Completed envelope identity

Preparation creates one runId after Start passes the unlock check. That identity
must remain stable for:

- the Base completed envelope;
- recordPassedLevel command calls;
- every same-envelope Post retry;
- first-clear handoff identity first-clear:<runId>;
- ordered trace correlation.

startedAtMs is captured immediately before BaseLayer.run. endedAtMs is captured
only after a normal Base result. createScrewPuzzleCompletedRun validates the
exact envelope and creates a detached/frozen canonical value. Cancellation and
errors never produce it. The canonical output validation includes the
removed-accounting lower bound; if it fails, Gearbox retains the nested
invariant as diagnostic trace detail but creates no envelope and owns no copy of
the Base counters.

## Planned successful Post result

GearboxPostResult is a detached inspection/result projection with one of two
branches:

| Branch | Required facts |
| --- | --- |
| failed | outcome failed, route selector, presentation failure-result, progression/save/handoff marked not-applicable. |
| passed | outcome passed, route selector, authoritative RecordPassedLevelResult, accepted required SaveReport, presentation first-clear or replay, and handoff diagnostic status. |

The handoff diagnostic status is one of not-applicable, unavailable, accepted,
duplicate, rejected or runtime-error. It is not a grant receipt owned by
Gearbox, and it never changes the authoritative progression receipt.

A Post error returns PhaseError instead of a successful GearboxPostResult. When
an error happens after an owner commit, the error/trace records that fact so UI
does not pretend nothing happened. It still exposes no mutable owner state.

## Ordered trace contract

The development GearboxLab and future tests must capture ordered immutable
records through the same production phase APIs. Minimum Preparation steps are:

1. preparation-started
2. progression-view-read
3. selector-initialized
4. selector-action for every browse/start/close action
5. selection-accepted or selection-rejected
6. run-id-created
7. seed-resolved
8. input-created
9. base-started
10. base-completed or base-error
11. envelope-created when normal

Minimum Post steps are:

1. post-started
2. envelope-validated
3. outcome-failed or outcome-passed
4. progression-command-started/result for passed only
5. save-started/report/accepted-or-failed for every command success
6. handoff-started/result for advanced after accepted save only
7. handoff-skipped for replay or absent optional capability
8. result-presentation-started/result
9. selector-route-returned
10. post-completed

Each trace record includes runId when one exists, attempt number, monotonic
sequence number, step name, status and detached factual detail. Diagnostic
cause values may be inspected in development but are not persisted as profile
state. No trace/event acknowledgement controls the domain path.

## Phase errors and route facts

Preparation errors use phase preparation and distinguish busy at the outer
Gearbox boundary, selection-closed, selection-rejected, invalid-run-id,
seed-unavailable, seed-runtime-error, invalid-input, cancelled, runtime-error
and invalid-envelope.

Post errors use phase post and distinguish invalid-envelope,
progression-command-failed, save-failed and result-presentation-failed. Optional
handoff failures are not PhaseError because the contract makes them
noncritical.

Routes are typed orchestration facts such as selector or host-close. They carry
no level frontier. A selector route begins a new Preparation query so it cannot
use a stale Post copy of progression state.

## Retry and idempotency data

| Retry situation | Stable data | Owner behavior |
| --- | --- | --- |
| Preparation rejection before Base | No runId/envelope | Player may choose again; no owner state changed. |
| Base cancellation/error | No envelope | Start a new Gearbox execution only after returning to selector. |
| Post command error | Same completed envelope for an explicit Post retry | Failed owner command leaves state unchanged. |
| Save failure after command success | Same envelope/runId | Duplicate command returns original receipt and requests save again. |
| Advanced handoff failure | Saved progression plus same handoff ID | Failure is diagnostic; normal result still completes. |
| Presenter failure after save/handoff | Same envelope/runId and prior trace | Duplicate command/save and idempotent advanced handoff make retry safe. |

Full Gearbox.execute is not rerun merely to repair a Post save/presenter error,
because that would replay Base and create a different run identity. The
game-specific retry policy re-invokes Post with the retained canonical envelope.

## Mutation and persistence exclusions

Gearbox never stores highest unlocked index, the progression ledger, migration
state, handoff ledger, wallet value or Base board state. It coordinates typed
owners and stores only transient flow data. SaveCoordinator reports are proof
of attempted persistence, not mutable Gearbox state. EventHub is used only for
post-success notifications after the critical path has completed.
