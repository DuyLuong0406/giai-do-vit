---
name: cocos-optimization
description: "Analyse a Cocos scene for node/component counts and depth. Use when checking scene complexity. Triggers: optimization, stats, analyze, complexity, scene size."
---

# Optimization Skills

Scene complexity analysis.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- This does not auto-optimize — it reports stats.

**Routing**:
- For empty-node cleanup → `cleaner` module.

## Skills

### optimization_scene_stats
Node count, total components, max depth. **Returns**: `{ nodeCount, componentCount, maxDepth }`
