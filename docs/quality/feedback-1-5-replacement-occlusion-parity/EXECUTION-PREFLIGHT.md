# Feedback 1.5 replacement/occlusion parity execution preflight

| Check | Result |
| --- | --- |
| Durable logic-only authority | PASS - workspace policy pins `docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md` at SHA-256 `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d`; approval owner and `manualVisualReviewOwner` are the developer. |
| QC ownership | PASS - `quality-control-agent` is the independent QC owner and writes only `docs/quality`; producer source, tests, task, failure record and `docs/base-layer` remain untouched. |
| Producer routing | PASS - `corrective-feedback-1-5-replacement-occlusion-parity` is a ready `base-layer` player-visible corrective task with `quality.evidenceMode: logic-only` and check `qc-corrective-feedback-1-5-replacement-occlusion-parity`. |
| Failure authority | PASS - `feedback-1.5-replacement-occlusion-parity-20260725.md` defines `F15-BOX-VISUAL-001` and `F15-OCCLUSION-001`, including exact-once/concurrent replacement and true-overlap constraints. |
| Test runner | PASS - the project TypeScript runner expands focused and complete suite patterns; `test:game-art` and `example` routes are present. Final review must enumerate the 30 level/seed solver/replay cases. |
| Production/Lab route | PASS - production domain, adapters, presentation components and `BaseLayerLab.scene` expose lifecycle/frame/transform/active, live coverage, visibility and hierarchy facts without a duplicate QC implementation. |
| Replacement observability | PASS - frame identities, active state, local/world transform, lifecycle, synchronization cause and per-box settlement count can distinguish three concurrent sibling pipelines and the null replacement path. |
| Occlusion observability | PASS - plate/screw IDs, layers, live polygons/transforms, exact blocker IDs, `legalTapIds`, tap result and checksums can prove overlap-only blocking in the same pre-tap cycle. |
| Visibility/hierarchy observability | PASS - exact `visiblePlateIds`/active sets and persistent Plate/Hole/Screw parent IDs are machine-readable across transfer, rollback and visibility transitions. |
| Reference route | PASS - the immutable `inputs/game-reference` package has a validator and compiled browser entry point that can be served/read objectively without mutation or screenshots. |
| Runtime order | PASS - a single timestamped runtime artifact can enforce `reference smoke -> BaseLayerLab -> full game`; project runtime evidence is invalid if reference smoke did not complete first. |
| Cocos identity | PASS - current `/health` reports project `giai-do-vit`, Creator `3.8.8`, extension `1.3.0`, instance `giaidovit_A0992E37`, `full-auto`, 112 skills and an authenticated local project route. Final review must re-read `/health` and `project_info` without exposing the access token. |
| Cocos runtime route | PASS - authenticated scene/context/error/build operations and the production Lab/full-game scenes support objective state/event capture. Final evidence must re-run `debug_get_errors(limit=500)` after implementation. |
| Build route | PASS - Creator exposes `build_start`; a fresh `web-mobile` build can be served for standalone objective boot/input and browser-console capture. |
| Evidence isolation | PASS - the plan assigns distinct files to logic, runtime and build, each requiring its own SHA-256 pin. |
| Screenshot/subjective review | FORBIDDEN - Codex QC records no screenshots, viewport claim, visual-fidelity, game-feel or balancing verdict. Subjective confirmation of the reported flash remains developer-owned. |

Preflight status: **PASS / ready for producer implementation**.

This preflight establishes that every objective oracle is runnable. It does not
create a review round, resolve either Feedback 1.5 failure, approve producer
output, complete the corrective task or claim QC `PASS`.

Final QC still requires:

1. `rounds/01/logic/test-output.txt`;
2. `rounds/01/runtime/runtime-trace.json`, ordered reference before project;
3. `rounds/01/build/build-and-boot.txt`;
4. independent SHA-256 pins for all three artifacts; and
5. zero open logic, runtime or build findings.

Any later developer visual/manual decision remains outside `docs/quality` and
cannot mutate this QC result, producer task, gate or release state by itself.
