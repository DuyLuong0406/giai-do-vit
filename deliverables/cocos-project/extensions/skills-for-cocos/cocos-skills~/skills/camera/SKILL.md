---
name: cocos-camera
description: "Add a cc.Camera to a Cocos node and set projection. Use when adding cameras. Triggers: camera, view, projection, ortho, perspective."
---

# Camera Skills

Add and configure cc.Camera.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `Camera.main` does not exist in Cocos → reference the camera node via an `@property`.

**Routing**:
- For node creation → use the `node` module first.

## Skills

### camera_add
Add cc.Camera.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `projection` | `string` | No | `ortho` | `ortho` or `perspective`. |

**Returns**: `{ success, uuid, projection }`
