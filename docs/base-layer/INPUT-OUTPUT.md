# Giai Do Vit - Base Layer input and output

## Status and authority

This document is the Base Layer interpretation of the Stage 1 neutral run
contract. It does not define a second TypeScript surface. The canonical types,
factories, validators and constants are:

- [`ScrewPuzzleRunInput`, `ScrewPuzzleRunOutput`, `BaseRunError` and the seeded
  random helpers](../../assets/app/contracts/base-run.ts);
- [the normative Stage 1 contract decisions](../contracts/STAGE-1-CONTRACTS.md);
- [the project ownership and lifecycle boundary](../project/ARCHITECTURE.md).

The contract remains a Gate 1 proposal until the developer approves Gate 1.
Stage 2 must consume these neutral exports directly rather than copying their
field lists into a Base-owned interface.

## Superseded Stage 0 candidates

The Stage 0 reference handoff deliberately called its boundary a candidate.
Pending Gate 1 approval, the following project decisions supersede those
candidates:

| Stage 0 candidate | Stage 1 Base boundary | Reason |
| --- | --- | --- |
| `layoutId` as input | Base derives the authored layout from `levelIndex`. | Avoid two authorities for level identity and preserve the compiled mapping. |
| `randomSource` as input | Input carries one validated `randomSeed`; Base creates the named `mulberry32-v1` stream. | Make a run immutable and reproducible without passing mutable behavior. |
| `cancelled` as a normal result | Confirmed exit returns `BaseRunError.cancelled` and no `RunOutput`. | Cancellation is not a solved or failed puzzle and must skip Post. |
| `actionCount` or elapsed time in Base output | Timing belongs to the neutral completed-run envelope; optional Lab traces stay diagnostic. | Keep normal Base output limited to gameplay facts required by Post and verification. |

These choices change the clone architecture and testability boundary, not the
observable puzzle rules. The evidence candidates remain preserved in
[the Stage 0 behavior report](../reference/base-layer/BEHAVIOR.md).

## Immutable RunInput

The canonical `ScrewPuzzleRunInput` contains exactly two readonly fields.

| Field | Producer | Base meaning | Runtime rule |
| --- | --- | --- | --- |
| `levelIndex` | Preparation selects an unlocked level. | Zero-based level identity used to derive the display number and authored layout. | `LevelIndex`: non-negative safe integer. |
| `randomSeed` | An injected production seed source, or a fixed Lab/test fixture. | Initial state for the single Base random stream used by color selection and shuffle. | `RunSeed`: integer in the uint32 range. |

Preparation should create the value with `createScrewPuzzleRunInput()`. The Base
public boundary validates it again before it instantiates a layout, creates a
scene node, registers listeners or commits any run-local state. The factory
rejects missing and extra own keys and returns a frozen canonical value. First
clear, progression, reward, route, display label, layout object, storage and
platform context are forbidden inputs.

### Derived display and layout

Base derives, but does not add to `RunInput`:

- display level: `levelIndex + 1`;
- authored layout array index: `levelIndex` for indices 0 through 7, otherwise
  `(levelIndex % 7) + 1`;
- authored layout identity: the item at that array index in
  `AUTHORED_LAYOUT_IDS` (`Customs1` through `Customs8`).

The repeat branch therefore cycles authored array indices 1 through 7 and does
not reuse array index 0 (`Customs1`). The factual identity selected by this rule
is returned as `resolvedLayoutId`. The rule comes from
[`REF-MEC-001`](../reference/base-layer/MECHANICS.md#ref-mec-001--authored-layout-mapping).

### Deterministic random stream

Base creates exactly one stream with `createMulberry32Random(randomSeed)` and
checks that its algorithm is `RUN_RANDOM_ALGORITHM`, whose frozen value is
`mulberry32-v1`. Base never reads the clock, storage, portal data or
`Math.random()`.

The stream is consumed in the reference order:

1. For each group of three authored holes, draw one of the five canonical screw
   colors and append that color three times.
2. Fisher-Yates shuffle the complete screw-color list.
3. Assign the shuffled list through the reference reverse-hole traversal.

For `N` holes this consumes `N / 3` color draws and `N - 1` shuffle draws. The
same `RunInput`, authored layout data and traversal order must produce the same
color choices, swap trace and final hole assignment. Distribution and traversal
evidence is in
[`REF-MEC-002`](../reference/base-layer/MECHANICS.md#ref-mec-002--triple-balanced-random-screw-colors).

## Factual RunOutput

Only a normally settled pass or puzzle failure creates a canonical
`ScrewPuzzleRunOutput`. Base builds the factual snapshot, validates it through
`validateScrewPuzzleRunOutput()`, detaches gameplay listeners and prevents later
terminal mutation before returning it.

| Fact | Base meaning |
| --- | --- |
| `outcome` | `passed/all-screws-cleared` or `failed/temporary-tray-full`. |
| `resolvedLayoutId` | Authored layout derived by Base from the input index. |
| `totalScrewCount` | Positive authored hole count for this layout. |
| `removedScrewCount` | Number of screws removed from authored plates, including screws later held in targets or the temporary tray. |
| `completedTargetBoxCount` | Number of committed three-screw target groups completed. |
| `remainingByColor` | Screws not yet committed into completed target groups; these counts may include screws parked in the temporary tray. |
| `temporaryTrayCommittedCount` | Settled screws committed in the five-slot temporary tray. |
| `outstandingReservationCount` | Uncommitted destination claims; always zero in terminal output. |
| `activeTransferCount` | Transfers still moving or settling; always zero in terminal output. |

Reward, first-clear, unlock, persistence, handoff, result-screen and navigation
decisions are not Base facts and cannot be appended to this exact output shape.
The unchanged input and timestamps belong to `ScrewPuzzleCompletedRun`, which
Preparation forms only after a successful normal Base output.

### Terminal invariants

Every returned output satisfies the neutral validator:

- total count is positive and divisible by three;
- every remaining color count is non-negative and divisible by three;
- completed target boxes equal `(total - sum of remaining colors) / 3`;
- removed screws are at least `completedTargetBoxCount * 3 +
  temporaryTrayCommittedCount`; completed-box screws and committed tray screws
  are disjoint removals, while partially filled target boxes may make the
  factual removed count larger;
- reservations and active transfers are zero;
- pass has no remaining screws, all screws removed and an empty temporary tray;
- failure has exactly five committed temporary screws and at least one remaining
  screw.

The failure check occurs only after the fifth temporary screw is committed and
no reservation remains. An in-flight reservation suppresses terminal failure
until the run settles. See
[`REF-MEC-008`](../reference/base-layer/MECHANICS.md#ref-mec-008--failure) and
[`REF-MEC-010`](../reference/base-layer/MECHANICS.md#ref-mec-010--progress-and-pass).

## Lifecycle result matrix

| Boundary | Base result | Output/envelope rule |
| --- | --- | --- |
| Valid start | Running state created from the frozen input. | No output yet. |
| All groups cleared and terminal work settled | Normal `passed` output. | Preparation may form a completed-run envelope and enter Post. |
| Five tray slots committed, no reservation/transfer, puzzle unresolved | Normal `failed` output. | Preparation may form a completed-run envelope and enter Post. |
| Exit modal dismissed | The same run resumes. | No output and no new run identity. |
| Exit confirmed | `BaseRunError.cancelled`. | No output, no completed-run envelope and no Post. |
| Invalid runtime input | `BaseRunError.invalid-input`. | Reject before run/scene mutation; no Post. |
| Unexpected initialization or runtime fault | `BaseRunError.runtime-error`. | Clean up owned resources; no output and no Post. |
| Time passes without a terminal action | Run remains active. | There is no normal gameplay timeout. |

A future host watchdog, if approved, is an integration failure boundary. It
must never be converted into a factual Base failure or timeout outcome.

## Ownership rule

Base owns puzzle state, deterministic layout/color derivation, gameplay
presentation and factual terminal settlement. It must remain directly runnable
with the neutral contract and Base-owned adapters only. It does not import or
resolve Gearbox, level progression, storage, save coordination, first-clear
handoff, wallet, portal or any other platform service.
