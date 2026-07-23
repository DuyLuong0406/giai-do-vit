---
name: cocos-xr
description: "Add an XR (VR/AR) session rig — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: xr, vr, ar, session."
---

# XR Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Install the Cocos XR package and configure in the editor.

## Skills

### xr_add_session
Add an XR (VR/AR) session rig.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
