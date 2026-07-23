# Stage 2 Base logic-only verification plan

| Field | Value |
| --- | --- |
| Quality check | `qc-stage2-base-layer-ten-levels` |
| Producer task / layer | `stage2-implement-base-layer-ten-levels` / `base-layer` |
| Evidence mode | `logic-only` |
| Approval evidence / SHA-256 | `docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md` / `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Manual visual-review owner | `developer` |
| Plan disposition | `PASS_PLAN_READY` |

## Acceptance and objective scenarios

| Acceptance ID | Bucket | Deterministic scenario and command/operation | Required machine fact | Failure condition |
| --- | --- | --- | --- | --- |
| `QC-S2-MODE-TRANSITION-001` | control | Run official `quality-reconfigure` with `MODE-TRANSITION.md`, this plan and `EXECUTION-PREFLIGHT.md`. | Check selects `logic-only`, pins all three paths/hashes and retains zero review rounds/findings. | Mode/hash/status differs or legacy artifacts are rewritten. |
| `QC-S2-LOGIC-PLAN-001` | control | Validate this plan and execution preflight against the selected contract. | Acceptance IDs, commands, typed facts and failure criteria are complete. | Any required field or evidence route is absent. |
| `QC-S2-LOGIC-001` | logic | `node tools/run-typescript.mjs --test test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts`, repeated with `COCOS_TYPESCRIPT_RUNTIME=tsx`; independently rerun `test/base-layer/stage2/solver-replay.test.ts`. | Each complete Base suite passes `62/62`; solver/replay solves `30/30`, `maximumExpanded=93`, `maximumBeam=1`; exact config lookup, deterministic input/output, transactions, cancellation and cleanup invariants pass. | Nonzero exit, failed/skipped required test, matrix count/digest/invariant drift, or forbidden downstream field/side effect. |
| `QC-S2-RUNTIME-001` | runtime | Execute the production `BaseLayerLab.scene` route and collect non-image machine-readable markers for boot, selection, run and cancel for Levels 1-10. | `loading -> ready -> running`; each level emits selection/run/cancel and typed `cancelled` completion; Base error markers and console errors are zero. | Scene/API bypass, missing level, unexpected terminal/error, nonzero error marker or trace not bound to the production component. |
| `QC-S2-BUILD-001` | build | Verify the pinned `build/web-mobile` inventory, then serve and boot that exact directory without modifying it. | 123 files, 8,520,079 bytes, tree SHA-256 `0aa28d8f0fbd6859be215e51c3b3727a2deeaf0ee75bb94394eca58623f0a434`, Cocos Creator 3.8.8, start scene `BaseLayerLab.scene`, objective standalone boot succeeds. | Inventory/hash drift, missing entry/runtime bundle, boot failure or runtime error. |
| `QC-S2-MANUAL-BOUNDARY-001` | control | Inspect produced QC artifacts for forbidden image/subjective fields. | No screenshot, viewport, interactive visual-inspection record or visual/game-feel/balance verdict; developer remains manual-review owner. | Any forbidden claim appears or manual review/snapshot mutates QC state. |

## Round artifact contract

The independent review round must write different files for:

- `rounds/01/logic/test-output.txt`;
- `rounds/01/runtime/runtime-trace.json`; and
- `rounds/01/build/build-and-boot.txt`.

`rounds/01/VERIFICATION.md` must pin every artifact by SHA-256. One file may
not satisfy multiple buckets. This plan does not itself execute or pass the
review round.

