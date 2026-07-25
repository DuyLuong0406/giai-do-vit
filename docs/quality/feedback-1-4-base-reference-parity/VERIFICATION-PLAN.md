# Feedback 1.4 Base reference-parity logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task | `corrective-feedback-1-4-base-reference-parity` |
| Producer layer | `base-layer` |
| Quality check | `qc-corrective-feedback-1-4-base-reference-parity` |
| Evidence mode | `logic-only` |
| Manual visual-review owner | `developer` |
| Failure authority | `F14-REFERENCE-PARITY-001` |

QC verifies objective logic, Cocos runtime state and Web Mobile build/boot
behavior. Codex captures no screenshots and makes no visual-fidelity,
game-feel or balancing claim. Those dimensions remain unassessed; any manual
visual review is developer-owned and outside this QC record.

## Acceptance coverage

The corrective review covers the task's inherited acceptance IDs
`BL-GD-001`, `BL-CONFIG-001..002`, `BL-ELEMENT-001`, `BL-LEVEL-001..002`,
`BL-DURATION-001`, `BL-CON-001..010`, `F13-PHYS-001`,
`F13-BOX-BATCH-001` and `F13A-PLATE-ALPHA-001`, with the following
Feedback 1.4 objective scenarios.

| Scenario | Objective oracle |
| --- | --- |
| `F14-DYNAMIC-PLATES` | Every ID in the production snapshot's `dynamicPlateIds` has an enabled Dynamic `RigidBody2D` while still secured; no secured plate outside that exact set is silently promoted. Released/falling plates remain Dynamic. |
| `F14-SCREW-PINS` | With 2+ present screw pins a dynamic plate is constrained and does not free-fall; with exactly 1 pin it can rotate/pivot while the remaining anchor distance stays within the production epsilon; with 0 pins all pin joints are disabled and the plate free-falls below `y=-900`. Reservation/removal disables the affected pin immediately; rollback restores it. |
| `F14-PLATE-HOLES` | Each `Hole:<id>` is owned by its plate and remains present after screw removal. A present screw inherits the plate's live translation/rotation through its home hole; transfer may move it to HUD ownership, and rollback restores the same screw to the same home hole and transform. |
| `F14-LIVE-COVERAGE` | Live world transforms/colliders are sampled before tap validation. Moving a blocker away immediately before a tap accepts the now-valid screw without waiting for a maintenance tick; moving a blocker over it immediately before a tap rejects it with zero puzzle mutation. Descendant screw/hole nodes remain valid input targets. |
| `F14-PLATE-ALPHA` | Exactly the two plate-half Sprite renderers use byte alpha `180` in secured/released/falling states. Hole, screw, HUD, tray, target-box, progress, background, terminal and ancestor/container renderers remain alpha `255`; no global opacity path is used. |
| `F14-PROGRESS` | Progress base and fill use the same source icon SpriteFrame identity. The base is tinted `(176,176,176,255)` and the overlay remains full-color. Fill is bottom-anchored and revealed vertically: `0% = 0/96`, `50% = 48/96`, `100% = 96/96`, width `148`, with no horizontal scale reveal. |
| `F14-REGRESSION` | The complete project test suite, game-art contracts and production example pass with no regression to transactions, destination batching, output accounting, Gearbox, progression or integration. |

Tests must exercise production domain/adapters/components and the owning Lab
route, not a duplicate QC-only implementation.

## Verification commands

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts test/contracts/*.test.ts test/gearbox/stage1/*.test.ts test/gearbox/stage3/*.test.ts test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
npm.cmd run test:game-art
npm.cmd run example
Cocos Skills REST: /health, project_info, scene_open, scene_context, debug_get_errors(limit=500), build_start(platform=web-mobile)
objective standalone Web Mobile boot/input trace with browser console capture and no screenshots
```

## Mandatory independent evidence buckets

### Logic

Write
`rounds/01/logic/test-output.txt` with command lines, exit codes, test totals
and deterministic assertions for every scenario above. Include exact
`dynamicPlateIds`, pin counts/transitions, hole/home ownership, pre-tap
accept/reject results, alpha targets and progress geometry at 0/50/100.

### Runtime

Write
`rounds/01/runtime/cocos-runtime-trace.json` with:

- `/health` and authenticated `project_info` identity for the exact project;
- the production `BaseLayerLab.scene` identity and component route;
- machine-readable plate body type, enabled pin count, plate/hole/screw world
  transforms, acceptance/rejection result and progress geometry checkpoints;
- 2+/1/0-pin physics observations, including final fall below `y=-900`;
- `debug_get_errors(limit=500)` returning zero errors after the full scenario.

The runtime artifact contains structured facts/logs only, never an image.

### Build

Write
`rounds/01/build/build-and-boot.txt` with a fresh Cocos Creator `3.8.8`
Web Mobile `build_start` result, source/artifact digests, build completion,
served standalone entry point, objective boot/input markers, browser console
summary and zero uncaught/fatal errors. It must identify the current commit or
exact dirty-source inventory used by the build.

Each bucket has its own file and SHA-256 in the machine quality check. One file
cannot satisfy multiple buckets.

## Failure criteria

Return `FIX_REQUIRED` for any failed oracle, stale pre-tap coverage decision,
incorrect body/joint lifecycle, missing persistent hole, screw not following
or restoring to its plate/home hole, alpha leakage, horizontal/wrong-icon
progress fill, failed regression, Cocos identity mismatch, runtime/console
error, incomplete build/boot, missing evidence or reused evidence file.

`PASS` is permitted only when the latest independent round passes every
logic/runtime/build check with no open finding. It never implies developer
visual approval.
