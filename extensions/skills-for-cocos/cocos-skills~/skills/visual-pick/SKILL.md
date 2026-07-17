---
name: cocos-visual-pick
description: "Read the editor's current node selection in Cocos. Use when acting on whatever the user has selected. Triggers: selection, selected, pick, current node."
---

# VisualPick Skills

Read the current editor selection.

## Guardrails

**Mode**: Full-Auto required

**DO NOT** (common hallucinations):
- To change selection use `editor_select` (`editor` module); this is read-only.

**Routing**:
- For full editor context → `editor_get_context`.

## Skills

### visualpick_selection
Get selected node uuids. **Returns**: `{ count, uuids }`
