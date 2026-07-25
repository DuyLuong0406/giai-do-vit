# Feedback 1.5 independent QC round 01

Verdict: **FIX_REQUIRED**

| Check | Result | Evidence |
| --- | --- | --- |
| Logic | FAIL | The suites pass (`68/68` focused, `155/155` full, `13/13` game-art, example pass, solver/replay `30/30`), but the required exposed `top-3` true-occlusion boundary has no direct deterministic control. |
| Runtime | FAIL | Reference-first and full-game preview smoke are healthy, ordered and error-free at the fatal/uncaught level. Production diagnostics do not expose the mandatory target-box frame/active/transform/settlement facts or exact presentation-active plate set. |
| Build | FAIL | REST `build_start` calls unsupported `builder/build`; CLI fallback is blocked by the open Editor asset-db/profile lock; no fresh `web-mobile-f18` artifact or standalone boot exists. |

## Reviewed scenarios

- `F15-BOX-CONTINUITY`
- `F15-TRUE-OCCLUSION`
- `F15-VISIBILITY-HIERARCHY`
- `F15-REGRESSION`
- `F15-REFERENCE-SMOKE`
- `F15-PROJECT-RUNTIME-SMOKE`
- `F15-BUILD-BOOT`

## Findings

1. `F15-QC-TOP3-001` (`logic`, medium): add the direct exposed
   `top=3/owner=0` acceptance and overlap controls required by the locked plan.
2. `F15-QC-RUNTIME-DIAGNOSTICS-001` (`runtime`, high): expose and capture
   machine-readable replacement box frames/active/transforms/settlements and
   exact plate presentation-active versus `visiblePlateIds`.
3. `F15-QC-FRESH-BUILD-001` (`build`, high): close Creator, make a fresh
   full-game GearboxLab Web Mobile build and serve/boot that exact artifact.

No screenshot, viewport, visual-fidelity, game-feel or balancing decision is
part of this logic-only review. Manual visual confirmation remains
developer-owned.
