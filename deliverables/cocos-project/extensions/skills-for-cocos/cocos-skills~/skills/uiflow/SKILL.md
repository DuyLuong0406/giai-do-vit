---
name: cocos-uiflow
description: "Produce a UI flow map — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: uiflow, flow, screens, navigation."
---

# UIFlow Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Enumerate screens with `scene_context` + `prefab_list`.

## Skills

### uiflow_map
Produce a UI flow map.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
