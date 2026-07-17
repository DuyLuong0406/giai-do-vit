---
name: generate-game-character
description: Generate style-locked game character sheets and isolated Cocos-ready sprites with identity, silhouette, alpha, pivot, traceability, and CharacterLab checks. Use for heroes, enemies, NPCs, skins, poses, expressions, or character reskins.
---

# Generate Game Character

## Required input

- Approved `.game-art/style/style-contract.json` and matching hash.
- Character role, identity anchors, silhouette, costume/materials, proportions, views, expressions/poses, gameplay size, canvas, alpha, and pivot.
- References with usage rights. Distinguish identity references from style references.

## Workflow

1. Validate the style contract and request against `schemas/game-art`. Reject stale hashes.
2. Write identity invariants that must survive every output: face/hair landmarks, body proportions, costume topology, signature colors, handedness, and equipment placement.
3. Create an `art-job-request` with `kind: character`. Request a coherent sheet first when multiple views are needed; isolate approved poses only afterward. Do not approve a good-looking pose that violates identity.
4. Compile prompts through `tools/game-art/lib/contracts.mjs`. Generate with built-in imagegen or LiteLLM, recording provider/model separately. For text-to-image fallback, describe the source image explicitly but retain the same invariants and style hash.
5. Normalize to the exact canvas, alpha, and pivot. Preserve originals beside normalized outputs; never overwrite source art.
6. Import through Cocos Asset DB, capture SpriteFrame UUIDs, and update the asset/result manifest.
7. Build `CharacterLab` with every view, light/dark backdrops, 1× gameplay scale, and labels. Verify silhouette, identity, edge quality, pivot/feet alignment, and no reference breakage.
8. Record technical, visual, and runtime decisions independently. Only explicit human review may set visual approval.

## Acceptance

- Identity invariants hold across all requested views/poses.
- Dimensions, alpha, pivot, style hash, content hash, and SpriteFrame UUID are recorded.
- Character remains readable at the declared gameplay scale.
- CharacterLab saves/reloads and Preview has no visible pivot jump or broken reference.

## Test

```powershell
node .agents/skills/generate-game-character/scripts/smoke.mjs
```
