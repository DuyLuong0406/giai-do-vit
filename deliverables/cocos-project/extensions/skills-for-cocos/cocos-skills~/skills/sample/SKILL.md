---
name: cocos-sample
description: "A trivial demo/health skill to verify connectivity. Use to smoke-test the server. Triggers: sample, hello, demo, health, ping."
---

# Sample Skills

Connectivity smoke test.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- This does not modify the project — it is a read-only greeting.

**Routing**:
- For real server status → `GET /health`.

## Skills

### sample_hello
Greeting + loaded skill count.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `who` | `string` | No | `world` | Name to greet. |

**Returns**: `{ message, skillCount, editorVersion }`
