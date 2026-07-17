---
name: cocos-screenshot
description: "Capture the scene/game view to an image — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: screenshot, capture, image, preview."
---

# Screenshot Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- Use the editor Preview/Screenshot tooling.

## Skills

### screenshot_scene
Capture the scene/game view to an image.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
