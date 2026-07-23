---
name: cocos-animation-clip
description: "Create and list cc.AnimationClip (.anim) assets in Cocos. Use when authoring animation clips. Triggers: animation clip, anim, keyframe, animationclip."
---

# AnimationClip Skills

Create and list `.anim` assets.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `clip_add_keyframe` does not exist. For sprite sequences, create the complete clip with `animation_sprite_clip_create`.

**Routing**:
- To play clips on a node → use the `animator` module (`animation_add`).

## Skills

### animation_clip_create
Create an empty .anim asset.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` | `string` | Yes | `-` | Target url. |
| `sample` | `number` | No | `60` | Sample rate. |
| `duration` | `number` | No | `1` | Duration (s). |

**Returns**: `{ success, url, uuid }`

### animation_clip_list
List all .anim assets. **Returns**: `{ clips }`

### animation_sprite_clip_create
Create a `.anim` asset containing real `cc.Sprite.spriteFrame` keyframes and optionally bind it to a node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` | `string` | Yes | `-` | Target `.anim` URL. |
| `name` | `string` | No | `-` | Clip name. |
| `sample` | `number` | No | `12` | Frames per second. |
| `loop` | `boolean` | No | `true` | Loop wrap mode. |
| `frames` | `array` | Yes | `-` | Ordered `{spriteFrameUuid,durationFrames,event?,eventParams?}` entries. |
| `overwrite` | `boolean` | No | `false` | Replace an existing asset. |
| `assignTo` | `string` | No | `-` | Optional node name to receive `cc.Animation`. |
| `playOnLoad` | `boolean` | No | `true` | Play the bound clip on load. |

**Returns**: `{ success, url, uuid, sample, duration, frameCount, loop, assignedTo }`
