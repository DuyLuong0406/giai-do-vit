# Giai Do Vit documentation

Gate 2 and the Stage 2 Base candidate remain approved at commit
`f52f7d334eb58d0e05aacacd499490c7876162a4`. Stage 3 Gearbox is open; Gate 3
and Stage 4 remain closed.

The project now selects machine-supported **logic-only QC** through
[`project/QC-LOGIC-ONLY-ADOPTION-20260723.md`](project/QC-LOGIC-ONLY-ADOPTION-20260723.md).
That file binds the developer-approved request, exact control-plane commit
`bdb23b08d9fc25eccdbc37d69c488814e46061e0` and the later narrow authority to
continue without waiting for framework merge. It claims no merge/release,
changes no `GAME_KIT_VERSION` and creates no live framework dependency. The
2026-07-22 decision remains unchanged historical predecessor evidence.

Independent QC now verifies player-visible work with three objective,
non-image buckets: logic, runtime and build. Codex captures no QC screenshots,
makes no subjective visual/game-feel/balance judgment and uses the in-app
Browser only for objective runtime traces. Developer manual visual review and
exact-commit snapshots remain separate from QC state.

## Current review order

1. [project/QC-LOGIC-ONLY-ADOPTION-20260723.md](project/QC-LOGIC-ONLY-ADOPTION-20260723.md)
2. [project/QUALITY-POLICY.md](project/QUALITY-POLICY.md) and
   [project/SNAPSHOT-POLICY.md](project/SNAPSHOT-POLICY.md)
3. [project/FRAMEWORK-BOUNDARY.md](project/FRAMEWORK-BOUNDARY.md) and
   [project/COCOS-TOOL-OPERATING-DECISION-20260722.md](project/COCOS-TOOL-OPERATING-DECISION-20260722.md)
4. [project/STAGE-3-OPENING-20260722.md](project/STAGE-3-OPENING-20260722.md)
   and [project/STAGE-3-PLAN.md](project/STAGE-3-PLAN.md)
5. [project/ACCEPTANCE.md](project/ACCEPTANCE.md) and
   [project/REVIEW-GUIDE.md](project/REVIEW-GUIDE.md)
6. [project/FRAMEWORK-IMPROVEMENTS.yaml](project/FRAMEWORK-IMPROVEMENTS.yaml)

## Stage 3 handoff summary

- exactly Preparation and Post;
- catalog indices `0..9`, no wrap/clamp/modulo/fallback;
- final same-index access query before one Base start;
- immutable `{ levelIndex, randomSeed }` and canonical five-key envelope;
- factual Base output unchanged; progression only for canonical pass;
- `advanced`/`catalog-completed`: command -> save -> completion event;
- `replay`: command again -> no save/progression-change event;
- busy/stale/invalid/Base/command/duplicate/save failure coverage;
- GearboxLab uses production APIs;
- player-visible task activation waits for QC-owned logic-only verification
  plan and execution preflight; and
- a developer snapshot is created only after a coherent verified exact commit.

The old Stage 2 quality check is not hand-edited by Project. The orchestrator
pins the new adoption hash in workspace and uses the official reconfiguration
command only while that legacy check remains untouched.

## Repository and delivery boundary

The game remains independent with a copied framework snapshot; see
[project/FRAMEWORK-BOUNDARY.md](project/FRAMEWORK-BOUNDARY.md). Final delivery
remains `deliverables/cocos-project/` and `deliverables/web-standalone.zip`
only after later stages and Gate 5 pass.
