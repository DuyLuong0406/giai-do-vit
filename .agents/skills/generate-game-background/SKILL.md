---
name: generate-game-background
description: Generate style-locked Cocos backgrounds with camera composition, safe gameplay zones, aspect-ratio crops, tiling or parallax seams, and BackgroundLab verification. Use for levels, menus, maps, skyboxes, parallax layers, or environmental reskins.
---

# Generate Game Background

## Workflow

1. Validate style hash, camera/projection, design resolution, gameplay-safe zones, focal hierarchy, horizon, aspect ratios, and whether output is static, tiled, or parallax.
2. Create a `background` job. Include negative space for HUD/gameplay and prevent high-contrast detail behind interactive actors.
3. Generate the largest required master composition. Derive crops from the approved master; do not independently regenerate every aspect ratio unless composition cannot survive cropping.
4. Validate dimensions, color space, compression budget, crop anchors, edge seams, and parallax overlap. Keep original and derivatives traceable.
5. Import assets and create `BackgroundLab` views for every target aspect ratio with safe-area and gameplay-overlay references.
6. For tiled/parallax output, preview scrolling through at least one complete loop and check seams, scale drift, and draw-call/texture budgets.

## Acceptance

- Focal hierarchy supports gameplay and HUD readability.
- Required aspect ratios retain safe content.
- Tiling/parallax has no visible seam or layer gap.
- Imported textures satisfy platform size and memory constraints.

## Test

```powershell
node .agents/skills/generate-game-background/scripts/smoke.mjs
```
