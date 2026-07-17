---
name: cocos-validation
description: "Validate skill metadata completeness across the registry. Use when auditing the skill set. Triggers: validation, metadata, lint, audit, check."
---

# Validation Skills

Lint the registered skill metadata.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- This does not validate the scene — it validates skill metadata only.

**Routing**:
- For scene complexity → `optimization` module.

## Skills

### validation_metadata
Report metadata issues (WARN/ERROR) across all skills.

**Returns**: `{ issueCount, issues }`
