---
name: cocos-node
description: "Create, rename, reparent, toggle, and delete nodes in the current Cocos scene. Use when adding or restructuring scene nodes. Triggers: node, create node, rename node, delete node, reparent, set active, hierarchy."
---

# Node Skills

Create and manage nodes in the open Cocos Creator scene.

> **BATCH-FIRST**: building 2+ nodes? Use `node_create_batch`, not N× `node_create`.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `gameobject_create` does not exist → use `node_create` (Cocos calls them nodes).
- `add_component` does not exist → use `component_add` (the `component` module).
- Do not pass an integer `instanceId` — Cocos identity is the **uuid string**.

**Routing**:
- For adding/configuring components → use the `component` module.
- For scene-level queries (hierarchy, selection) → use the `scene` module.
- For prefab instances → use the `prefab` module.

## Skills

### node_create
Create a node, optionally under a parent and at a position.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | `string` | No | `Node` | Node name. |
| `parent` | `string` | No | `-` | Parent node name/path/uuid (root if omitted). |
| `x` | `number` | No | `0` | Local X position. |
| `y` | `number` | No | `0` | Local Y position. |
| `z` | `number` | No | `0` | Local Z position. |

**Returns**: `{ success, node, uuid, position }`

### node_rename
Rename a node identified by name, uuid, or path.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | `string` | No | `-` | Current node name. |
| `uuid` | `string` | No | `-` | Node uuid. |
| `path` | `string` | No | `-` | Node hierarchy path. |
| `newName` | `string` | Yes | `-` | New node name. |

**Returns**: `{ success, uuid, newName }`

### node_set_active
Activate or deactivate a node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `active` | `boolean` | Yes | `-` | Active state. |

**Returns**: `{ success, uuid, active }`

### node_set_parent
Reparent a node under a new parent (root if `newParent` omitted).

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `newParent` | `string` | No | `-` | New parent name/path/uuid. |
| `keepWorldTransform` | `boolean` | No | `false` | Preserve world transform. |

**Returns**: `{ success, uuid, parent }`

### node_delete
Delete a node from the current scene.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |

**Returns**: `{ success, uuid }`

### node_create_batch
Create multiple nodes in one call (Efficient).

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `items` | `array` | Yes | `-` | JSON array of `{name, parent?, x?, y?, z?}`. |

**Returns**: `{ success, totalItems, successCount, failCount, results }`

## Example

```python
import cocos_skills
cocos_skills.call_skill("node_create_batch", items=[
    {"name": "Background"},
    {"name": "Player", "parent": "Canvas", "x": 0, "y": -200},
])
```
