---
name: cocos-model
description: "Add a cc.MeshRenderer and bind a mesh/material on a Cocos node. Use when placing 3D models. Triggers: model, mesh, meshrenderer, gltf, 3d."
---

# Model Skills

Render imported 3D meshes.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `model_import` does not exist → import the glTF/FBX with the `asset` module, then bind here.

**Routing**:
- For materials → `material` module.

## Skills

### model_add_mesh_renderer
Add cc.MeshRenderer and optionally bind a mesh + material.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `meshUuid` | `string` | No | `-` | Mesh sub-asset uuid. |
| `materialUuid` | `string` | No | `-` | Material asset uuid. |

**Returns**: `{ success, uuid }`
