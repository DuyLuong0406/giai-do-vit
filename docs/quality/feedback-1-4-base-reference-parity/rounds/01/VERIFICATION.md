# Feedback 1.4 Base reference-parity — QC round 01

| Field | Value |
| --- | --- |
| Quality check | `qc-corrective-feedback-1-4-base-reference-parity` |
| Producer task | `corrective-feedback-1-4-base-reference-parity` |
| Producer layer | `base-layer` |
| Reviewer | `quality-control-agent` |
| Evidence mode | `logic-only` |
| Round | `01` |
| Verdict | **PASS** |

## Objective checks

| Bucket | Result | Evidence |
| --- | --- | --- |
| Logic | PASS | [`logic/test-output.txt`](logic/test-output.txt) |
| Runtime | PASS | [`runtime/cocos-runtime-trace.json`](runtime/cocos-runtime-trace.json) |
| Build | PASS | [`build/build-and-boot.txt`](build/build-and-boot.txt) |

## Scenario disposition

| Scenario | Result | Objective basis |
| --- | --- | --- |
| `F14-DYNAMIC-PLATES` | PASS | Current source consumes `dynamicPlateIds`; actual Level 1 bodies are Dynamic/enabled. |
| `F14-SCREW-PINS` | PASS | Policy/source tests plus live 3→2→1→0 joint ledger; zero pins release the Dynamic body and removal proves strict local `y < -900`. One-pin pivot is a structural HingeJoint2D fact, not a subjective motion claim. |
| `F14-PLATE-HOLES` | PASS | Actual holes persist under Plate; present screws are local `(0,0)` under Hole and removed screws move to TargetBox. |
| `F14-LIVE-COVERAGE` | PASS | Production tap samples live transforms before validation; deterministic same-cycle covered rejection and moved-away acceptance pass without a maintenance tick. No browser click is invented. |
| `F14-PLATE-ALPHA` | PASS | Exact source contract limits alpha `180` to the two plate-half sprites and preserves unaffected sprites at `255`. |
| `F14-PROGRESS` | PASS | Same live SpriteFrame, stable bottom, actual `0` and `19.2/96`; pure geometry passes `0/48/96` at 0/50/100. |
| `F14-REGRESSION` | PASS | Full TS `150/150`, focused source `7/7`, adapters `19/19`, game-art `13/13`, example expected output. |

## Build provenance limitation

`build/web-mobile-f17` is a fresh CLI-produced Web Mobile artifact and its
exact entry/settings/bundle hashes plus clean standalone boot are recorded.
The exact CLI command and exit code were not retained, so this report makes no
claim about them. Cocos Skills REST `build_start` failed with the known
`builder - build` message gap and is not described as successful. The artifact
and successful objective boot provide the equivalent build verification
permitted by the logic-only contract.

## Verdict boundary

All required logic/runtime/build checks pass and there is no objective producer
finding to return. `F14-REFERENCE-PARITY-001` is resolved within the selected
machine evidence scope.

This verdict contains no screenshot, viewport evidence, visual-fidelity,
game-feel or balancing judgment. Those dimensions remain unassessed.
Developer manual visual review is separate, project-owned, and cannot be
inferred from this QC PASS.
