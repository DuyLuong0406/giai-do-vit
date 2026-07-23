---
name: cocos-scriptableobject
description: "Create JSON data assets (the Cocos analog of a ScriptableObject). Use for data containers/config. Triggers: scriptableobject, data asset, json, config, container."
---

# ScriptableObject Skills

Cocos has no ScriptableObject; the analog is a JSON data asset.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- There is no `cc.ScriptableObject` — use a JSON asset (load via JsonAsset at runtime).

**Routing**:
- For arbitrary asset files → `asset` module.

## Skills

### so_create_data
Create a JSON data asset.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` | `string` | Yes | `-` | Target url, e.g. db://assets/data/Level1.json. |
| `data` | `object` | No | `{}` | JSON-serialisable data. |

**Returns**: `{ success, url, uuid }`
