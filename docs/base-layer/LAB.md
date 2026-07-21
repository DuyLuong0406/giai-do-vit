# Giải Đố Vít — Base Layer Lab

## Status

This document specifies the future BaseLayerLab. The Stage 1 refreeze provides
headless contract/determinism tests only; no Lab, Cocos scene or playable slice
is implemented. The future Lab must call the same production `BaseLayer.run`
and exact catalog repository used by the game.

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

## Controls

- **Validate**: run schema/digest/hash/count/reference checks without creating
  a board.
- **Run**: freeze the request and full-board snapshot, then invoke production
  Base API.
- **Pause/Resume**: control development presentation/scheduling only.
- **Stop**: cancel through the production cleanup boundary.
- **Restart same seed**: create a new run with identical input and catalog
  digest.
- **Restart new seed**: generate or enter a seed before creating a new request.
- **Time scale**: development-only adapter excluded from duration evidence.
- **Copy evidence**: detach input, identities, output/error and trace JSON.
- **Save/replay scenario**: namespaced LabProfiles only, never production data.

## Live state

Show lifecycle, total random draw count (`tripleCount + holeCount`), shuffle
swap count (`holeCount`), terminal `index=0`/`swapIndex=0` no-op,
board/layer/plate/hole identities, assigned colors, per-color occurrence
counters, derived target queue, active box
colors/slots/reservations, five temporary slots, replacement/drain queues,
coverage contacts, active transfers, progress counts, plate body state and
terminal guard. Scene nodes are projections and cannot be edited to force a
domain result.

## Required scenarios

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

Every later scenario stores exact input, catalog file hash/canonical digest,
source-layout hash, runtime version, immutable snapshot digest, PRNG trace,
action trace, factual output or typed error and cleanup trace. Player-visible
work also records the actual Cocos Browser Preview URL, Google Chrome metadata,
viewport, DPR, locale and screenshots.

Reference images and actual captures stay in different evidence paths. A Lab
trace or Editor screenshot cannot approve visual fidelity. Duration evidence
must exclude development time scale and satisfy the qualified-player protocol.

## Independence and cleanup

The Lab composes Base domain/config/adapters and neutral primitives only. Stop,
cancel and error dispose owned listeners, schedules, tweens, transient nodes,
bodies and audio handles idempotently while preserving a detached inspection
record. It has no save, progression, reward, result presentation or navigation
authority.
