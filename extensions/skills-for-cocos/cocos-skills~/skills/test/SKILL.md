---
name: cocos-test
description: "Run editor/play-mode tests — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: test, run, unit, qa."
---

# Test Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Test @ccclass logic with an external runner (e.g. jest).

## Skills

### test_run
Run editor/play-mode tests.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
