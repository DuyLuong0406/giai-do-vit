# Giai Do Vit - Base Layer acceptance

## Stage 1 acceptance contract

This file freezes independently testable Base scenarios for Gate 1. It does not
claim that the Stage 2 Base runtime or the listed future test files already
exist. Neutral factories and validators are executable now in
[`test/contracts/stage1-contracts.test.ts`](../../test/contracts/stage1-contracts.test.ts);
the Base owner will implement the scenarios below through the same production
API used by BaseLayerLab.

All fixtures use the canonical neutral exports in
[`assets/app/contracts/base-run.ts`](../../assets/app/contracts/base-run.ts).
No fixture may add layout, display, first-clear, progression, persistence,
reward, route or platform fields to `RunInput`.

## Shared future harness rules

- Tests create inputs through `createScrewPuzzleRunInput()` and validate normal
  terminal facts with `validateScrewPuzzleRunOutput()`.
- Terminal fixtures assert that `removedScrewCount` is at least
  `completedTargetBoxCount * 3 + temporaryTrayCommittedCount`; an under-reported
  terminal must fail with invariant `removed-accounting`.
- A fixed seed and authored fixture version are recorded with every trace.
- Domain traces include derived layout, PRNG draw count, color choices, shuffle
  swaps, hole assignment, reservations, transfers, commits and terminal lock.
- Tests drive the public Base API or its production-equivalent deterministic
  harness. They do not mutate scene nodes or private state to force success.
- Player-visible timing, motion, physics, audio and modal behavior remain Stage
  2 QC obligations in Cocos Browser Preview; headless domain oracles do not
  self-approve visual fidelity.
- Every future Base test runs without concrete Gearbox, retention, storage or
  platform modules.

## `BL-CON-001` - exact immutable input and validation

- Fixture/input: valid values `{ levelIndex: 0, randomSeed: 0 }` and boundary
  values at the largest safe level index and uint32 seed; invalid values cover
  negative/fractional index, seed outside uint32, missing key, extra `layoutId`,
  extra retention key, symbol key and hidden own key.
- Actions: construct through the neutral factory, then call the future Base
  public boundary with both canonical and deliberately untrusted objects.
- Oracle: a valid result is frozen and has exactly the two canonical own keys.
  Base accepts it and commits one run. Every invalid shape returns
  `BaseRunError.invalid-input` before layout instantiation, listener registration
  or run-state mutation.
- Future test path: `test/base-layer/stage2/run-input-contract.test.ts`.
- Neutral/reference evidence: `NC-RUN-001`, `NC-RUN-002` in
  [the neutral contract](../contracts/STAGE-1-CONTRACTS.md#base-run-contract),
  plus the candidate boundary in
  [Stage 0 behavior](../reference/base-layer/BEHAVIOR.md#semantic-run-input-candidate).

## `BL-CON-002` - Base-derived display and authored layout

- Fixture/input: canonical inputs for indices 0, 7, 8 and 14 with fixed seed 0;
  no layout or display value is supplied.
- Actions: start initialization through the Base derivation function and capture
  display identity plus resolved authored layout before color assignment.
- Oracle: display levels are 1, 8, 9 and 15. Layouts resolve to `Customs1`,
  `Customs8`, `Customs3` and `Customs2` respectively, using direct indices 0
  through 7 and `(levelIndex % 7) + 1` afterward. Input remains unchanged and
  the normal terminal output reports the same derived `resolvedLayoutId`.
- Future test path: `test/base-layer/stage2/layout-derivation.test.ts`.
- Neutral/reference evidence: `NC-RUN-001`, canonical `AUTHORED_LAYOUT_IDS`, and
  [`REF-MEC-001`](../reference/base-layer/MECHANICS.md#ref-mec-001--authored-layout-mapping).

This explicitly supersedes the Stage 0 candidate `layoutId` input pending Gate
1 approval.

## `BL-CON-003` - seeded color and shuffle determinism

- Fixture/input: two fresh level-index 0 runs with seed 0 and the same versioned
  `Customs1` hole traversal; a third fresh run repeats after all prior objects
  have been disposed.
- Actions: create one `mulberry32-v1` stream per run, draw five color choices for
  the 15-hole layout, append each choice three times, perform 14 Fisher-Yates
  draws, then assign through reverse-hole traversal. Capture color-choice,
  swap-index and final assignment traces.
- Oracle: every run uses algorithm `mulberry32-v1`, consumes exactly 19 draws,
  has 15 assigned screws, preserves a count divisible by three for each color,
  and produces byte-identical traces and final assignments. No clock, storage,
  `Math.random()` or retained prior stream state is read.
- Future test path: `test/base-layer/stage2/seeded-randomization.test.ts`.
- Neutral/reference evidence: `NC-RUN-003` and
  [`REF-MEC-002`](../reference/base-layer/MECHANICS.md#ref-mec-002--triple-balanced-random-screw-colors).

This explicitly supersedes the Stage 0 mutable `randomSource` candidate pending
Gate 1 approval.

## `BL-CON-004` - settled factual pass

- Fixture/input: level-index 0, seed 0, total 15, all five target groups
  completed, removed count 15, all remaining color counts zero, empty tray and
  zero reservations/transfers.
- Actions: commit the final target group, process replacement/drain and progress
  updates, disable input, settle callbacks, build and validate the terminal
  snapshot, then attempt one late duplicate callback.
- Oracle: exactly one output returns with outcome
  `passed/all-screws-cleared`, `resolvedLayoutId: Customs1`, completed target
  count 5 and all canonical settled counters. The late callback changes nothing.
  Output contains no first-clear, progression, reward, save, handoff or route
  field.
- Future test path: `test/base-layer/stage2/terminal-output.test.ts`.
- Neutral/reference evidence: `NC-RUN-004`,
  [`REF-MEC-010`](../reference/base-layer/MECHANICS.md#ref-mec-010--progress-and-pass)
  and [`REF-FLOW-BL-005`](../reference/base-layer/USER-FLOW.md#ref-flow-bl-005--pass).

## `BL-CON-005` - settled five-slot puzzle failure

- Fixture/input: level-index 0, seed fixture producing a synthetic reachable
  state with total 15, removed count 14, three completed target groups, six
  screws remaining by color, four committed tray slots, one exposed unmatched
  board screw and no other active transfer.
- Actions: reserve the fifth tray slot, remove and transfer the board screw,
  query fullness once while the reservation is outstanding, commit it, settle
  all transfers, then query terminal failure again.
- Oracle: the reservation-time check is not terminal. After commit, exactly one
  output returns with outcome `failed/temporary-tray-full`, five committed tray
  screws, `removedScrewCount: 15`, zero reservations/transfers and at least one
  remaining screw. It satisfies the accounting lower bound
  `15 >= 3 * 3 + 5`; partially filled target boxes explain why equality is not
  required. The historical impossible payload with total 15, removed 5, three
  completed target boxes, six remaining-by-color screws and five committed tray
  screws is rejected with invariant `removed-accounting`. No progression,
  reward or route decision is present.
- Future test path: `test/base-layer/stage2/terminal-output.test.ts`.
- Neutral/reference evidence: `NC-RUN-004`,
  [`REF-MEC-008`](../reference/base-layer/MECHANICS.md#ref-mec-008--failure) and
  [`REF-FLOW-BL-006`](../reference/base-layer/USER-FLOW.md#ref-flow-bl-006--fail).

## `BL-CON-006` - covered rejection and exclusive destination reservation

- Fixture/input: deterministic `Customs2` state with the documented three-layer
  overlap map; one covered screw, one exposed screw matching the first active
  serialized target, one exposed nonmatching screw, at least two available
  destinations and a controllable transfer scheduler.
- Actions: tap the covered screw; tap the matching screw and hold its transfer
  after reservation; attempt a second claim; commit the first transfer; tap the
  nonmatching screw; finally exercise a state with every target/tray destination
  committed or reserved.
- Oracle: covered tap leaves all domain counts and source presence unchanged and
  emits only the rejection-feedback trace. Matching tap reserves the first
  compatible target slot before source removal. A second transfer cannot claim
  that slot. Nonmatching tap uses the first temporary slot. With no destination,
  the source remains present. Every accepted transfer commits or rolls back one
  exclusive reservation with no duplicated/lost screw.
- Future test path: `test/base-layer/stage2/screw-routing.test.ts`.
- Neutral/reference evidence:
  [`REF-MEC-003`](../reference/base-layer/MECHANICS.md#ref-mec-003--covered-screw-rejection),
  [`REF-MEC-004`](../reference/base-layer/MECHANICS.md#ref-mec-004--destination-choice-and-reservation),
  [`REF-MEC-005`](../reference/base-layer/MECHANICS.md#ref-mec-005--screw-transfer-motion)
  and the level 2 structure in
  [reference balancing](../reference/base-layer/BALANCING.md#level-2-exact-structure).

## `BL-CON-007` - exit dismissal resumes the same run

- Fixture/input: an active deterministic run with a captured domain snapshot,
  one run identity, no terminal settlement and an exit-confirmation presenter
  stub.
- Actions: request exit, present the confirmation, dismiss it and perform one
  legal screw action through the same run instance.
- Oracle: dismissal creates no `RunOutput` or `BaseRunError`, does not construct
  a second run, preserves all authoritative puzzle data from the pre-modal
  snapshot, and re-enables legal input. Presentation-only modal trace may change;
  no progression/storage call exists.
- Future test path: `test/base-layer/stage2/cancellation.test.ts`.
- Neutral/reference evidence: `NC-RUN-005` and
  [`REF-FLOW-BL-007`](../reference/base-layer/USER-FLOW.md#ref-flow-bl-007--cancel).

## `BL-CON-008` - confirmed exit is cancellation, not output

- Fixture/input: the same active-run fixture as `BL-CON-007`, with spies for
  Base-owned listeners, schedules, tweens, transient nodes and terminal output.
- Actions: request exit and confirm it; then deliver a late input/transfer
  callback.
- Oracle: Base returns exactly one `BaseRunError` with code `cancelled`, creates
  no `RunOutput` or completed-run envelope, cleans up owned resources
  idempotently and ignores the late callback. A cancelled outcome shape is
  rejected by the neutral output validator.
- Future test path: `test/base-layer/stage2/cancellation.test.ts`.
- Neutral/reference evidence: `NC-RUN-005` and
  [`REF-FLOW-BL-007`](../reference/base-layer/USER-FLOW.md#ref-flow-bl-007--cancel).

This explicitly supersedes the Stage 0 factual-cancellation candidate pending
Gate 1 approval. Gearbox separately proves that Post is skipped.

## `BL-CON-009` - typed errors and no normal timeout

- Fixture/input: one malformed untrusted input, one valid input whose layout
  adapter throws during initialization, one valid active run whose owned
  scheduler throws, and one valid idle run under a fake clock advanced far
  beyond any reference animation duration.
- Actions: invoke the public boundary for each case, capture mutation/cleanup
  spies and advance the idle fake clock without player action.
- Oracle: malformed input returns `invalid-input` before mutation. Unexpected
  initialization/runtime faults return `runtime-error` after applicable cleanup
  and no factual output. Advancing time alone produces no timeout, failure or
  output; the run remains active until puzzle terminal action, cancellation or
  an actual runtime error.
- Future test path: `test/base-layer/stage2/error-boundary.test.ts`.
- Neutral/reference evidence: `NC-RUN-002`, `NC-RUN-005` and the
  [project lifecycle decision](../project/ARCHITECTURE.md#lifecycle-and-errors).

## `BL-CON-010` - independent Base execution

- Fixture/input: a Base test composition containing only the future Base domain,
  Base-owned layout/config/presentation fakes and the neutral run contract. No
  feature registry entry or concrete Gearbox, progression, storage, save,
  handoff, portal or wallet module is present.
- Actions: run the input validation case, deterministic initialization, one
  routing transition, factual pass, factual failure, cancellation and injected
  runtime error through the public production API.
- Oracle: every scenario reaches the same result/trace as its focused contract
  test; dependency spies record zero retention/storage/platform lookups, and the
  module graph has no concrete cross-layer import. Missing optional platform
  services cannot prevent Base execution.
- Future test path: `test/base-layer/stage2/base-independence.test.ts`.
- Neutral/reference evidence: the
  [project ownership map](../project/ARCHITECTURE.md#ownership-map),
  [Stage 0 Base boundary](../reference/base-layer/BEHAVIOR.md#boundary) and the
  staged workflow Gate 1 rule that Base requires no concrete retention.

## Gate 1 evidence and Stage 2 handoff

For Stage 1, acceptance means these IDs have an unambiguous fixture, input,
action, oracle, future owner test and reference/neutral evidence map. The neutral
contract tests must pass now. The listed Base tests, Lab traces and player-visible
QC become mandatory Stage 2 evidence and cannot be marked passed from this
document alone.

The Base implementation remains unopened until the developer approves Gate 1.
