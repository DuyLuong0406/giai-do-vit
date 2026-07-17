---
name: cocos-profiler
description: "Frame timing/draw-call profiling — no Cocos Creator equivalent (returns not_supported_in_cocos). Use when a request mentions this Unity concept. Triggers: profiler, performance, fps, stats."
---

# Profiler Skills

A Unity concept with no Cocos Creator equivalent — kept so the skill surface stays parallel with UnitySkills.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not expect this to mutate the project — it returns `{ error: "not_supported_in_cocos" }`.

**Routing**:
- For scene complexity use `optimization_scene_stats` (optimization module).

## Skills

### profiler_frame_stats
Frame timing/draw-call profiling.

**Returns**: `{ error: "not_supported_in_cocos", feature, suggestion }`
