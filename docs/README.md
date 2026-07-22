# Giai Do Vit documentation

Gate 2 and Stage 2 Base gameplay are **DEVELOPER-APPROVED** by the exact
sentence `Phê duyệt Gate 2` on `2026-07-22`. The approved candidate is commit
`f52f7d334eb58d0e05aacacd499490c7876162a4` and isolated snapshot
`20260722T081933Z-f52f7d334eb5-base-layer-stage2`.

Approval follows the project-owned logic/runtime-only automated-QC rule. Base
tests, deterministic replay and Web Mobile logic smoke passed; screenshots and
subjective visual-fidelity, game-feel and balancing review were intentionally
not performed. The pinned quality check remains `ready-for-implementation`,
and the Base task remains active because the current validator cannot complete
it without a fabricated player-visible `PASS`.

**Stage 3 is the next unopened stage and awaits explicit developer direction.**
Gearbox runtime, retention implementation and later integration remain closed.

## Current review order

1. [project/GATE-2-APPROVAL-20260722.md](project/GATE-2-APPROVAL-20260722.md) -
   exact decision, approved commit/snapshot and control-plane limitation.
2. [base-layer/STAGE2-RUNTIME-REVIEW-GUIDE.md](base-layer/STAGE2-RUNTIME-REVIEW-GUIDE.md)
   and the Base receipt - implementation, test/runtime evidence and known
   limitations.
3. Snapshot manifest under
   `.agent-work/cache/review-snapshots/20260722T081933Z-f52f7d334eb5-base-layer-stage2/`
   - exact-commit integrity and non-visual evidence flags.
4. [project/ACCEPTANCE.md](project/ACCEPTANCE.md),
   [project/SCOPE.md](project/SCOPE.md),
   [project/ARCHITECTURE.md](project/ARCHITECTURE.md) and
   [project/STAGE-2-PLAN.md](project/STAGE-2-PLAN.md) - current approved/closed
   boundaries and Stage 3 hold.
5. [project/REVIEW-GUIDE.md](project/REVIEW-GUIDE.md) - concise verification
   path and handoff.
6. [project/FRAMEWORK-IMPROVEMENTS.yaml](project/FRAMEWORK-IMPROVEMENTS.yaml) -
   Gate 2 checkpoint reusing `FW-CAP-006`; no new framework authority.
7. [project/GATE-1-APPROVAL-20260721.md](project/GATE-1-APPROVAL-20260721.md)
   and [project/GATE-1-CANDIDATE-20260721.md](project/GATE-1-CANDIDATE-20260721.md)
   - preserved Stage 1 history.

## Approved Stage 2 evidence summary

- independently runnable ten-level Base with immutable
  `{ levelIndex, randomSeed }` and factual outputs/errors;
- production component, saved BaseLayerLab scene and exact `base-runtime`
  bundle;
- Base suite `62/62`, solver/replay `30/30`, focused
  layout/config/activation/import `16/16`;
- final browser production harness `10/10`, zero Base Lab error markers and
  zero console errors;
- snapshot integrity: 1,239 verified blobs, zero forbidden paths, 29/29
  resource assets, 73/73 runtime paths, 27/27 native hashes and 8/8 byte-exact
  source layouts; and
- no Gearbox, retention, reward, persistence or platform behavior inside Base.

## Repository and delivery boundary

The game remains an independent repository using its copied, pinned framework
snapshot; see [project/FRAMEWORK-BOUNDARY.md](project/FRAMEWORK-BOUNDARY.md).
No game task may write the adjacent framework checkout. Final delivery remains
`deliverables/cocos-project/` plus `deliverables/web-standalone.zip` only after
the later stages and Gate 5 requirements open and pass.
