---
name: cocos-package
description: "List installed packages/extensions — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: package, extension, module, list."
---

# Package Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Manage via Extension Manager / Project Settings.

## Skills

### package_list
List installed packages/extensions.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
