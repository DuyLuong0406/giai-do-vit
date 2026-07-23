---
name: cocos-material
description: "Create and list cc.Material (.mtl) assets and bind effects in Cocos. Use when adding materials. Triggers: material, mtl, effect, shader material."
---

# Material Skills

Create and manage material assets.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `material_set_color` is best done in the material inspector — programmatic prop edits are limited; use `material_set_effect` to bind the effect.

**Routing**:
- For the shader/effect source → use the `shader` module.

## Skills

### material_create
Create a .mtl asset.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` | `string` | Yes | `-` | Target url. |
| `effectUuid` | `string` | No | `-` | Effect asset to bind. |

**Returns**: `{ success, url, uuid }`

### material_set_effect
Bind a material to an effect.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` / `url` | `string` | No | `-` | Material reference. |
| `effectUuid` | `string` | Yes | `-` | Effect asset uuid. |

**Returns**: `{ success, uuid, effectUuid }`

### material_list
List all .mtl assets. **Returns**: `{ materials }`
