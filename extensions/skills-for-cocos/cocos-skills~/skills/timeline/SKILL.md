---
name: cocos-timeline
description: "Create a Timeline sequence — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: timeline, sequence, cutscene."
---

# Timeline Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Use cc.AnimationClip via the animation-clip / animator modules.

## Skills

### timeline_create
Create a Timeline sequence.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
