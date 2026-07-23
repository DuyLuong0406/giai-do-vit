---
name: cocos-event
description: "Wire cc.Button click handlers to a component method in Cocos. Use when hooking up UI buttons. Triggers: event, button, click, handler, onclick, wire."
---

# Event Skills

Wire UI events to component methods (the editor-native way, not runtime lookups).

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- Do not subscribe to clicks at runtime by finding the button → wire `clickEvents` in the editor with `event_add_click`.

**Routing**:
- To create the button → use `ui_create_button` (`ui` module).
- The handler method lives on a `@ccclass` component from the `script` module.

## Skills

### event_add_click
Wire a button click to `component.handler` on a target node.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `name` / `uuid` / `path` | `string` | No | `-` | Button node. |
| `targetNode` | `string` | Yes | `-` | Node holding the handler component. |
| `component` | `string` | Yes | `-` | Component class with the method. |
| `handler` | `string` | Yes | `-` | Method name. |
| `customEventData` | `string` | No | `''` | Optional event data. |

**Returns**: `{ success, uuid, handler }`
