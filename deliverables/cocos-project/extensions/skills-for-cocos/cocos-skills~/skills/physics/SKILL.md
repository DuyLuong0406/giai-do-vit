---
name: cocos-physics
description: "Add 3D rigid bodies and colliders to Cocos nodes. Use when adding 3D physics. Triggers: physics, 3d, rigidbody, collider, box, sphere, capsule."
---

# Physics Skills

Add cc.RigidBody and 3D colliders.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- For 2D physics use the `physics2d` module, not this one.

**Routing**:
- For 2D games → `physics2d` module.

## Skills

### physics_add_rigidbody
Add cc.RigidBody.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `bodyType` | `string` | No | `Dynamic` | Dynamic / Static / Kinematic. |

**Returns**: `{ success, uuid, bodyType }`

### physics_add_collider
Add a 3D collider.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Target node. |
| `colliderType` | `string` | No | `Box` | Box / Sphere / Capsule / Mesh. |

**Returns**: `{ success, uuid, colliderType }`
