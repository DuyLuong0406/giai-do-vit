# Feedback 1.0 – Base Layer corrective review

## Scope

This corrective pass compares the supplied `Feedback 1.0.docx` with the
reference evidence in `docs/reference/evidence` and the current Cocos Base
Layer runtime. It is a runtime implementation change, not a screenshot-only
QC claim. The project remains in the approved logic-only QC mode; visual
confirmation is still owned by the developer.

## Findings traced to the feedback

| Feedback | Reference observation | Corrective implementation |
| --- | --- | --- |
| Missing win/lose screens | The reference shows a dimmed board, a themed crown/ribbon banner, empty result panel and action button after terminal output. | Reused supplied win/lose banner, result frame and green button art. `CocosBaseLayerComponent` presents the factual terminal state only; first-clear reward/progression remains owned by Gearbox Post/retention. |
| Missing background | Reference level states use one continuous light-blue portrait background from top to bottom. | The active Cocos camera(s) now receive the approved sky-blue clear color. The runtime background sprite remains a full 720×1280 projection, so SHOW_ALL side bands cannot become editor gray. |
| Plate does not fall | Reference mid/later states show the released plate moving down and rotating after its last screw is removed. | `ScenePhysicsPort` now integrates deterministic gravity/velocity/rotation and approaches the existing strict `-901` maintenance threshold. `ScenePresentationPort` interpolates each maintenance step over the one-second poll, preserving the domain lifecycle (`released` → `falling` → `removed`). |

## Supplied art reused

The following files are copied from the read-only reference package into the
Base Runtime bundle at `assets/app/gameplay/resources/feedback/` and have
Editor-compatible metadata:

- `72ec199a-630e-453f-bbf1-8155d90d1f56.c9190.png` – win crown/ribbon banner.
- `63d18dd8-2fbc-4b5c-9426-944998c1f962.a1344.png` – lose crown/ribbon banner.
- `58862f8e-598a-48bb-9263-594473d89b54.e567d.png` – result frame.
- `dde723b7-4ff5-4a32-8802-b54df5f3660b.c4b24.png` – green action button.
- `c1173506-8c5a-44f6-980f-f8daabf763a1.e47bb.png` – supplied first-reward icon, retained for the Gearbox Post reward surface but intentionally not rendered by the Feedback 1.0 Base terminal panel.
- `b4831fc4-4969-4dd5-ad14-2bb6d18503cc.98f30.png` and
  `64380bcf-8e03-494e-a603-f8decedeff15.67206.png` – win confetti layers.

No important art asset was missing. The feedback images themselves remain
evidence only; raw reference files are not edited.

## Verification

- `node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts test/integration/stage5/*.test.ts test/gearbox/stage3/*.test.ts test/retention/level-progression/stage4/*.test.ts`
  → 90/90 passed.
- Structural Cocos tests now assert deterministic gravity rather than the old
  instant teleport, and all current Base assets/directories have metadata.
- Cocos Creator 3.8.8 build task `web-mobile-001` completed successfully at
  17:09 (17 seconds). The generated `base-runtime` bundle contains all seven
  statically referenced feedback SpriteFrames.
- Codex Browser loaded `http://127.0.0.1:4174/` from that artifact and emitted
  `LoadScene db://assets/app/gameplay/lab/BaseLayerLab.scene` with no runtime
  errors. This is an objective runtime smoke check; it is not a visual QC
  screenshot verdict.

## Review guide

1. Read this corrective mapping and the attached `Feedback 1.0.docx`.
2. Review the run boundary in `assets/app/gameplay/presentation/CocosBaseLayerComponent.ts`:
   terminal output alone selects `passed`/`failed` presentation.
3. Review `CocosBaseScenePorts.ts`:
   camera-independent presentation, result overlay ownership, gravity motion
   and the one-second interpolation.
4. Review the supplied PNGs and metadata under
   `assets/app/gameplay/resources/feedback/`.
5. Run the test command above, then build the Cocos Web target and perform the
   three manual scenarios. Do not treat a developer visual confirmation as a
   logic-only QC verdict.

The current Web artifact is regenerated and includes the feedback resources.
Developer visual confirmation remains the final presentation check under the
approved logic-only QC rule.

## Independent review snapshot

The exact corrective commit has an isolated developer-review snapshot under:

`.agent-work/cache/review-snapshots/<snapshot-id>/`

Its manifest records 1,148 committed files, exact Git-blob verification with
zero mismatches, the 90/90 test result, the successful Web build and the
logic-only visual-review limitation. The snapshot is a filtered projection
that excludes caches, builds, dependencies, deliverables and `.agent-work`.
