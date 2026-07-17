---
name: cocos-animator
description: "Add a cc.Animation component and bind clips on a Cocos node. Use when wiring node animations. Triggers: animation, animator, play, clips, defaultClip."
---

# Animator Skills

Add and configure the cc.Animation component.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `animator_set_state` does not exist (that's Unity's Animator) → Cocos uses cc.Animation + clips.

**Routing**:
- To create clip assets → use the `animation-clip` module.

## Skills

### animation_add
Add cc.Animation and bind clips.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `clipUuids` | `array` | No | `-` | AnimationClip uuids (first becomes default). |
| `playOnLoad` | `boolean` | No | `false` | Auto-play on load. |

**Returns**: `{ success, uuid, clipCount }`
