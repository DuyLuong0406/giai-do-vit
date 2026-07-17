---
name: cocos-physics2d
description: "Add 2D rigid bodies and colliders to Cocos nodes. Use when adding 2D physics. Triggers: physics, 2d, rigidbody2d, collider, box, circle, body."
---

# Physics2D Skills

Add cc.RigidBody2D and 2D colliders.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- `add_rigidbody` does not exist → use `physics2d_add_rigidbody`.

**Routing**:
- For 3D physics → use the `physics` module.

## Skills

### physics2d_add_rigidbody
Add cc.RigidBody2D.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `bodyType` | `string` | No | `Dynamic` | Dynamic / Static / Kinematic / Animated. |

**Returns**: `{ success, uuid, bodyType }`

### physics2d_add_collider
Add a 2D collider.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `colliderType` | `string` | No | `Box` | Box / Circle / Polygon. |

**Returns**: `{ success, uuid, colliderType }`
