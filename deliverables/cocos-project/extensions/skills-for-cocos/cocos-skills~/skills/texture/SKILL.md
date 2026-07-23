---
name: cocos-texture
description: "Configure texture importer settings and 9-slice borders on SpriteFrames in Cocos. Use for scalable UI art. Triggers: texture, spriteframe, 9-slice, sliced, border, import type."
---

# Texture Skills

Texture/SpriteFrame importer settings.

> **9-SLICE is mandatory** for any art the UI scales (buttons, frames, panels,
> progress bars) — set borders here, then use a Sliced `cc.Sprite`.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not stretch a Simple sprite for scalable art → set 9-slice borders with `texture_set_slice`.
- Store one border definition per SpriteFrame. Shared UI instances cannot use conflicting borders without separate SpriteFrame assets.
- Use project-owned `db://assets/...` art for generated UI borders; do not mutate built-in editor assets.

**Routing**:
- To render the sprite → use `ui_create_sprite` (`ui` module).

## Skills

### texture_set_type
Set the import type.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` / `url` | `string` | No | `-` | Texture asset. |
| `type` | `string` | Yes | `-` | e.g. `sprite-frame`, `texture`. |

**Returns**: `{ success, uuid, type }`

### texture_set_slice
Set 9-slice borders on the SpriteFrame sub-meta. Then render it with `ui_create_sprite(spriteType="sliced", sizeMode="custom")`.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` / `url` | `string` | No | `-` | Texture asset. |
| `top` / `bottom` / `left` / `right` | `integer` | No | `0` | Border insets (px). |

**Returns**: `{ success, uuid, borders }`

### texture_set_pivot
Set the normalized SpriteFrame pivot used by animation frames.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` / `url` | `string` | No | `-` | Texture asset with a SpriteFrame sub-meta. |
| `x` | `number` | Yes | `-` | Horizontal pivot from `0` to `1`. |
| `y` | `number` | Yes | `-` | Vertical pivot from `0` to `1`. |

**Returns**: `{ success, uuid, pivot }`
