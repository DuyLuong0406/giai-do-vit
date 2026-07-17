---
name: generate-game-animation-frames
description: Turn an approved character/object image and motion brief into identity-stable sprite frames, a validated motion spec, Cocos AnimationClip assembly plan, and AnimationLab checks. Use for idle, walk, attack, hit, death, UI loops, or object animation.
---

# Generate Game Animation Frames

## Required input

- Approved style contract, source character/object image, identity invariants, motion name/description, FPS, loop rule, frame count or timing beats, canvas, alpha, and pivot.

## Workflow

1. Validate source rights and style hash. Record identity anchors, canvas, alpha bounds, pivot, facing direction, equipment topology, and ground contact.
2. Write `motion-spec.json` and validate it with `motion-spec.schema.json`. Define key poses, holds, anticipation/action/recovery, events, and loop closure before generation.
3. Prefer one coherent frame sheet/reference-guided generation. If only text-to-image is available, describe the approved source in detail and generate key poses first; never assume separate generations preserve identity.
4. Split frames without resizing individual silhouettes. Normalize every frame to the same canvas/pivot, preserve ordering, and measure identity/pivot drift.
5. Import frames, capture SpriteFrame UUIDs, then create a Cocos `.anim` clip with explicit frame timing and wrap mode. Do not leave an empty clip as a completed output.
6. Build `AnimationLab` with play/pause, speed, single-step, loop counter, light/dark backgrounds, ground line, pivot marker, and source still.
7. Inspect at 0.25×, 1×, and 2× speed. Reject popping contours, moving pivots, volume changes, equipment swaps, broken loop closure, or event timing drift.

## Acceptance

- All frames satisfy identity invariants and share exact canvas/pivot.
- Motion timing matches the spec and clip contains real SpriteFrame keyframes.
- Loop closure is stable when `loop: true`.
- AnimationLab Preview runs without missing frames, jitter, or console errors.

## Test

```powershell
node .agents/skills/generate-game-animation-frames/scripts/smoke.mjs
```
