# Feedback 1.9 cold-boot callout flash logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task / layer | `corrective-feedback-1-9-gearbox-cold-boot-callout-flash` / `gearbox` |
| Quality check / mode | `qc-corrective-feedback-1-9-gearbox-cold-boot-callout-flash` / `logic-only` |
| Failure oracle | `F19-GBX-COLD-BOOT-CALLOUT-001` |
| Failure evidence | `.agent-work/layers/gearbox/failures/feedback-1.9-cold-boot-completed-flash-20260725.md` |
| Failure SHA-256 | `ce49aba4a85ab4ac2531ab69853014b285cd7c7bd0d0fa3a98e946672e14edfe` |
| Logic-only approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Manual visual-review owner | `developer` |

This check verifies serialized node state, synchronous startup ordering,
selector projection, Cocos runtime and build facts. It records no screenshot,
viewport, visual-fidelity, game-feel or balancing judgment.

## Acceptance coverage

The check covers `F13-SEL-Z-001`, `F12-SEL-001`,
`GBX-S3-UI-CATALOG-001`, `GBX-S3-UI-STATES-001`,
`GBX-S3-UI-LOCKED-001`, `GBX-S3-UI-CHALLENGE-001`,
`GBX-S3-UI-BASE-RETURN-001`, `GBX-S3-COCOS-LAB-001`,
`GBX-S3-RUNTIME-BRIDGE-001`, `GBX-S3-IMPORT-001`,
`F16-GBX-START-L1-001` and corrective oracle
`F19-GBX-COLD-BOOT-CALLOUT-001`.

## Deterministic scenarios and objective oracles

| Scenario | Objective oracle |
| --- | --- |
| `F19-SERIALIZED-CALLOUTS-INACTIVE` | In shipped `GearboxLab.scene`, bound nodes `StateCallout` and `CompletedCallout` serialize inactive. The component bindings still point to those exact nodes. Scene changes use the approved Cocos workflow; no hand-edited scene JSON satisfies the oracle. |
| `F19-SYNCHRONOUS-DEFENSIVE-HIDE` | `onLoad()` synchronously hides both projection-dependent callouts before making the selector renderable and before invoking any async initialization. Challenge/browse interaction cannot expose stale state before a validated projection. |
| `F19-FRESH-LEVEL-1` | Default/cold boot projects index `0`, display Level 1, state `playable`, Challenge enabled, `completed=false`, `locked=false`; both callouts remain inactive through READY. Level 2 is initially locked without changing the Level-1 projection. |
| `F19-GENUINE-COMPLETED` | A genuinely completed selection activates only `CompletedCallout`; a locked selection activates only `StateCallout`; playable selections activate neither. Re-render/reset/reconstruction preserve mutual exclusion and no stale node state. |
| `F19-GEARBOX-REGRESSION` | Focused and complete Gearbox plus integration/retention tests preserve Level-1 reset, finite 0..9 selection, live progression, Preparation/Post, save and persistence behavior. |
| `F19-COCOS-COLD-BOOT` | Exact project identity and shipped scene hierarchy show both serialized nodes inactive. Objective runtime trace proves no activation before READY, then Level 1 is playable with both inactive; genuine completed/locked projections remain correct and Cocos errors are zero. |
| `F19-FRESH-WEB-BUILD` | A fresh Creator 3.8.8 Web Mobile artifact launches `GearboxLab.scene`, boots the fresh Level-1 fixture without a pre-READY callout activation marker, exercises genuine completed/locked states, and reports zero fatal/uncaught error. |

## Verification commands and routes

```text
node --import tsx --test --test-reporter=spec --test-isolation=none --test-name-pattern="F19-|cold boot|callout|serialized|defensive|completed|locked" test/gearbox/stage3/cocos-gearbox-lab-controller.test.ts test/gearbox/stage3/cocos-gearbox-lab-source-contract.test.ts test/gearbox/stage3/gearbox-lab.test.ts
node --import tsx --test --test-reporter=spec --test-isolation=none test/gearbox/stage1/*.test.ts test/gearbox/stage3/*.test.ts test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
node --import tsx --test --test-reporter=spec "test/**/*.test.ts"
node tools/agent-workspace.mjs validate --project <project-root> --full --json
node --test tools/test/game-art-contracts.test.mjs tools/test/game-art-batch.test.mjs
node tools/run-typescript.mjs examples/vertical-slice/run.ts
git -c safe.directory=D:/downloads/CocosProjects/giai-do-vit-dev-lf diff --check
Cocos Skills REST: exact /health, project_info, asset_refresh, scene_context, node inspection, debug_get_errors(limit=500)
Production Gearbox bridge/trace: cold boot ordering, state(), genuine completed/locked/playable projections, reset/reconstruct
Creator 3.8.8 CLI: fresh web-mobile build plus objective standalone boot/marker trace
```

## Mandatory round evidence

Each bucket owns a distinct non-image, SHA-256-pinned file:

- `rounds/01/logic/test-output.txt`: focused serialized/startup/projection
  regressions, complete Gearbox/current-source suites, validators and reviewed
  source/scene hashes.
- `rounds/01/runtime/runtime-trace.json`: exact Cocos identity, serialized node
  states and cold-boot/pre-READY/READY/completed/locked objective event rows
  plus errors.
- `rounds/01/build/build-and-boot.txt`: fresh build command/result, artifact
  hashes, launch scene, standalone ordering/state markers and zero fatal/
  uncaught errors.

## Failure criteria

Return `FIX_REQUIRED` if either serialized callout is active; defensive hiding
occurs after selector exposure or async startup; fresh Level 1 is completed or
locked; either callout activates before READY; completed/locked/playable states
are not mutually exclusive; Level-1/default/progression behavior regresses;
Cocos runtime/build fails; or evidence is stale, missing or reused.

`PASS` requires current independent logic/runtime/build evidence with no open
finding and does not imply developer visual approval.
