# Feedback 1.6 Gearbox start-at-Level-1 execution preflight

| Check | Result |
| --- | --- |
| Durable logic-only authority | PASS — approval hash is `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d`; approval and separate manual visual review belong to the developer. |
| QC ownership | PASS — `quality-control-agent` writes only QC plans/evidence; producer source/tasks are read-only. |
| Producer routing | PASS — ready `gearbox` player-visible task selects `logic-only` and names `qc-corrective-feedback-1-6-gearbox-start-level-one`. |
| Failure authority | PASS — required failure pack hash is `a5491d4d9e107eb0603fab841898c9ee6e4efeea32d6519c84d6a5b9ec0de3d9`. |
| Test runner | PASS — focused controller/component/source-contract, Gearbox/integration/retention and complete suite routes are available. |
| Controller/component route | PASS — controller state exposes scenario/selection/progression/view/result/trace. Production component bridge exposes state, browse, challenge, cancel and reset; onDestroy removes controller/bridge for reconstruction. |
| Default sync observability | PASS — runtime constant, initialization/reset sites, extension panel defaults, build config and source-contract tests are directly readable/hashable and can reject stale Level-6 literals. |
| Live progression/bounds | PASS — typed progression advances after Level 1 and refreshes selection; existing selector tests cover indices `0..9`, invalid inputs and no wrap. |
| Persistence boundary | PASS — Stage 5 integration and Stage 1/4 retention suites independently cover save, replay, unlock and catalog completion. |
| Runtime route | PASS — objective Cocos operations and production bridge can trace cold boot, live progression, reset and destroy/reopen. Final evidence rechecks `/health`, `project_info`, `debug_get_errors(limit=500)`. |
| Build route | PASS — Creator 3.8.8 CLI can make a fresh Web Mobile artifact with `GearboxLab.scene` as launch scene; standalone bridge/log facts can prove Level-1 boot. |
| Evidence isolation | PASS — separate non-image logic/runtime/build artifacts are required and separately hashed. |
| Developer override | RECORDED — start-at-Level-1 intentionally overrides reference highest-unlocked startup; catalog remains unchanged. |
| Screenshots/subjective review | FORBIDDEN — no screenshot, viewport, visual-fidelity, game-feel or balancing verdict. |

Preflight status: **PASS / ready for producer implementation**.

The current Level-6 default is the observable producer failure, not a preflight
blocker: production test, runtime and build routes can prove the required
Level-1 outcome. This creates no review round or approval; final QC needs all
three hashed evidence buckets and zero open finding.
