# Feedback 1.2 Base Layer logic-only verification plan

| Field | Value |
| --- | --- |
| Quality check | `qc-corrective-feedback-1-2-base-layer` |
| Producer task | `corrective-feedback-1-2-base-layer` |
| Producer layer | `base-layer` |
| Evidence mode | `logic-only` |
| Manual visual-review owner | developer |

QC verifies deterministic Base/Gearbox contracts, objective Cocos runtime
state and a standalone Web build produced from the current corrective source.
QC captures no image and makes no visual, game-feel or balancing verdict.

## Required scenarios

| Scenario | Objective acceptance |
| --- | --- |
| `F12-BASE-LOGIC` | Full focused Base Layer plus Gearbox suite passes, including concurrent input, native motion lifecycle, terminal-state and supplied one-shot VFX contracts. |
| `F12-BASE-RUNTIME` | The production example completes with its typed factual result; the exact root Cocos Skills instance reports zero debug errors. |
| `F12-BASE-ART-CONTRACT` | Game-art contracts pass and every Feedback 1.2 runtime asset required by the source has imported Cocos metadata. |
| `F12-BASE-BUILD` | An isolated Cocos Creator 3.8.8 Web Mobile build from the current corrective source succeeds, launches Gearbox, boots without objective console/runtime errors and preserves the expected production bundles. |

## Verification commands

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts test/gearbox/stage3/*.test.ts
npm.cmd run example
npm.cmd run test:game-art
Cocos Skills /health plus debug_get_errors(limit=500) on the exact project-root instance
isolated Cocos Creator 3.8.8 Web Mobile build and objective boot smoke
```

The focused suite currently contains 83 tests because Feedback 1.2 adds one
exact victory-VFX contract to the previous 82-test baseline.

## Failure criteria

- any focused or game-art test fails;
- example output is not score 100, target reached, three actions and 250 soft
  coins;
- Cocos identity differs from the project root or debug errors are nonzero;
- required runtime assets cannot import/load;
- isolated build or objective standalone boot fails; or
- any required evidence file is missing or reused across evidence buckets.

Screenshots, viewport claims, visual parity, typography, animation feel and
balancing remain unassessed by this QC mode.
