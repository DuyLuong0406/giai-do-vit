---
name: cocos-perception
description: "Inspect a node's transform, components, and individual properties in Cocos. Use when you need to read what is on a node before modifying it. Triggers: inspect, node inspect, read property, components on node, perception."
---

# Perception Skills

Read-only inspection of scene nodes.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- `component_inspect` does not exist → use `node_inspect` (lists all components + transform).
- Do not use this to mutate — these are read-only; use the `component`/`node` modules to change things.

**Routing**:
- For whole-scene hierarchy → use `scene_context` (`scene` module).
- For changing a component property → use `component_set_property` (`component` module).

## Skills

### node_inspect
Transform + component list (types, cid, enabled) for a node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |

**Returns**: `{ uuid, name, active, transform, components }`

### node_get_property
Read a single property dump by path.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `property` | `string` | Yes | `-` | Property path, e.g. `position` or `__comps__.0.string`. |

**Returns**: `{ uuid, path, value }`
