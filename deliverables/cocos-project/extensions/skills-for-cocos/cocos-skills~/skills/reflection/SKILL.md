---
name: cocos-reflection
description: "Arbitrary reflective method invocation — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: reflection, invoke, dynamic, method."
---

# Reflection Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Use the typed scene/component/asset skills.

## Skills

### reflection_invoke
Arbitrary reflective method invocation.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
