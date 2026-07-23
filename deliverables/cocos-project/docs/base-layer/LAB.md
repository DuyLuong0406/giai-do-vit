# Giải Đố Vít — Base Layer Lab

## Status

Stage 2 now provides the production-facing `GameBaseLayer`, exact runtime
repository, domain, solver/replay APIs, `CocosBaseRunDriver`, concrete Cocos
scene ports, serialized `CocosBaseLayerComponent`, and a ten-level
`BaseLayerLabComponent`. The Lab delegates directly to the same production
component and accepts only `levelIndex` plus `randomSeed`; it has no duplicate
puzzle implementation. Headless Base verification passes, while Creator scene
wiring, standalone-web smoke and logic-only runtime QC remain open. No Gate 2
or QC PASS is claimed by this document.

## Available production and adapter API

The implemented domain surface available to a later adapter includes:

- immutable `snapshot()` state and deterministic state checksum;
- `beginTap()` followed by explicit `settleTransfer()`;
- `pendingLifecycleActions()`, `settleReplacement()` and `settleDrain()`;
- `updateCoverageContact()` and `updatePlateTransform()` for current coverage;
- `updatePlateMotion()` and `settlePlateMaintenance()` for the
  `secured -> released -> falling -> removed` lifecycle;
- `tapAndSettleLifecycle()` and `legalTapIds()` for solver/replay verification.

These are production domain APIs, not Lab-only shortcuts. The implemented
`CocosBaseRunDriver` owns orchestration through injected input, presentation,
scheduling, physics and audio ports. The scheduling port supplies the exact
one-second plate-maintenance cadence; the domain still owns callback semantics
and strict `localY < -900` removal, not a wall clock. The concrete runtime and
Lab use the same ports rather than bypassing them.

## Editable request

Before a run, the Lab exposes only the complete immutable request:

- `levelIndex`, constrained to explicit entries 0–9, plus an unsafe mode for
  missing/out-of-range tests;
- `randomSeed` as uint32, with fixed presets `0`, `305419896`, `3735928559`
  and a “generate production seed” action that creates the seed before forming
  input;
- scenario/replay name stored in the Lab profile, never in `RunInput`.

The editor cannot change an active snapshot or write production profiles.

## Read-only inspection

Before Run becomes available, show:

- catalog ID/version/status/runtime-approval flag, file hash and canonical
  digest;
- level index/ID/revision, direct/explicit-repeat provenance and reused entry;
- source layout/path/hash and exact layer/plate/hole/triple counts;
- confirmation that all source layers, plates, ordering and transforms are
  included;
- view, tap input, whole-board colors, plate lifecycle, destination, coverage,
  motion, progress, terminal and tutorial profiles;
- derived target queue, first-three initial box colors, replacement remainder
  and serialized box order;
- source asset/audio IDs, exact five-cue Base selection and missing runtime-path
  readiness;
- provisional first-clear value and the project measurement protocol;
- AJV and semantic validation result.

External quality checkpoint IDs may be shown in a separate comparison panel
loaded from QC-owned metadata. They must be labelled external and cannot be
passed into the repository or `run()`.

## Implemented controls

- **Run level**: clamp `levelIndex` to 0â€“9, freeze it with a uint32 seed, then
  invoke `CocosBaseLayerComponent.runLevel()`.
- **Previous/next level**: select one exact configured entry without fallback.
- **Fixed seeds**: run seed `0`, `0x12345678`, or `0xdeadbeef`.
- **Random seed**: create a production-compatible uint32 before forming input.
- **Stop**: call the production `requestCancel()` boundary; repeated stop is
  idempotent.
- **Run on load**: optional serialized Lab flag; the planned runtime scene sets
  it to `false`.

The development-only Web smoke surface also binds `Digit1`â€“`Digit0` to levels
1â€“10, left/right arrows to selection, Enter to `runSelected()` and Escape to
the production cancellation boundary. Escape cancels a Base run even when it
was started by `CocosBaseLayerComponent.autoStart` and is not tracked by the
Lab promise. Deterministic console markers use the
`[GIAI_DO_VIT_BASE_LAB_*]` prefix for keyboard readiness, selection, run,
cancellation request, state, completion and error. This surface calls only the
production component API and exists so isolated-world browser automation can
verify logic without page-global bridge access or screenshots.

## Live state contract

Show lifecycle, total random draw count (`tripleCount + holeCount`), shuffle
swap count (`holeCount`), terminal `index=0`/`swapIndex=0` no-op,
board/layer/plate/hole identities, assigned colors, per-color occurrence
counters, derived target queue, active box
colors/slots/reservations, five temporary slots, replacement/drain queues,
coverage contacts, full plate transforms, dynamic/local-y state, active
transfers, pending replacement/drain actions, active replacement/drain
counters, progress counts, plate lifecycle and terminal guard. The checksum
must bind those facts. Scene nodes are projections and cannot be edited to
force a domain result.

## Required scenarios

All scenarios in this table remain Lab obligations. Corresponding headless
domain tests are useful evidence but do not complete the Cocos Lab or its
player-visible checks.

| Scenario ID | Purpose | Acceptance |
| --- | --- | --- |
| `BL-LAB-LOAD-ALL` | Resolve all ten indices and inspect complete source hash/count/profile/media closure. | `BL-CONFIG-001`, `BL-CONFIG-002`, `BL-LEVEL-001`, `BL-LEVEL-002` |
| `BL-LAB-LOAD-ERROR` | Extra request field, missing index, wrong catalog digest, wrong source hash/count and unresolved media all fail before interaction. | `BL-CON-001`, `BL-CON-002`, `BL-CON-009` |
| `BL-LAB-DETERMINISM` | Run every entry twice for each declared seed; compare draw/swap/assignment/target-queue/start digests; prove one shuffle draw/swap per hole, terminal `0 <-> 0`, and no assignment/queue change from that no-op. | `BL-CON-003` |
| `BL-LAB-COVERED` | Tap a covered screw and inspect unchanged puzzle accounting plus rejection feedback. | `BL-CON-006` |
| `BL-LAB-BOX-DRAIN` | Commit a target triple; verify shake `[4,-8,4]` over `[.05,.1,.05]` s ×3, departure y 0→500/.3 s, .1 s wait, replacement y 500→0/.1 s, .1 s activation and cues; consume the next queued color in serialized box order; drain a compatible temporary screw. | `BL-GD-001`, `BL-ELEMENT-001`, `BL-CON-006` |
| `BL-LAB-PASS` | Settle the final required box and verify one factual pass with no Post-owned fields. | `BL-CON-004` |
| `BL-LAB-TRAY-FAIL` | Commit five incompatible temporary screws with no reservation/drain and verify one factual failure. | `BL-CON-005` |
| `BL-LAB-EXIT` | Dismiss exit, continue the same run, then confirm and verify typed cancellation/no output. | `BL-CON-007`, `BL-CON-008` |
| `BL-LAB-DURATION` | Record board-ready to settled-pass data for all ten entries and three seeds. | `BL-DURATION-001` |
| `BL-LAB-INDEPENDENT` | Run with no concrete Gearbox, retention, storage, wallet or platform service. | `BL-CON-010` |

## Evidence output

Every Lab scenario stores exact input, catalog file hash/canonical digest,
source-layout hash, runtime version, immutable snapshot digest, PRNG trace,
action trace, factual output or typed error and cleanup trace. Project QC is
logic-only: it verifies runnable state, settlement behavior, cleanup, all ten
config lookups and standalone-web execution. It does not capture screenshots
or compare visual fidelity. Duration evidence must exclude development time
scale and satisfy the qualified-player protocol.

## Independence and cleanup

The Lab composes Base domain/config/adapters and neutral primitives only. Stop,
cancel and error dispose owned listeners, schedules, tweens, transient nodes,
bodies and audio handles idempotently while preserving a detached inspection
record. It has no save, progression, reward, result presentation or navigation
authority.
