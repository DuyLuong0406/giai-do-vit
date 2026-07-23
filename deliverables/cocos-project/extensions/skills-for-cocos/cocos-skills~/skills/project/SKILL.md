---
name: cocos-project
description: "Read Cocos project info/settings and install the shared Base framework. Use when you need project name/path, a setting value, or to scaffold the team Base into a project. Triggers: project, settings, config, info, install base, scaffold, framework."
---

# Project Skills

Read project info and settings, and scaffold the shared Base framework.

## Guardrails

**Mode**: Semi-Auto (available by default)

**DO NOT** (common hallucinations):
- `project_set_setting` is not exposed — change settings in Project Settings UI.
- `base_install` / `install_base` do not exist → use `project_install_base`.

**Routing**:
- For editor selection/state → `editor` module.
- For how to USE the Base after installing (PopupManager, SoundManager, CocosUtil…) → `base` module.

## Skills

### project_info
Project name, path, editor version. **Returns**: `{ name, path, editorVersion }`

### project_query_setting
Query a setting by category + key.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `category` | `string` | Yes | `-` | e.g. `project`, `engine`. |
| `key` | `string` | Yes | `-` | Setting key. |

**Returns**: `{ category, key, value }`

### project_install_base
Copy the bundled shared Base framework (Utils, Popup, Sound, Event, Tweens, common UI components) into `assets/<targetDir>` so the project codes against the team standard. After copying it refreshes the asset DB so Cocos imports the scripts. See the `base` module for the API.

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `targetDir` | `string` | No | `Base` | Folder name under `assets/`. |
| `force` | `boolean` | No | `false` | Overwrite if the target already exists. |

**Returns**: `{ success, targetDir, fileCount }`
