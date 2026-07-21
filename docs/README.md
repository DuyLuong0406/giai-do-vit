# Giai Do Vit documentation

Gate 1 is **APPROVED** against frozen Stage 1 commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b` by the exact developer sentence
`Phê duyệt Gate 1, bắt đầu Stage 2`. Stage 2 is open only for the independently
runnable Base Layer and its QC preflight. The Base producer is not active yet;
Gate 2, Gearbox/retention/Integration implementation and later work remain
closed.

Stage 2 nevertheless requires a Base-only ten-level Browser Preview/web build
artifact and smoke tests for QC. That evidence is not the final full-game
`deliverables/web-standalone.zip`, whose acceptance remains closed until Gate
5.

The exact decision, frozen public hashes and independent cycle-2 QC evidence
are bound in
[`project/GATE-1-APPROVAL-20260721.md`](project/GATE-1-APPROVAL-20260721.md).
The immutable candidate remains
[`project/GATE-1-CANDIDATE-20260721.md`](project/GATE-1-CANDIDATE-20260721.md).

## Current review order

1. [project/GATE-1-APPROVAL-20260721.md](project/GATE-1-APPROVAL-20260721.md) —
   exact Gate 1 decision, approved commit, frozen hashes and Stage 2 boundary.
2. [quality/stage1-headless-gate1-coherence-cycle2/REPORT.md](quality/stage1-headless-gate1-coherence-cycle2/REPORT.md) —
   independent frozen-candidate `PASS 6/6; FIX_REQUIRED 0`, headless only.
3. [project/STAGE-2-PLAN.md](project/STAGE-2-PLAN.md) — Base-only objective,
   pre-activation controls, flow slices, QC route and Gate 2 conditions.
4. [project/ACCEPTANCE.md](project/ACCEPTANCE.md),
   [project/SCOPE.md](project/SCOPE.md) and
   [project/ARCHITECTURE.md](project/ARCHITECTURE.md) — current decision state,
   ownership and open/closed boundaries.
5. [project/REVIEW-GUIDE.md](project/REVIEW-GUIDE.md) — decision-order review,
   exact preservation audit and verification commands.
6. [project/FRAMEWORK-IMPROVEMENTS.yaml](project/FRAMEWORK-IMPROVEMENTS.yaml) —
   Gate 1 checkpoint and reusable ownership/preflight learning; no framework
   mutation authority.
7. [project/STAGE-1-PLAN.md](project/STAGE-1-PLAN.md) and
   [project/STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md](project/STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md) —
   closed Stage 1 plan and preserved selector/session authority.
8. [base-layer/GD.md](base-layer/GD.md),
   [base-layer/INPUT-OUTPUT.md](base-layer/INPUT-OUTPUT.md),
   [base-layer/TECH.md](base-layer/TECH.md),
   [base-layer/UI-UX.md](base-layer/UI-UX.md),
   [base-layer/ELEMENTS.md](base-layer/ELEMENTS.md) and
   [base-layer/ACCEPTANCE.md](base-layer/ACCEPTANCE.md) — frozen Base design and
   runtime acceptance oracles.
9. [contracts/STAGE-1-CONTRACTS.md](contracts/STAGE-1-CONTRACTS.md),
   [retention/level-progression/ACCEPTANCE.md](retention/level-progression/ACCEPTANCE.md)
   and [gearbox/ACCEPTANCE.md](gearbox/ACCEPTANCE.md) — frozen later-layer typed
   boundaries; they are not open runtime work.

## Approved Stage 1 baseline

- config version `2.0.0-gate0-candidate-source-aligned` and canonical digest
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`;
- ten complete boards `Customs1..Customs8`, then explicit `Customs3` and
  `Customs4` repeats;
- configured totals 132 plates / 498 holes / 166 triples, distinct from eight
  unique layouts totaling 104 / 393 / 131;
- exact index lookup, immutable `{ levelIndex, randomSeed }`, source-inclusive
  shuffle parity and typed fail-closed behavior;
- tap-only board, three three-slot target boxes, five-slot tray, derived queue,
  factual terminal output and no Base-owned progression/reward/persistence;
- native and `tsx` focused suites each pass Base `11/11`, Neutral `18/18`,
  session progression `8/8`, Gearbox `10/10` — total `47/47`; and
- cycle-2 headless QC passes the byte-frozen candidate only.

The frozen catalog still says `runtimeApproved=false`. Stage 2 must publish and
independently accept production solver/replay/resources/runtime evidence before
that status can change.

## Stage 2 pre-activation boundary

Read-only planning reports no important missing Base art/geometry and freezes
these facts: colors `0 pink`, `1 yellow`, `2 orange`, `3 green`, `4 brown`;
`Customs8 x=-26`; four visible layers `top..top-3`; two dynamic layers
`top..top-1`; conservative solver witnesses `30/30`. They are inputs, not
runtime acceptance.

The stable Base owner currently lacks its required
`extensions/base-layer-lab` scope. The project also has no global Cocos
`project.json`, `settings`, `profiles` or `build-templates` source. Before
`stage2-implement-base-layer-ten-levels` activates:

1. the orchestrator must grant Base exactly the Lab extension scope;
2. stable QC must pass Target Output/Resource preflight for
   `qc-stage2-base-layer-ten-levels` under
   `quality/stage2-implement-base-layer-ten-levels/`; and
3. any later global project/preview/web-build files must be assigned to a
   narrow Integration/project-setup task, not Base.

## Repository and delivery boundary

The developer authorized reuse of all supplied code, assets, audio and fonts.
The game remains an independent repository on a copied, pinned framework
snapshot; see
[project/FRAMEWORK-BOUNDARY.md](project/FRAMEWORK-BOUNDARY.md). No source,
runtime path, symlink or context pack may point to `D:\cocos-framework`.

Final delivery remains exactly `deliverables/cocos-project/` and
`deliverables/web-standalone.zip` only after all gates and final independent QC
pass. The next unopened gate is **Gate 2**.
