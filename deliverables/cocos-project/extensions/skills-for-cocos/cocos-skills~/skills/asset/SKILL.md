---
name: cocos-asset
description: "Create, query, move, delete, and reimport project assets via the Cocos asset DB. Use when writing data/JSON assets or managing files in db://assets. Triggers: asset, create asset, query assets, move asset, delete asset, reimport, db://."
---

# Asset Skills

Manage project assets through the asset DB.

> **BATCH-FIRST**: creating 2+ assets? Use `asset_create_batch`.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- Do not write outside `db://assets/...` — all urls are db:// urls.
- `asset_read` does not exist here for scripts → use `script_read` (the `script` module).

**Routing**:
- For TypeScript scripts → use the `script` module.
- For prefabs → use the `prefab` module.

## Skills

### asset_create
Create a text/JSON asset.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` | `string` | Yes | `-` | e.g. db://assets/data/config.json. |
| `content` | `string` | No | `''` | File content. |
| `overwrite` | `boolean` | No | `false` | Overwrite if it exists. |

**Returns**: `{ success, url, uuid }`

### asset_query
Query assets by glob pattern.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `pattern` | `string` | No | `db://assets/**/*` | Glob pattern. |

**Returns**: `{ assets }`

### asset_info
Info about one asset.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` / `uuid` | `string` | No | `-` | Asset reference. |

**Returns**: `{ name, uuid, url, type }`

### asset_move
Move/rename an asset. **Params**: `source`, `target` (both required). **Returns**: `{ success, source, target }`

### asset_delete
Delete an asset. **Params**: `url` (required). **Returns**: `{ success, url }`

### asset_reimport
Reimport an asset. **Params**: `url` / `uuid`. **Returns**: `{ success, asset }`

### asset_refresh
Refresh a db:// folder so files added/changed on disk **outside** the editor get imported (the editor's watcher is throttled while unfocused). Use after writing files into Assets externally — avoids a manual right-click → Refresh. **Params**: `url` (default `db://assets`). **Returns**: `{ success, url }`

### asset_create_batch
Create multiple assets. **Params**: `items` (JSON array of `{url, content?, overwrite?}`). **Returns**: `{ success, totalItems, successCount, failCount, results }`
