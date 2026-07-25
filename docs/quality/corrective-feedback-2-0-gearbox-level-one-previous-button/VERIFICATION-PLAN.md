# Feedback 2.0 Level-1 Previous button logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task / layer | `corrective-feedback-2-0-gearbox-level-one-previous-button` / `gearbox` |
| Quality check / mode | `qc-corrective-feedback-2-0-gearbox-level-one-previous-button` / `logic-only` |
| Failure oracle | `F20-GBX-L1-PREVIOUS-FLASH-001` |
| Failure evidence | `.agent-work/layers/gearbox/failures/feedback-2.0-level-one-previous-button-flash-20260725.md` |
| Failure SHA-256 | `fdcf728632130302da1af85db3dbbed7c622cd22e6b55ddf14721a825f3610a4` |
| Logic-only approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Manual visual-review owner | `developer` |

This check verifies serialized navigation state, synchronous startup ordering,
finite selector projections, Cocos runtime and build facts only. It records no
screenshot, viewport, visual-fidelity, game-feel or balancing judgment.

## Acceptance coverage

The check covers `F13-SEL-Z-001`, `F12-SEL-001`,
`GBX-S3-UI-CATALOG-001`, `GBX-S3-UI-STATES-001`,
`GBX-S3-UI-LOCKED-001`, `GBX-S3-UI-CHALLENGE-001`,
`GBX-S3-UI-BASE-RETURN-001`, `GBX-S3-COCOS-LAB-001`,
`GBX-S3-RUNTIME-BRIDGE-001`, `GBX-S3-IMPORT-001`,
`F16-GBX-START-L1-001`, `F19-GBX-COLD-BOOT-CALLOUT-001` and corrective
oracle `F20-GBX-L1-PREVIOUS-FLASH-001`.

## Deterministic scenarios and objective oracles

| Scenario | Objective oracle |
| --- | --- |
| `F20-SERIALIZED-NAVIGATION` | Shipped `GearboxLab.scene` serializes exact `PreviousLevelButton` UUID `6a8ytfNAtAwKnsK3Sb+mzk` inactive. Exact `NextLevelButton` UUID `f9n6DM2jpMpZAZljj0IKyq` remains active. Component bindings remain unchanged and the scene change uses approved Cocos REST/save, not hand-edited JSON. |
| `F20-SYNCHRONOUS-PENDING-STATE` | Before selector visibility, bridge publication or async initialization, `#initializePendingSelectorPresentation()` synchronously sets Previous node inactive and all pending controls noninteractive. It does not hide Next. |
| `F20-LEVEL-1-BOUNDS` | Fresh index `0` / display Level 1 has `previousAvailable=false`, Previous node inactive, `nextAvailable=true` and Next node active. Previous input stays bounded at index 0 with no wrap. |
| `F20-LEVEL-2-PLUS` | Valid selections at indices `1..9` project `previousAvailable=true` and activate Previous. Indices `0..8` retain Next availability; index `9` alone hides Next. Locked/completed/playable state does not corrupt finite navigation bounds. |
| `F20-RESET-RECONSTRUCT` | Browse away from Level 1, then reset or destroy/reconstruct. Fresh projection returns to index 0 with Previous inactive, Next active and F19 callouts safely inactive before READY. |
| `F20-GEARBOX-REGRESSION` | Focused and complete Gearbox/integration/retention/current-source suites preserve Level-1 startup, genuine state callouts, Challenge flow, live progression, Preparation/Post, saving and persistence. |
| `F20-COCOS-RUNTIME` | Exact Cocos identity and scene context report Previous inactive and Next active before READY. Production bridge traces Level 1, Level 2+, upper bound, reset and reconstruction node/projection states with zero errors. |
| `F20-FRESH-WEB-BUILD` | Fresh Creator 3.8.8 `web-mobile-f23` launches shipped GearboxLab, boots Level 1 with Previous absent and Next available, exercises Level 2+ and reset, and reports zero fatal/uncaught errors. |

## Verification commands and routes

```text
node --import tsx --test --test-reporter=spec --test-isolation=none --test-name-pattern="F20-|PreviousLevelButton|previousAvailable|finite bounds|reset|reconstruct" test/gearbox/stage3/cocos-gearbox-lab-source-contract.test.ts test/gearbox/stage3/cocos-gearbox-lab-controller.test.ts test/gearbox/stage3/gearbox-lab.test.ts
node --import tsx --test --test-reporter=spec --test-isolation=none test/gearbox/stage1/*.test.ts test/gearbox/stage3/*.test.ts test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
node --import tsx --test --test-reporter=spec "test/**/*.test.ts"
node tools/agent-workspace.mjs validate --project <project-root> --full --json
node --test tools/test/game-art-contracts.test.mjs tools/test/game-art-batch.test.mjs
node tools/run-typescript.mjs examples/vertical-slice/run.ts
git -c safe.directory=D:/downloads/CocosProjects/giai-do-vit-dev-lf diff --check
Cocos Skills REST: exact /health, project_info, asset_refresh, scene_context, exact node inspection, debug_get_errors(limit=500)
Production Gearbox bridge: cold boot state, next/select Level 2+, upper bound, reset, reconstruct
Creator 3.8.8 CLI: fresh web-mobile-f23 plus objective standalone boot/marker trace
```

## Mandatory round evidence

Each bucket owns a distinct non-image, SHA-256-pinned file:

- `rounds/01/logic/test-output.txt`: focused scene/startup/navigation tests,
  complete Gearbox/current-source suites, validators and reviewed hashes.
- `rounds/01/runtime/runtime-trace.json`: exact Cocos identity, persisted node
  states and pre-READY/Level-1/Level-2+/upper-bound/reset/reconstruct facts.
- `rounds/01/build/build-and-boot.txt`: fresh f23 build result, artifact hashes,
  launch scene, objective navigation/READY markers and zero fatal errors.

## Failure criteria

Return `FIX_REQUIRED` if Previous serializes active; pending startup exposes or
enables it; Level 1 has Previous or lacks Next; indices 1–9 lack Previous;
index 9 retains Next; finite bounds wrap; reset/reconstruction restore stale
navigation; F19 callouts regress; runtime/build fails; or evidence is stale,
missing or reused.

`PASS` requires current independent logic/runtime/build evidence with no open
finding and does not imply developer visual approval.
