---
name: cocos-tilemap
description: "Add a cc.TiledMap to a Cocos node and bind a .tmx asset. Use when adding tile maps. Triggers: tilemap, tiledmap, tmx, tiles."
---

# Tilemap Skills

Add and configure cc.TiledMap.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `tilemap_set_tile` does not exist here → author the map in a `.tmx` and bind it.

**Routing**:
- To import the .tmx → use the `asset` module.

## Skills

### tilemap_add
Add cc.TiledMap and bind a .tmx.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `tmxUuid` | `string` | No | `-` | TiledMapAsset (.tmx) uuid. |

**Returns**: `{ success, uuid }`
