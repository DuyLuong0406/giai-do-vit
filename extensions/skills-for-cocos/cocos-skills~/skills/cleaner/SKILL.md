---
name: cocos-cleaner
description: "Find and remove empty leaf nodes in a Cocos scene. Use when tidying a scene. Triggers: cleaner, empty nodes, cleanup, remove, tidy."
---

# Cleaner Skills

Find and remove empty leaf nodes.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `cleaner_remove_missing_scripts` does not exist — Cocos shows missing scripts in the inspector.

**Routing**:
- General node deletion → `node_delete` (`node` module).

## Skills

### cleaner_find_empty_nodes
Find leaf nodes with no meaningful components. **Returns**: `{ count, nodes }`

### cleaner_remove_node
Remove a node by uuid.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` | `string` | Yes | `-` | Node uuid. |

**Returns**: `{ success, uuid }`
