---
name: cocos-console
description: "Read and clear the Cocos skills server console buffer. Use when you want recent console entries or to clear them. Triggers: console, console get, clear console, console logs."
---

# Console Skills

Read and clear the skills server console buffer.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- `console_log` does not exist → use `debug_log` (the `debug` module).

**Routing**:
- To write a log → `debug_log` (`debug` module).
- To read errors specifically → `debug_get_errors` (`debug` module).

## Skills

### console_clear
Clear the log buffer. **Returns**: `{ success }`

### console_get
Get recent console entries.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `limit` | `integer` | No | `100` | Max entries. |

**Returns**: `{ count, entries }`
