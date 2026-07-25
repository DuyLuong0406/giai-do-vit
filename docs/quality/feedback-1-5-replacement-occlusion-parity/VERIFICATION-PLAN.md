# Feedback 1.5 replacement/occlusion parity logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task | `corrective-feedback-1-5-replacement-occlusion-parity` |
| Producer layer | `base-layer` |
| Quality check | `qc-corrective-feedback-1-5-replacement-occlusion-parity` |
| Evidence mode | `logic-only` |
| Manual visual-review owner | `developer` |
| Failure authority | `feedback-1.5-replacement-occlusion-parity-20260725.md` |

QC verifies deterministic logic, machine-readable Cocos runtime state, reference
behavior and Web Mobile build/boot behavior. Codex captures no screenshots and
makes no viewport, visual-fidelity, game-feel or balancing claim. The reported
box flash still requires separate developer-owned subjective confirmation.

## Acceptance coverage

The review covers inherited acceptance IDs `BL-GD-001`,
`BL-CONFIG-001..002`, `BL-ELEMENT-001`, `BL-LEVEL-001..002`,
`BL-DURATION-001`, `BL-CON-001..010`, `F13-PHYS-001`,
`F13-BOX-BATCH-001` and `F13A-PLATE-ALPHA-001`. It also covers failure
oracles `F15-BOX-VISUAL-001` and `F15-OCCLUSION-001`, plus the directly
affected contracts `MEC-004`, `MEC-007`, `BL-LAB-COVERED` and
`BL-LAB-BOX-DRAIN`.

Tests must use the production domain, adapters, presentation components and
owning Lab/full-game routes, not a QC-only duplicate.

## Ordered scenarios and objective oracles

| Order | Scenario | Objective oracle |
| --- | --- | --- |
| 1 | `F15-BOX-CONTINUITY` | After replacement animation assigns the new palette and while a box lifecycle is `replacing`, every generic synchronize/maintenance path leaves both half `SpriteFrame` identities, `node.active`, local/world position, rotation and scale unchanged. Hold sibling B in that state while siblings A and C settle and force at least three generic synchronizations: B remains byte-for-byte unchanged, all three independent pipelines settle exactly once, and every non-null replacement finishes on its new palette. For a null/no-replacement result, the departure animation owns the state; generic sync cannot repaint, reactivate or reposition the departed box, settlement is exactly once and the final box is inactive with no replacement frame. |
| 2 | `F15-TRUE-OCCLUSION` | Exercise visible static owner plates at layers `top`, `top-1`, `top-2` and `top-3`. A screw with a remote strictly higher active plate but no polygon/contact overlap remains in `legalTapIds` and `beginTap` accepts it. A real strictly higher polygon overlap rejects with the exact blocker and unchanged puzzle checksum. Moving that blocker away in the live pre-tap sample accepts the same tap in the same cycle without a maintenance tick. Same-layer and lower-layer overlaps never block. Released/falling higher plates follow the same overlap-only rule: physical overlap blocks; mere existence does not. |
| 3 | `F15-VISIBILITY-HIERARCHY` | Presentation `active` plate IDs equal `snapshot.visiblePlateIds` exactly; dynamic physics membership is independent and cannot hide a visible static plate. The persistent `Plate -> Hole -> Screw` hierarchy remains intact: a present screw is parented to its home hole, an accepted transfer moves it to HUD ownership, rollback restores the identical screw to the identical home, and visibility toggles neither destroy nodes nor invalidate descendant input. |
| 4 | `F15-REGRESSION` | Run focused replacement/occlusion/hierarchy tests, the complete project suite, game-art contracts and production example. Run a deterministic solver/replay matrix of all 10 levels across 3 fixed seeds (30 cases), asserting legal-tap parity, checksum/replay parity, exact-once destination settlement and terminal/output accounting. Re-run F13 physics, box batch and plate-alpha contracts. |
| 5 | `F15-REFERENCE-SMOKE` | This is the first runtime smoke. Validate and serve the immutable compiled game reference; record package digest, entry point, boot markers, fatal/uncaught console count and objective runtime state/events relevant to replacement continuity and true overlap-only blocking. Do not modify the reference and do not use screenshots. |
| 6 | `F15-PROJECT-RUNTIME-SMOKE` | Only after the reference smoke completes, open the production `BaseLayerLab.scene`, then the full-game Gearbox route. Exercise the same box and tap sequences through production APIs, recording ordered lifecycle/frame/transform/active snapshots, live coverage verdicts, hierarchy/visibility state and zero Cocos runtime errors. One runtime trace must prove the order `reference -> BaseLayerLab -> full game`. |
| 7 | `F15-BUILD-BOOT` | Produce a fresh Creator `3.8.8` Web Mobile build from the reviewed source, serve its standalone entry point, and record objective boot/input markers, source/artifact digests, browser console summary and zero uncaught/fatal errors. |

## Verification commands and routes

Use the current local Codex Node executable when `node` is absent from `PATH`.

```text
node tools/validate-reference-package.mjs --package inputs/game-reference --json
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts test/contracts/*.test.ts test/gearbox/stage1/*.test.ts test/gearbox/stage3/*.test.ts test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
npm.cmd run test:game-art
npm.cmd run example
Cocos Skills REST: /health, authenticated project_info, scene_open, scene_context, debug_get_errors(limit=500), build_start(platform=web-mobile)
immutable reference static server/headless browser objective trace (first)
BaseLayerLab plus full-game production runtime objective trace (second)
fresh standalone Web Mobile serve/boot/input trace (third)
```

The focused suite must contain direct producer tests for the three concurrent
siblings, null replacement, every occlusion direction/layer case and exact
visibility/hierarchy equality. The 30-case solver/replay matrix must list every
level/seed and result rather than only an aggregate total.

## Mandatory independent evidence buckets

### Logic

Write `rounds/01/logic/test-output.txt` with exact commands, exit codes, totals,
the 30 level/seed rows and deterministic assertions for all
`F15-BOX-CONTINUITY`, `F15-TRUE-OCCLUSION`,
`F15-VISIBILITY-HIERARCHY` and `F15-REGRESSION` oracles.

### Runtime

Write `rounds/01/runtime/runtime-trace.json`. It must be machine-readable and
contain one ordered event sequence proving:

1. immutable reference validation, digest, serve/boot and objective smoke;
2. exact `/health` and authenticated `project_info` identity;
3. production `BaseLayerLab.scene` box/occlusion/hierarchy checkpoints;
4. full-game Gearbox smoke; and
5. `debug_get_errors(limit=500)` plus console summaries with zero fatal errors.

For box checkpoints record lifecycle, both frame identities, active, local/world
transform, sibling synchronization cause and settlement count. For occlusion
record screw/plate IDs, layers, polygons/live transforms, blocker IDs,
`legalTapIds`, tap result and before/after checksum. For hierarchy record exact
visible/active sets and plate/hole/screw parent IDs. The artifact contains facts
and logs only, never images.

### Build

Write `rounds/01/build/build-and-boot.txt` with the fresh Web Mobile build
request/result, Creator version, exact commit or dirty-source inventory,
source/artifact SHA-256 values, served entry point, objective boot/input
markers, browser console summary and zero uncaught/fatal errors.

Each bucket uses a distinct file and independent SHA-256 pin in the machine
quality check. Evidence cannot be reused across buckets.

## Failure criteria

Return `FIX_REQUIRED` for any generic synchronization mutation during
`replacing`; any old-frame resurrection; a missed, duplicated or cross-sibling
settlement; any layer-band rejection without true higher overlap; a missed
higher overlap; a one-tick-stale live coverage result; same/lower blocking;
visible/active set mismatch; broken persistent hierarchy; solver/replay,
contract or suite regression; reference-before-project order violation; Cocos
identity mismatch; runtime/console error; incomplete build/boot; missing,
stale or reused evidence.

`PASS` is allowed only when the latest independent round passes all
logic/runtime/build checks with no open finding. It does not imply developer
visual approval.
