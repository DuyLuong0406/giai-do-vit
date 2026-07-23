---
name: cocos-navmesh
description: "Bake a navigation mesh — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: navmesh, navigation, pathfinding."
---

# NavMesh Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Use a third-party pathfinder or author waypoints.

## Skills

### navmesh_bake
Bake a navigation mesh.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
