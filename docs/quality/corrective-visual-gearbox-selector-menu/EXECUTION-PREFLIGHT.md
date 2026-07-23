# Corrective Gearbox selector execution preflight

`QC-CORRECTIVE-GBX-PREFLIGHT-001`: **PASS** (implementation readiness only).

| Gate | Objective fact | Result |
| --- | --- | --- |
| Approval | Adoption record exists and matches SHA-256 `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d`; manual visual owner is `developer`. | PASS |
| Task contract | Producer task is player-visible, names `qc-corrective-visual-gearbox-selector-menu`, selects `logic-only`, and owns only gearbox/UI scopes. | PASS |
| Failure scope | Corrective evidence identifies mojibake, 720x1280 letterboxing/clipping and composition drift; no typed selector/progression contract change is authorized. | PASS |
| Approved resources | Inventory semantic hash `sha256:4b670513fb8d80f783e0ba21d79655766e951fd1806220b574ec385cd66f1dae`, 100% coverage, zero unresolved, important missing assets `NONE`; ten bitmap bindings are present/reused. | PASS |
| Text path | UTF-8 runtime strings and a glyph-capable Cocos system font path are available; correction must remove mojibake and must not bake replacement glyphs into art. | PASS |
| Production APIs | Existing two-phase Gearbox, selector state projection, Base adapter and Post contracts are the only allowed runtime path; Lab must call those same APIs. | PASS |
| Cocos identity guard | Before every REST mutation/build, rediscover endpoint/token and require `/health` to report project `giai-do-vit`, editor `3.8.8`, instance `giaidovit_A4005F85`, service `CocosSkills`; never log token. | PASS (conditional entry guard) |
| Runtime route | Producer exposes READY, selection, Base-enter, result, trace, locked-blocked, cancelled and error markers; QC collects only machine-readable traces. | PASS |
| Build route | Producer creates a fresh Web Mobile build and records its inventory/hash; Stage 2 output reuse is forbidden. | PASS |
| Forbidden evidence | QC creates no screenshot, viewport claim or visual/game-feel/balance judgment; developer review stays outside QC state. | PASS |

## Activation sequence

1. Orchestrator creates the untouched quality check through
   `tools/agent-workspace.mjs quality-preflight` using this plan and preflight.
2. Gearbox producer implements the correction, regenerates Cocos metadata and
   runs its Lab/tests without changing contracts.
3. QC executes the nine plan scenarios and records independent logic/runtime/
   build artifacts, then issues `FIX_REQUIRED` or `PASS` in a later round.

This preflight is not a review verdict, visual approval, build result, snapshot,
Gate claim or producer completion.
