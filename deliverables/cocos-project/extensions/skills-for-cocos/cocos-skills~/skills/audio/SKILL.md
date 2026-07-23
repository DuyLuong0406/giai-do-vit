---
name: cocos-audio
description: "Add a cc.AudioSource to a Cocos node and bind a clip. Use when adding sound. Triggers: audio, sound, audiosource, clip, music, sfx."
---

# Audio Skills

Add and configure cc.AudioSource.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `audio_play` at edit time does nothing useful — set `playOnAwake` instead.

**Routing**:
- For the clip asset import → use the `asset` module.

## Skills

### audio_add_source
Add cc.AudioSource and bind a clip.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `clipUuid` | `string` | No | `-` | AudioClip asset uuid. |
| `playOnAwake` | `boolean` | No | `false` | Play on awake. |
| `volume` | `number` | No | `1` | Volume (0..1). |

**Returns**: `{ success, uuid }`
