---
name: cocos-smart
description: "High-level composite helpers that chain primitives (e.g. set up a UI Canvas). Use for one-call scene setup. Triggers: smart, canvas, setup, composite, scaffold."
---

# Smart Skills

Composite, one-call setup helpers.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- For individual nodes/components use the `node` / `component` modules.

**Routing**:
- For UI elements under the canvas → `ui` module.

## Skills

### smart_create_canvas
Create a cc.Canvas node ready to host UI.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | `string` | No | `Canvas` | Canvas node name. |

**Returns**: `{ success, uuid }`
