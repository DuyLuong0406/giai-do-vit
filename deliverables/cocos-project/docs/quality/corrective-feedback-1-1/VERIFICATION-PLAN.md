# Feedback 1.1 logic-only verification plan

| Field | Value |
| --- | --- |
| Quality check | `qc-corrective-feedback-1-1` |
| Producer layers | `base-layer`, `gearbox` |
| Mode | `logic-only` |
| Manual visual owner | developer |

QC checks deterministic source contracts, the full automated regression suite,
fresh Cocos runtime/build markers and resource closure. It creates no image and
makes no visual, game-feel or balancing verdict.

## Required scenarios

1. Supported plate tilt keeps a secured plate attached while at least one
   screw remains.
2. Last-support removal enters falling motion and reaches the strict domain
   removal boundary.
3. Full-box transition hides old occupants before replacement delay/drain.
4. Gearbox selector mirrors only the next arrow and preserves command routing.
5. Portrait background fallback is present and active before gameplay nodes.

## Required command

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts test/integration/stage5/*.test.ts test/gearbox/stage3/*.test.ts test/retention/level-progression/stage4/*.test.ts
```

Expected result: 90/90 tests pass.
