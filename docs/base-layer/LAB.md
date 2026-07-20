# Giải Đố Vít — Base Layer Lab

## Status

This approved Gate 0 document specifies the future BaseLayerLab. No Lab or
playable slice is claimed implemented. Stage 2 must create a project-owned dockable panel
and Cocos preview path that calls the same production `BaseLayer.run` and catalog
repository used by the game.

## Editable request and catalog inspection

Before a run, the Lab exposes only the complete immutable input:

- `levelIndex` constrained to explicit catalog entries 0–9, plus an unsafe mode
  for missing/out-of-range tests;
- `randomSeed` as uint32 with fixed presets `0`, `305419896`, `3735928559` and a
  production-seed request;
- named scenario/replay identity in the Lab profile, never in RunInput.

Read-only inspection must show:

- catalog ID/version/digest and resolved `levelId/revision`;
- provenance and target IDs (visibly labelled metadata-only);
- phases, selected source evidence/hash, resolved plate/hole totals and derived
  stable IDs;
- palette, `per-phase` assignment scope, single-stream phase order, per-phase
  draw/color/shuffle traces, rack, rotation, locks, tutorial, timer, media and
  duration target;
- resolved camera/safe-area/copy/tutorial-target/phase-target/QC references;
- JSON Schema and semantic validation result before Run is enabled;
- the canonical frozen-start validation context as identity, phase count and
  ordered palette totals only, with definition/geometry explicitly absent.

The editor can load a deliberately invalid catalog fixture, but cannot mutate an
active production snapshot or overwrite production profiles.

## Controls

- **Validate**: run schema and semantic checks without constructing a board.
- **Run**: freeze request/snapshot and invoke the production Base API.
- **Pause/Resume**: presentation/scheduler control only; no config mutation.
- **Stop**: explicit Lab cancellation and idempotent cleanup.
- **Restart same seed**: new run with byte-identical input/catalog digest.
- **Restart new seed**: request a new seed before creating a new input.
- **Time scale**: development-only adapter, excluded from acceptance timing.
- **Copy input/output/trace/digest**: detached JSON evidence.
- **Save/replay named scenario**: namespaced `LabProfiles`, never Production.

## Live state

Show lifecycle, phase, board angle, remaining plate/hole/screw IDs, coverage
counts, rack slot/reservation/color state, pending triple, lock counts/effects,
tutorial step, display timer, random draw count, active transfers, removed and
remaining screw facts. Scene nodes may be inspected as projections but cannot
be edited to force a result.

## Required scenarios

| Scenario ID | Purpose | Acceptance |
| --- | --- | --- |
| `BL-LAB-LOAD-01` | Load all ten exact indices; show snapshot, both digests and the pre-interaction context bridge. | `BL-CONFIG-001/002`, `BL-LEVEL-001` |
| `BL-LAB-LOAD-ERR` | Missing index, corrupt hash, wrong snapshot identity, invalid start facts, unknown layer/asset and malformed transform all fail before interaction. | `BL-CON-002/009` |
| `BL-LAB-L01-TUTORIAL` | Level 1 seed 0 shows ordered start totals `0/3/0/0/0`, first triple and pass. | `BL-GD-001`, `BL-CON-003/004/006` |
| `BL-LAB-L02-ROTATE` | Valid/invalid drag, coverage refresh and same-seed replay. | `BL-LEVEL-002`, `BL-CON-003/006` |
| `BL-LAB-L03-PHASES` | Level 3 seed 0 shows two phases, 57 screws and ordered totals `15/24/12/6/0`; show independent phase inventories for all declared seeds, then clear both phases without duplicated IDs. | `BL-LEVEL-001/002`, `BL-CON-003/004` |
| `BL-LAB-L04-LOCK` | Count 4 to 0 and apply phase effect once. | `BL-ELEMENT-001`, `BL-CON-006` |
| `BL-LAB-RACK-FAIL` | Commit five playable positions with no triple and settle fail. | `BL-CON-005` |
| `BL-LAB-EXIT` | Dismiss then confirm exit on the same snapshot. | `BL-CON-007/008` |
| `BL-LAB-DURATION` | Record interactive-to-terminal timing for every level/seed. | `BL-DURATION-001` |
| `BL-LAB-INDEPENDENT` | Run with no Gearbox, retention, storage, wallet or platform implementation. | `BL-CON-010` |

## Evidence output

Each later flow slice stores the immutable input/catalog digest, resolved
snapshot digest, canonical start context, exact Base success wrapper or error,
five-key envelope, action trace, state/output JSON, test output and current
Chrome screenshots under its own evidence folder. The context is stored as
separate evidence and is never inserted into input, output or envelope. Movement traces include
waypoints, coordinate transforms, duration/easing, scale/rotation and normalized
intermediate checkpoints.

Player-visible screenshots must come from Cocos Browser Preview opened in
Google Chrome at the recorded viewport, scenario, seed and config version.
Reference screenshots remain separate target evidence. A headless trace or
Editor screenshot cannot self-approve visual fidelity.

## Independence and cleanup

The Lab composes only Base-owned domain/config/adapters and neutral run/error
primitives. It has no concrete Gearbox, progression, save, wallet, map, energy,
shop or platform dependency. Stop/cancel/error disposes input listeners,
schedules, tweens, transient nodes, physics bodies and audio handles while
keeping the final inspection record visible until the developer clears it or
starts another run.
