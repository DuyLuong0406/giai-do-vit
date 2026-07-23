---
name: cocos-editor
description: "Editor-level state, selection, and undo/redo for Cocos Creator. Use when you need project/selection context or want to select a node, undo, or save-all. Triggers: editor, selection, select node, undo, redo, save all, project info."
---

# Editor Skills

Editor-level state and actions.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- `editor_get_state` / `editor_get_selection` do not exist → use `editor_get_context` (includes both).
- Do not assume an undo stack across reloads — `editor_undo` only undoes recent scene ops.

**Routing**:
- For scene hierarchy → use the `scene` module (`scene_context`).
- For grouping mutations into an undoable task → use the `workflow` module.

## Skills

### editor_async_mode
Get or set async job mode. When enabled, every skill call is queued as a pollable `/jobs` entry instead of blocking the server — use it for long work like image generation.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `enabled` | `boolean` | No | `-` | Turn async/job mode on or off. Omit to just read current state. |

**Returns**: `{ success, asyncMode }`

### editor_get_context
Project info + current scene + current selection.

**Returns**: `{ project, editorVersion, scene, selection }`

### editor_select
Select a node by name, uuid, or path.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |

**Returns**: `{ success, uuid }`

### editor_undo
Undo the last scene operation. **Returns**: `{ success }`

### editor_redo
Redo the last undone operation. **Returns**: `{ success }`

### editor_save_all
Save the scene and flush asset changes. **Returns**: `{ success }`
