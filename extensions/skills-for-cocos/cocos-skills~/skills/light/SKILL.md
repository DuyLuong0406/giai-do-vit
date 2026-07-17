---
name: cocos-light
description: "Add Directional/Sphere/Spot lights to Cocos nodes. Use when adding lighting to a 3D scene. Triggers: light, directional, spot, point, lighting."
---

# Light Skills

Add light components.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `cc.PointLight` does not exist → use `Point`/`Sphere` (maps to cc.SphereLight).

**Routing**:
- For the camera → `camera` module.

## Skills

### light_add
Add a light component.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `lightType` | `string` | No | `Directional` | Directional / Sphere / Point / Spot. |
| `intensity` | `number` | No | `-` | Optional luminance/illuminance. |

**Returns**: `{ success, uuid, lightType }`
