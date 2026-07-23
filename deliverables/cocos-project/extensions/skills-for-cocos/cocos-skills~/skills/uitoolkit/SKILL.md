---
name: cocos-uitoolkit
description: "Create a UI Toolkit (UXML) element — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: uitoolkit, uxml, uss."
---

# UIToolkit Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Build runtime UI with the `ui` / `ui-anchor` modules.

## Skills

### uitoolkit_create
Create a UI Toolkit (UXML) element.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
