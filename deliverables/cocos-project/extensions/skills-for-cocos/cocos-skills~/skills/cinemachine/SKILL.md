---
name: cocos-cinemachine
description: "Add a virtual camera — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: cinemachine, vcam, follow camera."
---

# Cinemachine Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Add a cc.Camera (camera module) + a follow @ccclass.

## Skills

### cinemachine_add_vcam
Add a virtual camera.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
