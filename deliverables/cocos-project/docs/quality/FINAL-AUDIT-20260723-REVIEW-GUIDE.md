# Final audit review guide

## Objective

Confirm that the current Cocos/Web output follows the supplied `screw-puzzle` reference through launch, Gearbox selection, locked/playable/completed states, config-driven Levels 1–10, screw interactions, cancellation, win, loss, result dismissal and return to the selector. The review also checks that source art/audio is used without silent substitutions and that the final build is produced from the exact reviewed commit.

## Review order

1. `docs/project/FINAL-HANDOFF-REVIEW-20260723.md` and this file — scope, logic-only QC policy and exact commit.
2. `docs/base-layer/GD.md`, `docs/base-layer/LEVEL-CONFIG.md`, `docs/gearbox/FLOW.md` — config ownership, ten-level catalog and Preparation/Post boundaries.
3. `assets/app/gameplay/config/level-catalog.v2.json`, `runtime-activation.v2.json` and `assets/app/gameplay/presentation/` — runtime config/art loading.
4. `test/base-layer/stage2/`, `test/gearbox/` and `test/integration/` — typed logic, cancellation, terminal output and progression.
5. `docs/quality/FINAL-AUDIT-20260723-VERIFICATION.md` — clean build, browser smoke markers and limitations.

## Verification commands

```powershell
node tools/run-typescript.mjs --test test/base-layer/stage2/*.test.ts
npm.cmd run example
npm.cmd run validate:cocos-skills
npm.cmd run validate:reference-package
npm.cmd run validate:framework-learning:final
npm.cmd run validate:handoff
git diff --check
```

Expected: all commands exit zero; the Base Stage 2 suite reports 51/51 and the complete logic run reports 137/137. The Web artifact must boot from `GearboxLab.scene`, not `BaseLayerLab.scene`.

## Review notes

Logic-only QC does not require screenshots; the developer remains final visual approver. The current physics port is a deterministic projection/tween adapter, not a full rigid-body simulation. Missing supplied art must remain an explicit finding, never a silent substitute. Only the exact-commit snapshot generated after the clean build is handoff material.
