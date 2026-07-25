# Feedback 1.8 all-plates-visible logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Producer task / layer | `corrective-feedback-1-8-base-all-plates-visible` / `base-layer` |
| Quality check / mode | `qc-corrective-feedback-1-8-base-all-plates-visible` / `logic-only` |
| Failure oracle | `F18-ALL-PLATES-VISIBLE-001` |
| Failure evidence | `.agent-work/layers/base-layer/failures/feedback-1.8-all-plates-visible-20260725.md` |
| Failure SHA-256 | `fd04782d9fafbf422e97f59986cc432bcc44b0efa24142ba11b3b0e14a02a1cc` |
| Logic-only approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Manual visual-review owner | `developer` |

This check verifies objective lifecycle, presentation activity, coverage,
legal-input, runtime and build facts. It records no screenshot, viewport,
visual-fidelity, game-feel or balancing judgment.

## Acceptance coverage

The check covers `BL-GD-001`, `BL-CONFIG-001`, `BL-CONFIG-002`,
`BL-ELEMENT-001`, `BL-LEVEL-001`, `BL-LEVEL-002`, `BL-DURATION-001`,
`BL-CON-001` through `BL-CON-010`, `F13-PHYS-001`,
`F13-BOX-BATCH-001`, `F13A-PLATE-ALPHA-001`, plus corrective oracle
`F18-ALL-PLATES-VISIBLE-001`.

## Deterministic scenarios and objective oracles

| Scenario | Objective oracle |
| --- | --- |
| `F18-INITIAL-TEN-LEVELS` | On the first production projection for indices `0..9`, active plate IDs equal every snapshot plate whose lifecycle is not `removed`. Expected plate totals are `4,6,15,13,11,13,18,24,15,13`; Level 3 is exactly `15/15`, not legacy `8/15`. |
| `F18-LEGACY-BAND-INDEPENDENCE` | Move, shrink or empty legacy `visiblePlateIds` while plate lifecycle remains secured/released/falling. Presentation activity remains true throughout; moving the band cannot newly reveal a plate because it was never hidden. The domain field may remain unchanged for solver/checksum compatibility. |
| `F18-REMOVED-HIDDEN` | A plate becomes inactive only when lifecycle changes to `removed`; later maintenance or band movement cannot reactivate it. Sibling order and hierarchy remain unchanged. |
| `F18-DYNAMIC-BAND-CONTROL` | Physics dynamic membership remains exactly `topActiveLayer..topActiveLayer-1`. Presentation visibility does not broaden or shrink this band, support pins, fall behavior or collision ownership. |
| `F18-LIVE-COVERAGE-LEGAL-TAPS` | A screw is blocked only by an actually live, higher overlapping plate under the existing coverage/contact rule. Removing/moving that blocker updates legal taps normally; merely making deeper plate nodes active does not create synthetic blockers. |
| `F18-REGRESSION-MATRIX` | Complete Base tests and the ten-level × three-seed solver/replay matrix remain passing with identical catalog/layout hashes, legal-tap/checksum parity and terminal accounting. |
| `F18-PRODUCTION-RUNTIME` | Through the shipped Base production API/Lab, run Levels 1–10 and record immutable plate diagnostics: ID, lifecycle, active state, layer/sibling order, legacy-band membership, dynamic state and coverage/legal-tap facts. All non-removed plates are active, Level 3 is 15/15, removed plates are inactive and Cocos/runtime errors are zero. |
| `F18-FRESH-WEB-BUILD` | A fresh Creator 3.8.8 Web Mobile artifact includes the shipped scenes, boots the production route, reports the same initial/lifecycle invariants, accepts a coverage-legal input, cancels cleanly and has zero fatal/uncaught error. |

## Required commands and routes

```text
node --import tsx --test --test-reporter=spec --test-isolation=none --test-name-pattern="F18-|plate visibility|visiblePlateIds|dynamic band|coverage|legal tap" test/base-layer/stage2/cocos-adapters.test.ts test/base-layer/stage2/cocos-components.test.ts test/base-layer/stage2/runtime-config.test.ts test/base-layer/stage2/domain-transactions.test.ts
node --import tsx --test --test-reporter=spec --test-isolation=none test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
node --import tsx --test --test-reporter=spec "test/**/*.test.ts"
node tools/validate-reference-package.mjs --package inputs/game-reference --json
node tools/agent-workspace.mjs validate --project <project-root> --full --json
node --test tools/test/game-art-contracts.test.mjs tools/test/game-art-batch.test.mjs
node tools/run-typescript.mjs examples/vertical-slice/run.ts
git -c safe.directory=D:/downloads/CocosProjects/giai-do-vit-dev-lf diff --check
Cocos Skills REST: exact /health, project_info, asset_refresh, scene_context, debug_get_errors(limit=500)
Production Base Lab: runLevel(index, deterministic seed), diagnostics, legal input, removed-plate checkpoint, cancel for indices 0..9
Creator 3.8.8 CLI: fresh web-mobile build plus objective standalone boot/runtime trace
```

## Mandatory round evidence

Each bucket owns a distinct non-image, SHA-256-pinned file:

- `rounds/01/logic/test-output.txt`: focused lifecycle/band/coverage checks,
  ten-level initial matrix, complete Base/root suites, solver 30/30, validators
  and reviewed source hashes.
- `rounds/01/runtime/runtime-trace.json`: exact Cocos project identity plus ten
  level rows, Level-3 15/15 detail, band-independence/removed/coverage
  checkpoints and error counts.
- `rounds/01/build/build-and-boot.txt`: fresh build command/result, artifact
  identity, shipped-scene boot, lifecycle/coverage markers, clean cancel and
  zero fatal/uncaught errors.

## Failure criteria

Return `FIX_REQUIRED` if any non-removed plate is inactive; Level 3 is not
15/15; changing `visiblePlateIds` activates/reveals a plate; a removed plate
remains or becomes active; the dynamic band differs from `top..top-1`; coverage
or legal taps stop depending on live higher overlap; hierarchy/catalog/solver,
runtime or build regresses; or evidence is stale, missing or reused.

`PASS` requires a current independent logic/runtime/build round with no open
finding and does not imply developer visual approval.
