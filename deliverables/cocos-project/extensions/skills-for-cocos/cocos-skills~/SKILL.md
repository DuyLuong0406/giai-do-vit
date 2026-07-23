---
name: cocos-skills
description: "Cocos Creator 3.8 editor automation via REST API — create nodes, add components, build scenes, manage assets, run jobs. Use when automating Cocos Creator, building a scene without hand-editing scene JSON, or porting a game to Cocos. Triggers: cocos, cocos creator, cc 3.8, build scene, create node, douyin minigame, automate cocos."
---

# Cocos Skills

AI automation for **Cocos Creator 3.8** through a REST API exposed by the
`Skills For Cocos` editor extension. It mirrors the UnitySkills mechanism:
skills are discovered from `@CocosSkill` decorators, called over HTTP, and
long-running work runs as polled **jobs**.

## Where things live

| What | Where |
|---|---|
| REST server | `http://127.0.0.1:1921` (ports 1921–1931, multi-instance) |
| Python client | `~/.claude/skills/cocos-skills/scripts/cocos_skills.py` |
| Per-module docs | `~/.claude/skills/cocos-skills/skills/<module>/SKILL.md` |
| Extension source | `Cocos-Skills/SkillsForCocos/source/` |
| Registry (instances) | `~/.cocos_skills/registry.json` |
| REST access token | `<project>/temp/cocos-skills/access-token` |

## How to call a skill

```python
import cocos_skills
cocos_skills.call_skill("node_create", name="Player", parent="Canvas")
```

The Python client discovers the per-project REST token automatically. Direct
HTTP clients must send it as `X-Cocos-Skills-Token`. `/health` remains public
for discovery; every mutation/query endpoint requires the token. Browser CORS
is intentionally disabled.

Group multi-step mutations into a single undoable workflow:

```python
with cocos_skills.workflow_context("build_player", "Create player node + sprite"):
    cocos_skills.call_skill("node_create", name="Player", parent="Canvas")
    cocos_skills.call_skill("component_add", node="Player", componentType="cc.Sprite")
```

## Identity in Cocos (vs Unity)

- Nodes are identified by **UUID (string)** — there is no integer instanceId.
- Target any node with the triplet `(name | uuid | path)`; `path` is the
  hierarchy path, e.g. `"Canvas/Panel/StartButton"`.
- Script components are referenced by **CID (compressed UUID)**, never the
  `@ccclass` name or the raw asset UUID.

## Modes

- `GET /mode`, `POST /mode {"mode":"full-auto"}`.
- **Semi-Auto** (default): core categories only — script, perception, scene,
  editor, asset, workflow, debug, console.
- **Full-Auto**: every skill (full scene building without writing code).

## Async jobs

Enable Auto-Async and `call_skill` transparently queues a job and polls it:
`POST /skill/{name}` → `{ _autoAsync, jobId, pollUrl }` → `GET /jobs/{id}`.
Job state persists to `<project>/temp/cocos-skills/jobs.json`, so polling
survives an extension reload. Helpers: `wait_job`, `get_job_progress`,
`cancel_job`, `list_jobs`, `clear_jobs`.

Calls containing credential fields and `imagegen_config` always execute
synchronously so secrets are never persisted in `jobs.json`.

## Decision: write a script, or just call skills?

- Building a scene / placing nodes / configuring components → **no script**, use skills.
- Runtime gameplay logic (input, rules, AI) → write a `@ccclass` Component with
  `script_create`, then bind references via `component_set_reference`.

## Script-writing rules (do not violate)

- Use `@ccclass` / `@property` from `cc`'s `_decorator`; one Component = one job.
- Wire dependencies via `@property` set in the editor — **never** look nodes up
  at runtime (`getChildByName`, scene walks). This is the Cocos analog of the
  Unity "no GetComponent / Find" rule.

## Batch rule

When operating on ≥ 2 objects use the `*_batch` variant
(`node_create_batch`) — one call is far cheaper than N calls.

## Data overlap — do not double-fetch

`scene_context` already includes hierarchy + stats + selection. Don't also call
`scene_summarize` / `scene_get_hierarchy` / `hierarchy_describe`.
