# Giai Do Vit documentation

Gate 2 and the Stage 2 Base candidate remain approved at commit
`f52f7d334eb58d0e05aacacd499490c7876162a4`. The exact developer direction on
`2026-07-22` now opens **Stage 3 Gearbox only**.

Stage 3 builds exactly Preparation/Post, a production adapter to approved Base,
injected cross-feature fakes and a same-API GearboxLab. Headless logic/runtime
runs first. Cocos UI/art waits for exhaustive element inventory/report content-
hash approval and exact UI/Lab path ownership.

Codex performs logic/runtime checks and objective in-app Browser smoke only;
no QC screenshots or subjective visual/game-feel/balance judgment. The Base
machine check remains `ready-for-implementation`; Stage 4, production retention
and later integration remain closed.

## Current review order

1. [project/STAGE-3-OPENING-20260722.md](project/STAGE-3-OPENING-20260722.md)
2. [project/STAGE-3-PLAN.md](project/STAGE-3-PLAN.md)
3. [project/REVIEW-GUIDE.md](project/REVIEW-GUIDE.md)
4. [project/ACCEPTANCE.md](project/ACCEPTANCE.md),
   [project/SCOPE.md](project/SCOPE.md),
   [project/ARCHITECTURE.md](project/ARCHITECTURE.md)
5. [project/GATE-2-APPROVAL-20260722.md](project/GATE-2-APPROVAL-20260722.md)
   and [base-layer/STAGE2-RUNTIME-REVIEW-GUIDE.md](base-layer/STAGE2-RUNTIME-REVIEW-GUIDE.md)
6. [project/FRAMEWORK-IMPROVEMENTS.yaml](project/FRAMEWORK-IMPROVEMENTS.yaml)

## Stage 3 handoff summary

- exact catalog indices `0..9`, no wrap/clamp/modulo/fallback;
- final same-index access query before one Base start;
- immutable `{ levelIndex, randomSeed }` and five-key envelope;
- factual Base output unchanged; progression only for canonical pass;
- `advanced`/`catalog-completed`: command -> save -> completion event;
- `replay`: command again -> no save/progression-change event;
- busy/stale/invalid/Base/command/duplicate/save failure coverage;
- GearboxLab uses production APIs; and
- snapshot only after a coherent verified exact commit.

## Repository and delivery boundary

The game remains independent with its copied pinned framework snapshot; see
[project/FRAMEWORK-BOUNDARY.md](project/FRAMEWORK-BOUNDARY.md). Final delivery
remains `deliverables/cocos-project/` and `deliverables/web-standalone.zip`
only after later stages and Gate 5 pass.
