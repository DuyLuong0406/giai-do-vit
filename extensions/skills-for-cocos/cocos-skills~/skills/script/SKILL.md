---
name: cocos-script
description: "Generate, list, and read @ccclass TypeScript Components for Cocos. Use when adding runtime gameplay logic that needs its own component. Triggers: script, create script, ccclass, component class, typescript, runtime logic."
---

# Script Skills

Author `@ccclass` TypeScript components.

> Emitted code follows the project conventions: `@ccclass` / `@property`, one
> Component = one job, references wired via `@property` in the editor — **never**
> looked up at runtime (`getChildByName`, scene walks).

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- Do not write gameplay logic into scene JSON — put it in a `@ccclass` component via `script_create`.
- Do not reference nodes at runtime by name → declare an `@property` and wire it with `component_set_reference`.

**Routing**:
- After creating a script, attach it with `component_add` (use its CID) and wire refs with `component_set_reference` (`component` module).

## Skills

### script_create
Create a `@ccclass` Component.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `className` | `string` | Yes | `-` | PascalCase class name. |
| `url` | `string` | No | `db://assets/scripts/<ClassName>.ts` | Target url. |
| `baseClass` | `string` | No | `Component` | Base class. |
| `properties` | `array` | No | `-` | JSON array of `{name, type}` → `@property` fields. |

**Returns**: `{ success, url, className, uuid }`

### script_list
List all TypeScript scripts. **Returns**: `{ scripts }`

### script_read
Read a script's source.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `url` / `uuid` | `string` | No | `-` | Script reference. |

**Returns**: `{ url, content }`
