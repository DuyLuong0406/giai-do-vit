---
name: cocos-debug
description: "Emit and read the Cocos skills server log buffer. Use when you need to log a message or read recent logs/errors. Triggers: debug, log, logs, errors, console output, print."
---

# Debug Skills

Write to and read from the skills server log buffer (mirrored to the editor console).

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- `debug_clear` does not exist → use `console_clear` (the `console` module).
- `debug_get_errors` is a subset of `debug_get_logs` with `level=error` — don't call both.

**Routing**:
- To clear the buffer → `console_clear` (`console` module).

## Skills

### debug_log
Write a message to the console.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `message` | `string` | Yes | `-` | Message text. |
| `level` | `string` | No | `log` | `log` / `warn` / `error`. |

**Returns**: `{ success }`

### debug_get_logs
Read recent log entries.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `limit` | `integer` | No | `100` | Max entries. |
| `level` | `string` | No | `-` | Filter by level. |

**Returns**: `{ count, logs }`

### debug_get_errors
Recent error entries (subset of `debug_get_logs`).

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `limit` | `integer` | No | `100` | Max entries. |

**Returns**: `{ count, logs }`
