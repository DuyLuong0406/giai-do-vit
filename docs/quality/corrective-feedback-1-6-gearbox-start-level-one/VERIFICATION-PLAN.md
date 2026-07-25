# Feedback 1.6 Gearbox start-at-Level-1 logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task / layer | `corrective-feedback-1-6-gearbox-start-level-one` / `gearbox` |
| Quality check / evidence mode | `qc-corrective-feedback-1-6-gearbox-start-level-one` / `logic-only` |
| Manual visual-review owner | `developer` |
| Failure authority | `.agent-work/layers/gearbox/failures/feedback-1.6-start-level-one-20260725.md` |
| Failure SHA-256 | `a5491d4d9e107eb0603fab841898c9ee6e4efeea32d6519c84d6a5b9ec0de3d9` |
| Logic-only approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |

This check verifies the developer override that every cold boot, component
reconstruction and Reset starts at configured index `0` / display Level 1.
This deliberately differs from the reference's observed highest-unlocked
startup. QC records objective state/runtime/build facts only.

## Acceptance coverage

The check covers `F13-SEL-Z-001`, `F12-SEL-001`,
`GBX-S3-UI-CATALOG-001`, `GBX-S3-UI-STATES-001`,
`GBX-S3-UI-LOCKED-001`, `GBX-S3-UI-CHALLENGE-001`,
`GBX-S3-UI-BASE-RETURN-001`, `GBX-S3-COCOS-LAB-001`,
`GBX-S3-RUNTIME-BRIDGE-001`, `GBX-S3-IMPORT-001` and failure oracle
`F16-GBX-START-L1-001`.

## Deterministic scenarios and typed oracles

| Order | Scenario | Objective oracle |
| --- | --- | --- |
| 1 | `F16-GBX-COLD-BOOT` | Default controller/component has `levelIndex === 0`, `currentPlayableLevelIndex === 0`, selected index `0`, display Level 1, `playable`, Challenge enabled; index `1` is initially `locked`. READY reports Level 1/index 0. |
| 2 | `F16-GBX-RESET` | After browse and after a Level-1 clear unlocks Level 2, public bridge `reset()` creates a fresh fixture at Level 1 with Level 2 locked and no retained selection/run/mock progression. Repeated Reset is idempotent. |
| 3 | `F16-GBX-RECONSTRUCT` | Destroy/unmount after browse or clear, then reconstruct shipped component. The new controller emits READY at index 0; no module/static/global bridge state retains prior selection/progression. |
| 4 | `F16-GBX-LIVE-PROGRESSION` | Before reset, successful Level 1 pass advances mock progression to index 1; Level 2 becomes playable and can be browsed/challenged/returned within the same session. Existing Preparation/Post remains typed and functional. |
| 5 | `F16-GBX-DEFAULT-SYNC` | Runtime default constant, component initialization/reset fallback, editor panel default fields and build smoke expectations agree on the Level-1 fixture. No executable/default `default-in-progress-level-6`, `levelIndex: 5` or `currentPlayableLevelIndex: 5` remains. |
| 6 | `F16-GBX-BOUNDS` | Previous at 0 stays 0; valid browse is bounded at 9; Next at 9 stays 9; invalid/fractional/out-of-range inputs retain typed errors; no wrap. |
| 7 | `F16-GBX-PERSISTENCE-BOUNDARY` | Reset affects only GearboxLab's mock/default session. Integration/retention persistence, exact-once save, replay, unlock and catalog-completion contracts remain unchanged and passing. |
| 8 | `F16-GBX-FRESH-BUILD` | Fresh Creator 3.8.8 Web Mobile launches `GearboxLab.scene`; standalone READY/bridge state reports Level 1/index 0, Level 2 locked and Challenge enabled. Challenge starts Base Level 1; cancel/return and reset settle cleanly with zero fatal/uncaught errors. |

## Verification commands and routes

```text
node tools/run-typescript.mjs --test --test-isolation=none --test-name-pattern="F16-|default|reset|reconstruct|locked|0..9" test/gearbox/stage3/cocos-gearbox-lab-controller.test.ts test/gearbox/stage3/cocos-gearbox-lab-source-contract.test.ts test/gearbox/stage3/gearbox-lab.test.ts test/gearbox/stage3/selector-preparation.test.ts
node tools/run-typescript.mjs --test --test-isolation=none test/gearbox/stage1/*.test.ts test/gearbox/stage3/*.test.ts test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts test/contracts/*.test.ts test/gearbox/stage1/*.test.ts test/gearbox/stage3/*.test.ts test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
npm.cmd run test:game-art
npm.cmd run example
git -c safe.directory=D:/downloads/CocosProjects/giai-do-vit-dev-lf diff --check
Cocos Skills REST: /health, project_info, scene_open, scene_context, debug_get_errors(limit=500)
Gearbox bridge: state(), next(), challenge(), cancel(), reset(); destroy/reopen shipped scene
Creator 3.8.8 CLI: fresh web-mobile build with GearboxLab.scene start
headless standalone objective bridge/log trace; no images
```

## Mandatory independent evidence buckets

- `rounds/01/logic/test-output.txt`: cold boot, Reset, reconstruction,
  Level-1 clear/Level-2 unlock, bounds, default sync, persistence, full suite
  and source hashes.
- `rounds/01/runtime/runtime-trace.json`: objective sequence `cold boot ->
  browse -> Level 1 clear -> Level 2 browse/challenge/return -> reset ->
  destroy/reconstruct`, including scenario, selections, state kinds,
  progression, bridge lifecycle, typed results and errors.
- `rounds/01/build/build-and-boot.txt`: fresh build/version, hashes, launch
  scene, standalone READY/state, Level-1 Base start/cancel/return, reset and
  zero fatal/uncaught errors.

Each bucket is a distinct non-image file and gets its own SHA-256 pin.

## Failure criteria

Return `FIX_REQUIRED` if boot, Reset or reconstruction selects nonzero; Level 1
is not playable/Challenge-enabled; Level 2 is not initially locked; old state
survives; Level 1 cannot unlock/run Level 2 in-session; defaults diverge or an
executable default still starts Level 6; bounds/persistence regress; fresh build
does not boot Level 1; or runtime/build/stale/missing/reused evidence fails.

`PASS` requires a current independent logic/runtime/build round with no open
finding and does not imply developer visual approval.
