---
name: cocos-scene
description: "Inspect, save, open, and close Cocos scenes. Use when you need the scene hierarchy/selection, to save the scene, or to switch scenes. Triggers: scene, hierarchy, save scene, open scene, scene context, selection."
---

# Scene Skills

Query and manage the open Cocos Creator scene.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- `scene_summarize` / `scene_get_hierarchy` / `hierarchy_describe` do not exist → use `scene_context` (it already includes hierarchy + selection).
- Do not poll the scene tree per-node — `scene_context` returns the whole flattened hierarchy once.

**Routing**:
- For node create/rename/reparent → use the `node` module.
- For component inspection → use the `perception` module (`node_inspect`).
- For editor selection / undo → use the `editor` module.

## Skills

### scene_context
Get hierarchy, node count, and selection in one call.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| — | — | — | — | No parameters. |

**Returns**: `{ scene, nodeCount, selection, hierarchy }`

### scene_save
Save the current scene to its asset file.

**Returns**: `{ success }`

### scene_reload
Save and reload the current scene so the editor Scene view repaints. Call after building/attaching UI via the API — the editor view does not auto-refresh on REST mutations, so this avoids manually switching scenes back and forth.

**Returns**: `{ success, scene }`

### scene_open
Open a scene by uuid or url.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` | `string` | No | `-` | Scene asset uuid. |
| `url` | `string` | No | `-` | Scene url, e.g. db://assets/Main.scene. |

**Returns**: `{ success, scene }`

### scene_close
Close the current scene.

**Returns**: `{ success }`

### scene_list
List all scene assets.

**Returns**: `{ scenes }`
