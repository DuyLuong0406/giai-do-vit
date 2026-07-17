---
name: generate-game-sprite
description: Generate or reskin gameplay sprites while preserving exact canvas, alpha, pivot, footprint, slicing, atlas membership, and Cocos behavior. Use for props, items, enemies, tiles, icons used in-world, or controlled sprite replacement batches.
---

# Generate Game Sprite

## Workflow

1. Trace the source asset to scenes, prefabs, animations, atlases, and code before replacement. Record source dimensions, alpha bounds, pivot, border/slicing, and gameplay footprint.
2. Validate the approved style contract. Create a `sprite` request with exact output requirements and a reversible destination; never overwrite the original.
3. Generate on a transparent background when required. Keep silhouette and occupied-area ratio compatible with collisions and visual timing.
4. Normalize without stretching. Crop/pad to the declared canvas, preserve pivot, restore nine-slice/atlas metadata, and record source-to-output mapping.
5. Import through Cocos Asset DB and capture the SpriteFrame UUID. Replace references only after technical validation.
6. Build `SpriteLab` with original/generated side by side, checker/light/dark backdrops, pivot marker, bounding box, and gameplay scale.
7. Test the real owning scene/prefab after Lab approval. Roll back the mapping if behavior, animation, collision readability, or atlas packing changes.

## Acceptance

- Canvas, alpha, pivot, slice, atlas, and gameplay footprint contracts pass.
- Replacement is traceable and reversible.
- No broken scene/prefab/animation reference.
- Human visual approval is explicit.

## Test

```powershell
node .agents/skills/generate-game-sprite/scripts/smoke.mjs
```
