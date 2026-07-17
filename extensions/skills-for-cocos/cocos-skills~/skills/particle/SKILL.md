---
name: cocos-particle
description: "Add a 2D or 3D particle system to a Cocos node. Use when adding VFX. Triggers: particle, vfx, effect, particlesystem, emitter."
---

# Particle Skills

Add a particle system component.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `vfx_add` does not exist → use `particle_add`.

**Routing**:
- For node creation → use the `node` module first.

## Skills

### particle_add
Add a particle system.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `kind` | `string` | No | `2d` | `2d` (cc.ParticleSystem2D) or `3d` (cc.ParticleSystem). |

**Returns**: `{ success, uuid, kind }`

### particle_2d_configure
Create or update a custom `cc.ParticleSystem2D` on a node.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` / `uuid` / `path` | `string` | Yes | Target node selector. |
| `config` | `object` | Yes | Supports `duration`, `loop`, `emissionRate`, `maxParticles`, `life`, `lifeVar`, `angle`, `angleVar`, `speed`, `speedVar`, `gravity`, `startSize`, `endSize`, color arrays, `spriteFrameUuid`, `blendMode`, and `autoRemoveOnFinish`. |

Colors use `[r,g,b,a]` values from 0 to 255. Blend mode is `alpha` (`SRC_ALPHA`, `ONE_MINUS_SRC_ALPHA`) or `additive` (`SRC_ALPHA`, `ONE`) using Cocos `gfx.BlendFactor` enum values rather than WebGL constants.

**Returns**: `{ success, uuid, componentIndex, config }`
