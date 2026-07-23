---
name: port-html-game-to-cocos
description: Port a playable HTML/CSS/JavaScript game prototype into an independent Cocos Creator project while preserving behaviour and rebuilding runtime, input, state, UI, audio and assets for Cocos. Use when an HTML prototype or web game reference must become the Base Layer or a feature implementation in the project structure.
---

# Port HTML Game to Cocos

Use the prototype as behavioural evidence, not production source.

## Workflow

1. Read `AGENTS.md`, `docs/reference/INTAKE.md`, `docs/reference/REFERENCE-ANALYSIS.md`, available reference mechanic/balance evidence, `docs/base-layer/GD.md`, `docs/base-layer/MECHANICS.md`, `docs/base-layer/BALANCING.md`, `docs/base-layer/TECH.md`, `docs/base-layer/UI-UX.md` and `docs/reference/PORTING.md`.
2. Read [references/porting-checklist.md](references/porting-checklist.md).
3. Run the prototype or build and inventory inputs, state, transitions, timing, random behaviour and feedback. Preserve measurement setup and provenance for values that are not source-exact.
4. Separate Base Layer facts from retention and browser-only concerns.
5. Define typed run input/output and acceptance checkpoints.
6. Reimplement logic in plain TypeScript, then add Cocos scene/component adapters.
7. Rebuild UI with Cocos nodes, prefabs, animation, audio, VFX and haptics.
8. Compare both versions checkpoint by checkpoint.
9. Record intentional differences in `docs/reference/PORTING.md`.

## Guardrails

- Do not transplant DOM, CSS layout, browser globals or requestAnimationFrame lifecycle.
- Do not copy third-party assets without permission.
- Preserve player-facing behaviour before adding retention or polish.
- Treat built/minified projects without authoritative source as black-box behavioral evidence; do not present measured or inferred values as source-exact.
- Keep the port runnable without optional features.
