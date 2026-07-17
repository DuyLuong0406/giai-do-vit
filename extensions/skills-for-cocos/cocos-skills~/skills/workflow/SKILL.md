---
name: cocos-workflow
description: "Group multiple Cocos mutations into an undoable task and roll them back. Use when building multi-step scene changes you may want to undo as a unit. Triggers: workflow, task, transaction, undo, rollback, history."
---

# Workflow Skills

Group mutations into undoable tasks. The Python client's `workflow_context`
wraps `workflow_task_start` / `workflow_task_end` for you.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- Do not nest tasks — end the current task before starting another.
- `workflow_commit` does not exist → use `workflow_task_end`.

**Routing**:
- For editor-level single undo → `editor_undo` (`editor` module).

## Skills

### workflow_task_start
Begin a task; later mutations are grouped under it.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `tag` | `string` | Yes | `-` | Short task tag. |
| `description` | `string` | No | `''` | Human description. |

**Returns**: `{ success, taskId, isRecording }`

### workflow_task_end
End the current task and persist it. **Returns**: `{ success, isRecording }`

### workflow_session_status
Report recording state + current task ids. **Returns**: `{ success, isRecording, currentTaskId, currentTaskTag, currentTaskDescription }`

### workflow_history
List recent tasks. **Returns**: `{ tasks }`

### workflow_undo
Roll back a task by id (removes the nodes it created).

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `taskId` | `string` | Yes | `-` | Task id from history. |

**Returns**: `{ success, reverted, removed }`
