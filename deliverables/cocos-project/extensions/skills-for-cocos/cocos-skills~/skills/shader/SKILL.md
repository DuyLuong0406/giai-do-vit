---
name: cocos-shader
description: "Create and list .effect (shader) assets in Cocos. Use when adding custom shaders. Triggers: shader, effect, glsl, ccshader."
---

# Shader Skills

Create and list `.effect` assets.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `shader_compile` does not exist → Cocos compiles effects on import.

**Routing**:
- To use an effect in a material → use the `material` module (`material_set_effect`).

## Skills

### shader_create
Create a .effect asset.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` | `string` | Yes | `-` | Target url. |
| `source` | `string` | No | `-` | Effect source (minimal template if omitted). |

**Returns**: `{ success, url, uuid }`

### shader_list
List all .effect assets. **Returns**: `{ effects }`
