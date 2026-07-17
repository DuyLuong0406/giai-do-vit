---
name: cocos-ui
description: "Composite helpers to create Sprite/Label/Button UI nodes in Cocos. Use when building UI screens. Triggers: ui, label, sprite, button, text, canvas, screen."
---

# UI Skills

One-call helpers that create a node + UI component together.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `ui_create_text` does not exist → use `ui_create_label`.
- Do not draw UI with `cc.Graphics` — use `cc.Sprite` (these helpers do).

**Routing**:
- For sizing/anchoring/stretch → use the `ui-anchor` module.
- For wiring button clicks → use the `event` module (`event_add_click`).
- For low-level component control → use the `component` module.

## Skills

### ui_create_label
Create a node with a cc.Label.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | `string` | No | `Label` | Node name. |
| `parent` | `string` | No | `-` | Parent (usually a Canvas). |
| `text` | `string` | No | `Label` | Label text. |
| `fontSize` | `integer` | No | `40` | Font size. |

**Returns**: `{ success, uuid, text }`

### ui_create_sprite
Create a node with a cc.Sprite.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | `string` | No | `Sprite` | Node name. |
| `parent` | `string` | No | `-` | Parent node. |
| `spriteFrameUuid` | `string` | No | `-` | SpriteFrame asset uuid. |
| `spriteType` | `string` | No | `-` | `simple`, `sliced`, `tiled`, or `filled`. |
| `sizeMode` | `string` | No | auto | `custom`, `trimmed`, or `raw`; non-simple sprites default to `custom`. |

**Returns**: `{ success, uuid }`

### ui_create_button
Create a Sprite + cc.Button + child Label.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | `string` | No | `Button` | Node name. |
| `parent` | `string` | No | `-` | Parent node. |
| `text` | `string` | No | `Button` | Button label. |
| `spriteFrameUuid` | `string` | No | `-` | Optional button background SpriteFrame uuid. |
| `spriteType` | `string` | No | `-` | `simple`, `sliced`, `tiled`, or `filled`. |
| `sizeMode` | `string` | No | auto | `custom`, `trimmed`, or `raw`. |

**Returns**: `{ success, uuid, labelUuid }`

### ui_set_label_text
Set the text of an existing cc.Label.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `text` | `string` | Yes | `-` | New text. |

**Returns**: `{ success, uuid, text }`

### ui_wave_banner
Build a tower-defense wave HUD in one call: a WAVE/timer card plus a green kill-count bar with a skull badge, themed with the GUI Pro Dark sprites. Returns the label/fill node uuids so a controller can bind and drive them at runtime.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` | `string` | No | `WaveBanner` | Root node name. |
| `parent` | `string` | No | `Canvas` | Parent node name/path/uuid. |
| `x` | `number` | No | `-248` | Root X position (design space). |
| `y` | `number` | No | `548` | Root Y position (design space). |
| `wave` | `integer` | No | `11` | Wave number shown in the strip. |
| `time` | `string` | No | `00:00` | Timer text. |
| `kills` | `integer` | No | `0` | Current kill count. |
| `maxKills` | `integer` | No | `50` | Target kill count (bar denominator). |

**Returns**: `{ success, uuid, waveText, timerText, killText, fill }`

## Example

    # Build the wave HUD at top-left, 0/50 kills, wave 11
    call_skill("ui_wave_banner", parent="Canvas", wave=11, time="00:00", kills=0, maxKills=50)
