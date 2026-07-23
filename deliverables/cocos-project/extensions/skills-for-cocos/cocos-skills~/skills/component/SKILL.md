---
name: cocos-component
description: "Add, remove, configure, and wire components on Cocos nodes. Use when adding cc.Sprite/Label/etc. or setting a property/@property reference. Triggers: component, add component, set property, set reference, wire, sprite, label."
---

# Component Skills

Manage components on scene nodes.

> Cocos uses `create-component` (there is **no** `add-component`). Built-in
> components use their cc class name (`cc.Sprite`); user scripts use a **CID**.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `add_component` does not exist → use `component_add`.
- Do not pass the `@ccclass` name for a user script — pass its **CID** (read it from a `node_inspect` dump).
- Do not set a Node/asset reference with `component_set_property` → use `component_set_reference`.

**Routing**:
- For a node's component list → `node_inspect` (`perception` module).
- For creating the node first → `node_create` (`node` module).

## Skills

### component_add
Add a component to a node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `componentType` | `string` | Yes | `-` | cc class name or script cid. |

**Returns**: `{ success, uuid, component }`

### component_remove
Remove a component by type or index.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `componentType` | `string` | No | `-` | Component type to remove. |
| `index` | `integer` | No | `-` | Component index (alternative to type). |

**Returns**: `{ success, uuid, component }`

### component_set_property
Set a scalar property on a component.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `componentType` / `index` | `string`/`integer` | No | `-` | Which component. |
| `property` | `string` | Yes | `-` | Property name. |
| `value` | `object` | Yes | `-` | New value. |
| `type` | `string` | Yes | `-` | Dump type, e.g. `String`, `Number`, `cc.Color`. |

**Returns**: `{ success, uuid, property }`

### component_set_reference
Wire an `@property` reference to a node/component/asset.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `componentType` / `index` | `string`/`integer` | No | `-` | Which component. |
| `property` | `string` | Yes | `-` | Reference property. |
| `refType` | `string` | Yes | `-` | e.g. `cc.Node`, `cc.Sprite`, `cc.Prefab`. |
| `targetUuid` | `string` | Yes | `-` | uuid of the target. |

**Returns**: `{ success, uuid, property }`

### component_add_batch
Add multiple components in one call.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `items` | `array` | Yes | `-` | JSON array of `{node\|uuid\|path, componentType}`. |

**Returns**: `{ success, totalItems, successCount, failCount, results }`
