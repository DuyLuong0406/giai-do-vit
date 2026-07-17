---
name: generate-game-vfx
description: Recreate a referenced VFX as a style-locked, budgeted Cocos particle, frame-sequence, or hybrid effect with a validated behavior spec and VFXLab evidence. Use for fire, impacts, spells, trails, auras, explosions, weather, or UI effects.
---

# Generate Game VFX

## Required input

- Approved style contract, effect reference/description, trigger, lifetime, loop rule, scale, layering, blend intent, camera context, and platform budget.

## Workflow

1. Analyze behavior rather than one still: anticipation, birth, expansion, peak, dissipation, direction, turbulence, color/alpha over lifetime, layering, and loop seam.
2. Write `vfx-spec.json` and validate it with `vfx-spec.schema.json`. Choose `particle-2d`, `frame-sequence`, or `hybrid` based on behavior and budget, not convenience.
3. Generate only the textures/sequence frames the chosen implementation needs. Keep alpha clean, edge padding sufficient, and style hash recorded.
4. Import textures and assemble ParticleSystem2D/Animation components with explicit blend mode, emission, lifetime, velocity, size/color curves, render order, and cleanup behavior.
5. Build `VFXLab` with replay, loop toggle, time scale, light/dark/gameplay backdrops, moving target option, particle count, draw-call target, and texture memory report.
6. Compare behavior at normal and slow motion. Reject a visually similar still if timing, layering, loop, attachment, or dissipation differs.
7. Verify simultaneous-instance budget and that one-shot effects release or pool cleanly.

## Acceptance

- Visual behavior matches the approved reference intent and style contract.
- Particle/draw-call/texture budgets pass at the declared concurrency.
- Loop seam or one-shot cleanup is correct.
- VFXLab Preview has no missing textures, wrong blend order, or leaks.

## Test

```powershell
node .agents/skills/generate-game-vfx/scripts/smoke.mjs
```
