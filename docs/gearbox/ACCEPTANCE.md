# Giai Do Vit - Gearbox acceptance

## Stage 1 acceptance contract

This file freezes independently testable Preparation and Post scenarios for
Gate 1. It does not claim that the Stage 3 Gearbox runtime, the future test
files or player-visible QC already exist. The implementation must use exactly
two phases and the canonical neutral exports described in
[the Stage 1 contracts](../contracts/STAGE-1-CONTRACTS.md).

The current executable boundary evidence is
[`test/contracts/stage1-contracts.test.ts`](../../test/contracts/stage1-contracts.test.ts).
Stage 3 will exercise the same production phase APIs through GearboxLab with
mock progression, save, seed, Base, handoff and presenter capabilities. No
acceptance fixture may import a concrete retention feature, storage adapter or
platform SDK.

## Shared future harness rules

- One outer Gearbox execution owns exactly one Preparation attempt followed by
  zero or one Post attempt. Busy rejection and top-level routing are not extra
  phases.
- Neutral factories validate untrusted input, output and envelopes. Tests do
  not cast malformed data into success or strip extra fields before validation.
- The harness records an ordered immutable trace and call counts for every
  query, command, save, handoff, presenter and route dependency.
- A completed envelope and runId remain byte-stable across an explicit Post
  retry. Repairing Post never reruns Base or creates another run identity.
- EventHub acknowledgements and elapsed time never complete a command, save,
  handoff, presenter or Base run.
- Headless traces prove orchestration only. Selector and result rendering still
  require later Target Output, resource preflight and Google Chrome evidence
  from Cocos Browser Preview.

### Canonical terminal fixtures

The normal failed fixture is a valid canonical output with total 15, removed
15, three completed target boxes, six remaining screws, five committed tray
screws and zero reservations/transfers. Its accounting is valid because
`15 >= 3 * 3 + 5`. The normal passed fixture has total/removed 15, five
completed boxes, zero remaining screws and an empty tray.

The exact historical under-accounted regression payload is deliberately
untrusted:

```ts
{
  outcome: { kind: 'failed', reason: 'temporary-tray-full' },
  resolvedLayoutId: 'Customs1',
  totalScrewCount: 15,
  removedScrewCount: 5,
  completedTargetBoxCount: 3,
  remainingByColor: {
    yellow: 3,
    green: 3,
    pink: 0,
    orange: 0,
    brown: 0,
  },
  temporaryTrayCommittedCount: 5,
  outstandingReservationCount: 0,
  activeTransferCount: 0,
}
```

It is impossible because completed boxes plus committed tray slots already
account for fourteen disjoint screws removed from authored plates. Canonical
validation must return `invalid-run-output` with invariant
`removed-accounting`.

## `PRE-CON-001` - query, selection and unchanged normal envelope

### Fixture/input

- Progression fake A exposes frontier 0. Its selector actions browse to locked
  index 1, return to 0 and Start.
- Progression fake B exposes frontier 51. One variant starts immediately from
  display level 52; another moves left to 50 and attempts right again.
- The run-ID generator returns `run-pre-001`, the seed source returns uint32
  `305419896`, and the clock returns ordered non-negative start/end values.
- Base asserts object identity for the frozen two-field input and returns one
  canonical normal output fixture.

### Actions

1. Enter Preparation and read the detached progression view.
2. Initialize and drive selector actions through the fixed arrow rules.
3. Recheck `isLevelUnlocked` when Start is requested.
4. Create the runId, obtain the injected seed and call
   `createScrewPuzzleRunInput()` with exactly `levelIndex` and `randomSeed`.
5. Capture `startedAtMs`, call Base once with that same object, capture
   `endedAtMs`, then create `ScrewPuzzleCompletedRun` from the unchanged input
   and output.

### Oracle

- Selector initialization equals the frontier without clamping. Index 51 is
  unlocked, displays 52, enables left and disables right. After left reaches
  50, right remains disabled.
- Locked Start at index 1 is rejected before runId, seed or Base work. An
  accepted Start consumes one runId and one seed only.
- Base receives one frozen object with exactly the canonical two keys. Display,
  layout, first-clear, progression, reward, save, platform and route facts are
  absent.
- The envelope contains exactly runId, unchanged input/output and ordered
  timestamps. A normal pass or failure is the only result that can enter Post.
- The trace order is progression view, selector, accepted selection, runId,
  seed, input, Base start/completion and envelope creation.

### Future Stage 3 test paths

- `test/gearbox/stage3/preparation-normal.test.ts`
- `test/gearbox/stage3/selector-boundaries.test.ts`

### Evidence

- `NC-RUN-001`, `NC-RUN-002`, `NC-RUN-003` and `NC-RUN-006` in
  [the neutral contract](../contracts/STAGE-1-CONTRACTS.md).
- [Base input/output ownership](../base-layer/INPUT-OUTPUT.md).
- [Reference Preparation behavior](../reference/gearbox/PREPARATION.md) and
  [the observed selector flow](../reference/product/GAME-FLOW.md).

## `PRE-CON-002` - rejection, Base error, cancellation and invalid envelope

### Fixture/input

The matrix contains an already-active Gearbox execution, selector Close,
locked/malformed Start, invalid runId, seed unavailable/runtime error, Base
`invalid-input`, Base `runtime-error`, confirmed Base `cancelled`, and a normal
Base return containing the exact under-accounted payload above. A direct Post
boundary call also receives an untrusted envelope containing that payload to
prove defense in depth.

### Actions

1. Invoke each case separately with call-count and ordered-trace spies.
2. For confirmed cancellation, let Base return its typed cancellation error;
   for modal dismissal, keep the same Base promise/run active and perform one
   later legal action without returning to Preparation.
3. For the accounting regression, let Preparation attempt
   `createScrewPuzzleCompletedRun()` around the invalid output, then separately
   invoke Post with the forged envelope.

### Oracle

- Overlap returns busy before Preparation data is created and leaves the active
  execution unchanged.
- Close requests only the host-close route. Rejected selection consumes no
  runId or seed and makes no Base call. Invalid runId consumes no seed.
- Seed failures make no Base call. Base invalid-input/runtime-error/cancelled
  create no RunOutput substitution, no completed envelope and no Post attempt.
- Modal dismissal produces no terminal value and resumes the same Base run.
- Both under-accounted boundary attempts return typed invalid-envelope with
  nested `invalid-run-output` / `removed-accounting`. Progression command, save,
  handoff, result presenter and selector-success route call counts remain zero.
- Every diagnostic preserves its original typed cause; no timeout or event is
  reinterpreted as successful completion.

### Future Stage 3 test paths

- `test/gearbox/stage3/preparation-errors.test.ts`
- `test/gearbox/stage3/cancellation-skip.test.ts`
- `test/gearbox/stage3/invalid-envelope.test.ts`

### Evidence

- `NC-RUN-004`, `NC-RUN-005` and `NC-RUN-006` in
  [the neutral contract](../contracts/STAGE-1-CONTRACTS.md).
- [Base cancellation and terminal invariants](../base-layer/INPUT-OUTPUT.md#lifecycle-result-matrix).
- Failure `S1-NC-RUN-004-REMOVED-ACCOUNTING` and the corrected validator in
  [`base-run.ts`](../../assets/app/contracts/base-run.ts).
- [Reference exit and error boundaries](../reference/product/GAME-FLOW.md#7-exit).

## `POST-CON-001` - factual failure has no progression effects

### Fixture/input

A validated completed envelope carries the canonical failed fixture described
above. Progression, SaveCoordinator and handoff fakes fail the test if invoked.
The failure presenter has one success variant and one typed failure variant.

### Actions

1. Revalidate the exact envelope at Post entry.
2. Execute the factual failed branch with each presenter variant.
3. On presenter success, request selector routing; on presenter failure, expose
   the typed Post error and retry with the same envelope.

### Oracle

- The valid failed fixture reaches Post and satisfies the removed-accounting
  lower bound; it is not confused with the forged regression fixture.
- LevelProgressionCapability, SaveCoordinator and FirstClearHandoffCapability
  have zero calls on every failure attempt.
- Presenter success returns a selector route with no embedded frontier. The
  next Preparation must query the current highest-unlocked index.
- Presenter failure returns `result-presentation-failed`, changes no domain
  owner and may be retried with the same envelope.

### Future Stage 3 test path

`test/gearbox/stage3/post-failed.test.ts`

### Evidence

- `NC-RUN-004` and the factual failure boundary in
  [the neutral contract](../contracts/STAGE-1-CONTRACTS.md).
- [Reference failure return behavior](../reference/gearbox/POST.md#failed).
- Project requirement `POST-CON-001` in
  [the acceptance index](../project/ACCEPTANCE.md#gearbox-owner-scenarios).

## `POST-CON-002` - passed command, required save, handoff and result order

### Fixture/input

A validated passed envelope uses one stable runId/levelIndex. The progression
fake returns a successful committed advanced receipt, SaveCoordinator returns
the required progression slot in `succeeded` with no matching issue, the
optional handoff accepts, and the first-clear presenter succeeds.

### Actions

1. Revalidate the envelope.
2. Call `recordPassedLevel(runId, levelIndex)` once.
3. After command success, call `saveAll()` and verify the named slot through
   `didSaveRequiredLevelProgression()`.
4. After accepted save, call the optional advanced-only handoff.
5. Present the result from the authoritative receipt, then return the selector
   route.

### Oracle

- The ordered trace is envelope validation, passed branch, progression command,
  command result, save, accepted save, handoff, first-clear presentation and
  selector route.
- No save starts before command success. No handoff or success presentation
  starts before the required save is accepted.
- Every successful progression result requires save, including replay and
  duplicate results exercised by `POST-CON-003`.
- The selector hint from Preparation cannot override the command receipt.

### Future Stage 3 test path

`test/gearbox/stage3/post-passed-order.test.ts`

### Evidence

- `NC-PROG-002`, `NC-PROG-003` and `NC-PROG-004` in
  [the neutral contract](../contracts/STAGE-1-CONTRACTS.md).
- [Progression command and save semantics](../retention/level-progression/CONTRACT.md#result-and-save-semantics).
- [Project save/handoff ordering](../project/ARCHITECTURE.md#save-and-optional-first-clear-handoff).

## `POST-CON-003` - first clear, replay and duplicate truth

### Fixture/input

Four passed-envelope attempts use distinct stable fixtures whose progression
results are committed advanced, committed replay, duplicate original advanced
and duplicate original replay. All required saves succeed. The selector hint is
deliberately stale in at least one variant. Handoff and result spies capture
identity, value and presentation choice.

### Actions

Run Post for each fixture through command and required save, then allow the
receipt effect to select handoff eligibility and result presentation.

### Oracle

- Committed and duplicate advanced receipts present first-clear and may invoke
  exactly the idempotent request `first-clear:<runId>` with the same runId,
  levelIndex and literal opaque value `2` after save.
- Committed and duplicate replay receipts present regular success and never
  invoke handoff.
- Duplicate execution changes diagnostics only; the stored receipt preserves
  advanced versus replay truth and save remains required.
- Value `2` is never named or routed as currency, wallet, inventory or a local
  grant. Optional handoff is the only consumer.
- Result selection follows the command receipt, not Preparation's hint.

### Future Stage 3 test path

`test/gearbox/stage3/post-receipt-variants.test.ts`

### Evidence

- [Neutral progression and handoff contracts](../contracts/STAGE-1-CONTRACTS.md#level-progression-contract).
- [Reference first-clear and replay behavior](../reference/gearbox/POST.md).
- [Progression idempotency rules](../retention/level-progression/CONTRACT.md#command-algorithm).

## `POST-CON-004` - critical failure and retry safety

### Fixture/input

The matrix covers progression command failure, required save failure after an
advanced owner commit, save retry returning duplicate, missing optional handoff,
handoff unavailable/rejected/runtime-error, and result-presenter failure after
save/handoff. Every retry retains the original canonical envelope and runId.

### Actions

1. Execute each failing attempt and capture all owner effects.
2. For save failure, retry Post with the same envelope; progression returns the
   original receipt as duplicate and save succeeds on the later attempt.
3. For advanced handoff failure and presenter failure, retry only as required
   by the owning flow policy, using the same `first-clear:<runId>` identity.

### Oracle

- Command failure is critical: no success save, handoff or result presentation
  occurs, and the failed command commits no owner state.
- Required save failure is critical: no handoff or success result occurs. The
  in-memory progression commit is not rolled back or falsely presented as
  persisted.
- Same-envelope retry does not rerun Base or advance progression twice. The
  duplicate command requests save again; only accepted save unlocks later
  effects.
- Missing or failed optional handoff is diagnostic and noncritical. It never
  rolls back saved progression or blocks the correct first-clear result.
- Presenter failure is explicit after prior committed effects. It causes no
  rollback; retry repeats command/save safely and reuses the handoff identity.
- Completion notification handler failure is isolated after Post success and
  cannot alter the returned result.

### Future Stage 3 test paths

- `test/gearbox/stage3/post-failures.test.ts`
- `test/gearbox/stage3/post-retry-idempotency.test.ts`

### Evidence

- `NC-PROG-002..004` in
  [the neutral contract](../contracts/STAGE-1-CONTRACTS.md).
- [Progression failure and retry rules](../retention/level-progression/CONTRACT.md#failure-and-retry-rules).
- [Post retry and error criticality](POST.md#error-criticality).

## Stage 1 evidence and Stage 3 handoff

For Stage 1, acceptance means every ID above has an explicit fixture/input,
actions, oracle, future owner test path and neutral/reference evidence. The
neutral contract tests must pass now. Stage 3 must implement the listed tests,
GearboxLab traces and player-visible selector/result QC before these scenarios
can be marked runtime-complete.

The Gearbox implementation remains unopened until the developer approves Gate
1. This document neither completes the task/request lifecycle nor approves the
gate.
