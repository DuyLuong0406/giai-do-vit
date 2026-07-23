---
name: cocos-prefab
description: "Instantiate prefabs into a Cocos scene, create prefabs from nodes, and apply overrides. Use when spawning a prefab or saving a node as a prefab. Triggers: prefab, instantiate, spawn, create prefab, apply prefab, .prefab."
---

# Prefab Skills

Work with prefab assets and their scene instances.

> Prefab JSON uses the same **CID** (compressed UUID) as scenes for script
> components. If a script shows "Missing class", re-add it in the editor and
> read back its `cid` from a `node_inspect` dump.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not edit a prefab by instantiate → modify → delete **by name** (name collisions corrupt an open prefab stage). Target by `uuid`.
- `prefab_add_component` against an open stage is unsafe → instantiate, edit, then `prefab_apply`.

**Routing**:
- For adding components to the instance → use the `component` module, then `prefab_apply`.
- For listing prefab assets → `prefab_list` (or `asset_query` with `*.prefab`).

## Skills

### prefab_instantiate
Instantiate a prefab as a scene node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` / `url` | `string` | No | `-` | Prefab asset reference. |
| `parent` | `string` | No | `-` | Parent node. |

**Returns**: `{ success, uuid, prefab }`

### prefab_create
Create a prefab asset from a node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Source node. |
| `url` | `string` | Yes | `-` | Target prefab url. |

**Returns**: `{ success, url, node }`

### prefab_apply
Apply instance overrides back to the prefab.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Prefab instance node. |

**Returns**: `{ success, uuid }`

### prefab_list
List all prefab assets. **Returns**: `{ prefabs }`
