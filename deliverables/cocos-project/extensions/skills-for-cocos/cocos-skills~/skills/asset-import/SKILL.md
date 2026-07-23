---
name: cocos-asset-import
description: "Read and write an asset's importer meta userData in Cocos. Use when changing import options. Triggers: importer, meta, import settings, userdata."
---

# AssetImport Skills

Inspect and tweak importer meta.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- For 9-slice borders use `texture_set_slice` (`texture` module).

**Routing**:
- For texture type/borders → `texture` module.

## Skills

### importer_get_meta
Read an asset's meta.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` / `url` | `string` | No | `-` | Asset reference. |

**Returns**: `{ uuid, meta }`

### importer_set_user_data
Set one userData field on the meta.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `uuid` / `url` | `string` | No | `-` | Asset reference. |
| `key` | `string` | Yes | `-` | userData key. |
| `value` | `object` | Yes | `-` | New value. |

**Returns**: `{ success, uuid, key }`
