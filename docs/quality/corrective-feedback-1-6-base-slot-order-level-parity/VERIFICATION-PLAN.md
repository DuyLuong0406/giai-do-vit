# Feedback 1.6 Base slot-order and ten-level parity logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task / layer | `corrective-feedback-1-6-base-slot-order-level-parity` / `base-layer` |
| Quality check / evidence mode | `qc-corrective-feedback-1-6-base-slot-order-level-parity` / `logic-only` |
| Manual visual-review owner | `developer` |
| Failure authority | `.agent-work/layers/base-layer/failures/feedback-1.6-slot-render-order-level-parity-20260725.md` |
| Failure SHA-256 | `95f05c3b7206c6f1731b43988361603b5219b139d4cefe0e4bc7893a7d70fc92` |
| Logic-only approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |

This check verifies objective source, hierarchy, runtime, catalog,
solver/replay and build facts. It records no screenshot, viewport, subjective
visual-fidelity, game-feel or balancing judgment. The immutable reference is
`valid-with-gaps`; incomplete authoritative runtime/visual coverage for Levels
3–10 remains unassessed.

## Acceptance coverage

The check covers `BL-GD-001`, `BL-CONFIG-001`, `BL-CONFIG-002`,
`BL-ELEMENT-001`, `BL-LEVEL-001`, `BL-LEVEL-002`, `BL-DURATION-001`,
`BL-CON-001` through `BL-CON-010`, `F13-PHYS-001`,
`F13-BOX-BATCH-001`, `F13A-PLATE-ALPHA-001` and failure oracle
`F16-BASE-SLOT-ORDER-001`.

All checks exercise production Base contracts, presentation ports,
`CocosBaseLayerComponent`, and the owning Lab/full-game route. A QC-only
gameplay or scene duplicate cannot satisfy an oracle.

## Deterministic scenarios and typed oracles

| Order | Scenario | Objective oracle |
| --- | --- | --- |
| 1 | `F16-BASE-ROOT-ORDER` | Production diagnostics expose ordered `BaseRuntime` children. Exactly one runtime-only `TemporaryTrayBackdropRoot` exists and `backgrounds < backdropIndex < boardIndex < hudIndex < active overlay`. Repeated mount/synchronize/dispose does not duplicate or reorder it. |
| 2 | `F16-BASE-SLOT-PARENTS` | `TemporaryTray` and exactly five `TrayHole:0..4` nodes parent to `TemporaryTrayBackdropRoot`. Their parent/positions remain stable after accepted input, rollback, settlement and cancel. No target box, target hole, progress, close, result or exit node moves there. |
| 3 | `F16-BASE-FOREGROUND-SCREWS` | Plate-owned screws remain `Plate -> Hole -> Screw` below `BoardRoot`. In-flight and tray-settled screws are in foreground `HudRoot`; target-settled screws remain under unchanged `TargetBox` branches. Rollback restores the identical home and local zero. |
| 4 | `F16-BASE-HUD-STABILITY` | Three target boxes, target holes and all other HUD/overlay contracts stay in their existing branches. Target-box replacement/capacity/palette/exact-once settlement, F15 continuity and true-overlap input remain unchanged. |
| 5 | `F16-BASE-PERSISTED-SCENES` | `BaseLayerLab.scene` and `GearboxLab.scene` keep valid serialized `BaseRuntime`, `BoardRoot`, `HudRoot`, production component and catalog bindings. The new backdrop is runtime-created; no serialized scene JSON hand-edit is used. |
| 6 | `F16-BASE-LEVEL-CATALOG` | Levels 1–8 remain content-addressed to `Customs1..8`; Level 9 repeats Level 3/`Customs3`; Level 10 repeats Level 4/`Customs4`. Exact hashes/counts match the table below. Box/tray capacities, three-color draw, visibility/dynamic windows, true-overlap and terminal contracts do not drift. |
| 7 | `F16-BASE-SOLVER-REPLAY` | Indices `0..9` × seeds `0x00000000`, `0x12345678`, `0xdeadbeef` yield 30/30 solved deterministic replays with legal-tap/checksum parity, exact terminal accounting and zero outstanding settlement. Existing focused parity stays 55/55. |
| 8 | `F16-BASE-RUNTIME-TEN` | Via the production Lab bridge, run indices `0..9` at seed `0x12345678`. For every level record ID/index, source ID/hash, counts, root order and five slot parents; accept one solver-proven legal screw; cancel with a clean typed settlement and zero runtime/Cocos error. |
| 9 | `F16-BASE-FRESH-BUILD` | A fresh Creator 3.8.8 Web Mobile artifact contains both shipped scenes, boots the full-game entry at Level 1, starts Base Level 1, exposes correct root/slot hierarchy, accepts one legal input, cancels cleanly and reports zero fatal/uncaught errors. |

## Locked Level 1–10 catalog facts

| Display | ID | Source | SHA-256 | L/P/H/T | Entry |
| ---: | --- | --- | --- | --- | --- |
| 1 | `level-01` | `Customs1` | `d3f8bf9558c06f13e3aa30644adb3aed3e5f685ee744255783445da2e5e404ea` | 1/4/15/5 | direct |
| 2 | `level-02` | `Customs2` | `5227e027d1950635faaa73ef373281bea3a631e5cba305a67b728a550429ea39` | 3/6/24/8 | direct |
| 3 | `level-03` | `Customs3` | `aacae19f0a8f9da9819c1948514f810777e78a1b6463dbc2d66c104c9e51ab80` | 8/15/57/19 | direct |
| 4 | `level-04` | `Customs4` | `ff889e188feecb5d41b15f43dbf90b0d22a43158387d62d715ce108b5eddb3bd` | 4/13/48/16 | direct |
| 5 | `level-05` | `Customs5` | `b1b4ca25deca8e2d332bc4437723e6656109a318311ce0c2653ba348395f6078` | 4/11/39/13 | direct |
| 6 | `level-06` | `Customs6` | `f99fe53f3047a423630f39ff83fd48ecbdbf8674e0b027b8363b1d1ecbed6526` | 4/13/48/16 | direct |
| 7 | `level-07` | `Customs7` | `ded2c974899290509022d77bd644a159198c136bea99365475b69bee6b39e434` | 6/18/69/23 | direct |
| 8 | `level-08` | `Customs8` | `de782372537908826d2088b3652a0d753818ba6f49a3d001e189a7bab5656483` | 8/24/93/31 | direct |
| 9 | `level-09` | `Customs3` | `aacae19f0a8f9da9819c1948514f810777e78a1b6463dbc2d66c104c9e51ab80` | 8/15/57/19 | repeat Level 3 |
| 10 | `level-10` | `Customs4` | `ff889e188feecb5d41b15f43dbf90b0d22a43158387d62d715ce108b5eddb3bd` | 4/13/48/16 | repeat Level 4 |

## Verification commands and routes

```text
node tools/validate-reference-package.mjs --package inputs/game-reference --json
node tools/run-typescript.mjs --test --test-isolation=none --test-name-pattern="F16-|slot|root order|hierarchy" test/base-layer/stage2/cocos-adapters.test.ts test/base-layer/stage2/cocos-components.test.ts test/base-layer/stage2/cocos-import-contract.test.ts
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/runtime-config.test.ts test/base-layer/stage2/solver-replay.test.ts
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts test/contracts/*.test.ts test/gearbox/stage1/*.test.ts test/gearbox/stage3/*.test.ts test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
npm.cmd run test:game-art
npm.cmd run example
git -c safe.directory=D:/downloads/CocosProjects/giai-do-vit-dev-lf diff --check
Cocos Skills REST: /health, project_info, scene_open, scene_context, debug_get_errors(limit=500)
Base Lab bridge: runLevel(index, 0x12345678), diagnostics(), legal input, cancel() for index 0..9
Creator 3.8.8 CLI: fresh web-mobile build with GearboxLab.scene start
headless standalone objective boot/bridge/input/cancel trace; no images
```

## Mandatory independent evidence buckets

- `rounds/01/logic/test-output.txt`: commands, exits, root/slot/hierarchy
  assertions, locked catalog table, all 30 solver rows, complete-suite totals
  and reviewed source hashes.
- `rounds/01/runtime/runtime-trace.json`: project identity and ten-level rows
  containing catalog facts, root indices, five slot parents, target/HUD
  parents, screw ancestry/transfer, legal input, cancellation and errors.
- `rounds/01/build/build-and-boot.txt`: fresh build result/version, source and
  artifact hashes, included scenes, Level-1 boot/Base input/cancel markers and
  zero fatal/uncaught errors.

Each bucket is a distinct non-image file and gets its own SHA-256 pin.

## Failure criteria

Return `FIX_REQUIRED` for `backdropIndex >= boardIndex`,
`boardIndex >= hudIndex`, missing/duplicate backdrop, any empty slot outside
it, any active screw behind it, unrelated HUD relocation, broken hierarchy or
rollback, invalid/hand-edited scenes, level hash/count/mapping drift,
solver/replay or 55/55 regression, any ten-level mount/input/cancel failure,
non-Level-1 fresh entry, runtime/build error, stale/missing/reused evidence.

`PASS` requires a current independent logic/runtime/build round with no open
finding and does not imply developer visual approval.
