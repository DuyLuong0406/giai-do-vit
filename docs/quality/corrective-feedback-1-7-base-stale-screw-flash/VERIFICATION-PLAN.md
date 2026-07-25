# Feedback 1.7 stale-screw flash logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task / layer | `corrective-feedback-1-7-base-stale-screw-flash` / `base-layer` |
| Quality check / mode | `qc-corrective-feedback-1-7-base-stale-screw-flash` / `logic-only` |
| Failure oracle | `F17-STALE-SCREW-001` |
| Failure evidence | `.agent-work/layers/base-layer/failures/feedback-1.7-stale-screw-flash-20260725.md` |
| Failure SHA-256 | `1c64a776664789a4a0a5a37b2e5be56bbe94a2dd9e82ea34fc38d94f9c3938db` |
| Logic-only approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Manual visual-review owner | `developer` |

This check covers objective presentation ownership, node lifecycle, runtime
diagnostics and build facts only. It records no screenshot, viewport, visual
fidelity, game-feel or balancing verdict.

## Acceptance coverage

The check covers the task's `BL-GD-001`, `BL-CONFIG-001`,
`BL-CONFIG-002`, `BL-ELEMENT-001`, `BL-LEVEL-001`, `BL-LEVEL-002`,
`BL-DURATION-001`, `BL-CON-001` through `BL-CON-010`, `F13-PHYS-001`,
`F13-BOX-BATCH-001`, `F13A-PLATE-ALPHA-001`, plus corrective oracle
`F17-STALE-SCREW-001`.

## Deterministic scenarios and objective oracles

| Scenario | Objective oracle |
| --- | --- |
| `F17-POST-DEPARTURE-RETIRE` | Fill one target box with three committed occupant destinations. Gate its transition after departure hides the occupants and before entry/activation. All three nodes are inactive and no longer eligible for generic destination placement while replacement owns them. |
| `F17-INTERLEAVED-SYNC` | In the held window, force `maintenance`, `coverage-contact`, player/tap, drain and sibling `replacement-settled` synchronization. Each old occupant remains inactive; its `holeId`, lifecycle, destination owner and parent never become a visible replacement occupant. |
| `F17-SUCCESS-EMPTY-ENTRY` | Release the successful transition. The replacement enters with zero stale occupants; old ownership remains retired permanently. A later compatible tray drain/new transfer may populate only its newly committed target slot. |
| `F17-ROLLBACK-EXACT-ONCE` | Reject the replacement after departure. The old box and its three exact occupant destinations restore once. No duplicate node, double placement, queue consumption, score/domain mutation or outstanding settlement remains. |
| `F17-CONCURRENT-BOXES` | Three box replacements stay concurrent across distinct boxes and single-flight per box. F15 half-frame continuity, replacement timing, palette/capacity, exact-once settlement and cancel behavior do not regress. |
| `F17-PRODUCTION-RUNTIME` | Through the shipped Base production API/Lab, hold the post-departure window and inspect immutable occupant diagnostics. Interleaved sync leaves old nodes inactive; success is empty, rollback restores once, one later legal transfer settles, and Cocos/runtime errors remain zero. |
| `F17-FRESH-WEB-BUILD` | A fresh Creator 3.8.8 Web Mobile build includes the shipped scenes, boots the production route, executes the held-window success and rollback traces, settles/cancels cleanly and reports zero fatal or uncaught error. |

## Required commands and routes

```text
node --import tsx --test --test-reporter=spec --test-name-pattern="F17-|post-departure|interleaved|rollback|replacement" test/base-layer/stage2/cocos-adapters.test.ts test/base-layer/stage2/cocos-components.test.ts
node --import tsx --test --test-reporter=spec test/base-layer/stage2/*.test.ts
node --import tsx --test --test-reporter=spec "test/**/*.test.ts"
node tools/validate-reference-package.mjs --package inputs/game-reference --json
node tools/agent-workspace.mjs validate --project <project-root> --full --json
node --test tools/test/game-art-contracts.test.mjs tools/test/game-art-batch.test.mjs
node tools/run-typescript.mjs examples/vertical-slice/run.ts
git -c safe.directory=D:/downloads/CocosProjects/giai-do-vit-dev-lf diff --check
Cocos Skills REST: exact /health, project_info, scene_context, debug_get_errors(limit=500)
Production Base bridge: run deterministic replacement fixture, hold post-departure, diagnostics, interleaved sync, success/rollback, legal input, cancel
Creator 3.8.8 CLI: fresh web-mobile build and objective standalone boot/trace
```

## Mandatory round evidence

Each path is distinct, non-image and SHA-256 pinned:

- `rounds/01/logic/test-output.txt`: focused regression, full current-source
  suite, rollback/concurrency assertions, validators and reviewed source hashes.
- `rounds/01/runtime/runtime-trace.json`: exact project identity and
  post-departure/interleaved/success/rollback occupant rows including
  `holeId`, lifecycle, destination owner, parent, active state and errors.
- `rounds/01/build/build-and-boot.txt`: fresh build command/result, artifact
  inventory, shipped-scene boot, success/rollback markers and zero fatal/
  uncaught errors.

## Failure criteria

Return `FIX_REQUIRED` if any departed occupant becomes active or eligible for
generic placement during the held window; successful replacement enters with
an old occupant; stale destination ownership survives success; rollback does
not restore exactly once; any duplicate/queue/domain/settlement drift occurs;
distinct-box concurrency or F15 continuity regresses; diagnostics are mutable
or unavailable; production runtime/build fails; or evidence is missing,
reused or stale.

`PASS` requires current independent logic/runtime/build evidence with no open
finding. It never implies developer visual approval.
