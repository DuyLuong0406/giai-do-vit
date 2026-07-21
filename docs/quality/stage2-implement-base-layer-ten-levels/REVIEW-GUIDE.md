# Stage 2 Base Layer QC preflight — Review Guide

## Objective and expected end state

Confirm that producer task `stage2-implement-base-layer-ten-levels` has a
source-traceable player-visible target and a complete resource plan before it
activates. The expected end state is machine quality status
`ready-for-implementation`, no important missing resource, and no claim that
the Cocos output itself has passed.

## Critical decisions and risks

- Only the canonical package, approved evidence and ten-entry config are
  current authority; the withdrawn supplement is excluded.
- The frozen logical palette IDs are not renamed. Presentation uses the direct
  enum → decoded frame/visible-color binding in the two manifests.
- No standalone font is expected; system/default font is source behavior and
  exact Vietnamese rasterization is a later Chrome check.
- Selector, progression, `X2`, reward/result panels and win/lose audio remain
  outside Base.
- Resource readiness does not waive Browser Preview, game-feel, physics, audio,
  performance or ten-level replay QC.

## Ordered review path

1. [`TARGET-OUTPUT.md`](TARGET-OUTPUT.md) — confirm all six Stage 2 slices,
   entry/action/result/error checkpoints, geometry, timings, formulas, viewport
   and ownership exclusions.
2. [`TARGET-MANIFEST.json`](TARGET-MANIFEST.json) — confirm machine-readable
   profile, 10×3 matrix, evidence IDs and visual color binding.
3. [`RESOURCE-REPORT.md`](RESOURCE-REPORT.md) — confirm the human art/resource
   verdict, rights, Base/deferred split, font treatment and non-blocking risks.
4. [`RESOURCE-MANIFEST.json`](RESOURCE-MANIFEST.json) — confirm all 61
   SpriteFrames and every prefab/audio/animation/config/geometry row have exact
   provenance, decision and readiness.
5. [Stage 2 plan](../../project/STAGE-2-PLAN.md) and
   [Base acceptance](../../base-layer/ACCEPTANCE.md) — confirm this preflight
   enables but does not narrow or preapprove the producer implementation.
6. `.agent-work/quality/qc-stage2-base-layer-ten-levels.json` — confirm the CLI
   state is `ready-for-implementation` and links the two required Markdown
   artifacts.

## Verification commands and expected results

Run from `D:\workspace\cocos-games\giai-do-vit`:

```powershell
node .agent-work\layers\quality-control\scratch\build-stage2-resource-manifest.mjs
```

Expected: 61 PNG, 61 SpriteFrames, 22 Base SpriteFrames, 39 deferred
SpriteFrames, 21/15 prefabs, 2/1 animations, 7/5 audio, 10 levels, eight unique
layouts and `importantMissing: []`.

```powershell
node tools\agent-workspace.mjs quality-preflight --project . --task stage2-implement-base-layer-ten-levels --target docs/quality/stage2-implement-base-layer-ten-levels/TARGET-OUTPUT.md --resources docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-REPORT.md --resource-status pass --creative-freedom 20 --json
```

Expected: `qc-stage2-base-layer-ten-levels` becomes
`ready-for-implementation`.

```powershell
node tools\agent-workspace.mjs validate --project . --full --json
node tools\validate-layered-docs.mjs --project .
node tools\validate-game-reference-package.mjs --project . --input inputs/game-reference
node tools\validate-game-reference-package.mjs --project . --input inputs/game-reference-archive-20260720
git diff --check
```

Expected: validators pass; only known active-output repin warnings may remain;
no whitespace errors; neither raw input package changes.

Also parse all four JSON artifacts, verify local Markdown links, verify exact
SHA-256 for public QC outputs, and scan current target/resource artifacts for
forbidden supplement-derived obligations.

## Known limitations and out of scope

- No Cocos output or Google Chrome evidence exists at preflight; visual verdict
  is still `not-yet-reviewed`.
- No formal pixel/timing tolerance is approved.
- Audio mix, system-font rasterization, physics feel, responsive layout and
  Level 5–10 screenshot coverage remain later runtime-QC obligations.
- Generated/vendor caches, raw input packages, deferred Gearbox art and final
  `deliverables/web-standalone.zip` do not need deep Stage 2 Base review.

Gate 1 lifecycle commit: `0a2590651fad925e5b48a85c885299e580308cdd`.
QC task remains active for orchestrator audit. Next unopened gate: **Gate 2**.

