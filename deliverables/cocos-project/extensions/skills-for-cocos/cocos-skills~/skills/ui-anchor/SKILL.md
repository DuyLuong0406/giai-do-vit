---
name: cocos-ui-anchor
description: "Set UITransform size/anchor and add cc.Widget alignment (incl. full-stretch) on Cocos UI nodes. Use when laying out responsive UI. Triggers: size, anchor, widget, stretch, align, fill, uitransform."
---

# UIAnchor Skills

Layout: UITransform size/anchor and cc.Widget alignment.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `set_offset` / `set_stretch` do not exist → use `widget_stretch` for full-fill.
- Do not set `offsetMin`/`offsetMax` (not serialized in Cocos) — use Widget margins.

**Routing**:
- To create the UI node first → use the `ui` module.

## Skills

### ui_set_size
Set UITransform content size.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `width` | `number` | Yes | `-` | Width. |
| `height` | `number` | Yes | `-` | Height. |

**Returns**: `{ success, uuid, size }`

### ui_set_anchor
Set UITransform anchor point.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `x` | `number` | No | `0.5` | Anchor X (0..1). |
| `y` | `number` | No | `0.5` | Anchor Y (0..1). |

**Returns**: `{ success, uuid, anchor }`

### widget_stretch
Add a cc.Widget that fills the parent (all margins equal).

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `margin` | `number` | No | `0` | Margin on all edges. |

**Returns**: `{ success, uuid }`
