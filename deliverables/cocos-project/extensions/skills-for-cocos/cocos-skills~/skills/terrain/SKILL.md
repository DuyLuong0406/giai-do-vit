---
name: cocos-terrain
description: "Add a cc.Terrain component to a Cocos node (3D projects). Use when adding terrain. Triggers: terrain, landscape, heightmap, 3d."
---

# Terrain Skills

Add cc.Terrain (requires the terrain engine module enabled).

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `terrain_paint` does not exist here → sculpt/paint in the Terrain editor.

**Routing**:
- For meshes instead of terrain → `model` module.

## Skills

### terrain_add
Add cc.Terrain to a node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |

**Returns**: `{ success, uuid }`
