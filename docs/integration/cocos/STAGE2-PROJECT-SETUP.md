# Stage 2 Cocos project setup

## Disposition

**PASS - ready for orchestrator lifecycle close.** The Cocos Creator 3.8.8
project now loads the approved portrait profile, and the BaseLayerLab Canvas
retains that profile after an authenticated save/reload cycle.

This is an enabling-only Integration result. It does not claim visual fidelity,
screenshot evidence, Base Layer gameplay completion, Gate 2 approval, or a web
build.

## Verified editor identity

- project: `giai-do-vit`
- project path: `D:\workspace\cocos-games\giai-do-vit`
- Cocos Creator: `3.8.8`
- Skills for Cocos: `1.3.0`
- instance: `giaidovit_A4005F85`
- authenticated endpoint: `127.0.0.1:1921`
- automation mode: `full-auto`

The public `/health` response and authenticated project queries matched this
identity. The access token was neither printed nor persisted in project output.

## Persisted project profile

`settings/v2/packages/project.json` owns the following design resolution:

```json
{
  "general": {
    "designResolution": {
      "width": 720,
      "height": 1280,
      "fitWidth": true,
      "fitHeight": false
    }
  }
}
```

- bytes: `172`
- SHA-256: `00df6bba28663293a00f58269726ddd8439bb0401acd229a4e47a52a5939a356`
- authenticated `project_query_setting`: `720 x 1280`, `fitWidth=true`,
  `fitHeight=false`

The runtime target remains 60 FPS. Creator reports a physics fixed step of
`0.0166667` seconds, but that is simulation configuration rather than measured
rendered FPS. Objective runtime timing remains a later Base/web smoke concern.

## BaseLayerLab persistence verification

The current scene is
`db://assets/app/gameplay/lab/BaseLayerLab.scene`. Authenticated, project-pinned
Cocos Skills REST returned:

- `BaseLayerCanvas` active at `(360, 640, 0)`;
- `cc.UITransform.contentSize = 720 x 1280`;
- `cc.UITransform.anchorPoint = (0.5, 0.5)`;
- `cc.Canvas.alignCanvasWithScreen = true`;
- the Canvas camera reference is nonempty and resolves to active `UICamera`;
- `UICamera` owns enabled `cc.UITransform` and `cc.Camera` components and is at
  `(0, 0, 1000)`;
- `scene_save` succeeded;
- `scene_reload` succeeded;
- every value above remained unchanged after reload;
- `debug_get_errors(limit=200)` returned `0`;
- `console_get(limit=300)`, filtered to `level=error`, returned `0`.

No scene serialization was hand-edited. Creator normalized the untracked scene
during the required save/reload cycle: SHA-256 changed from
`397e847d32a06aca12f8dd3a829b27e2604ffd0d1e0eb9b421a5e71fa326592e`
(`19167` bytes) to
`bb8fdc6c36c9aa67da1b2886fa58848f214de3b8db842b25a7140f977f96a416`
(`19152` bytes). The post-reload scene remained logically correct.

## Acceptance results

- `INT-S2-PROJECT-IDENTITY-001`: PASS
- `INT-S2-PORTRAIT-SETTINGS-001`: PASS
- `INT-S2-SETUP-EVIDENCE-001`: PASS

## Lifecycle boundary

The Integration writer intentionally leaves the task active and
`ready-for-orchestrator-close`. The required lifecycle command refreshes
context packs that are orchestrator-owned, so the orchestrator must run:

```powershell
node tools/agent-workspace.mjs complete --project . --task stage2-configure-cocos-project-settings --evidence settings/v2/packages/project.json,docs/integration/cocos/STAGE2-PROJECT-SETUP.md,.agent-work/layers/integration/receipts/stage2-configure-cocos-project-settings-20260722.json
```

After that close and workspace validation pass, the dependent task
`stage2-register-global-cocos-import-metadata` may activate.

## Completion Review Guide

Objective and expected state: Cocos Creator opens this game with a stable
`720 x 1280` portrait UI profile, and BaseLayerLab keeps an aligned Canvas and
valid UI camera after save/reload.

Review in this order:

1. This file: confirm identity, exact profile, persistence evidence, boundaries,
   and all three acceptance results.
2. `settings/v2/packages/project.json`: confirm the four design-resolution
   values and no unrelated project setting was introduced.
3. `.agent-work/layers/integration/receipts/stage2-configure-cocos-project-settings-20260722.json`:
   confirm the machine-readable REST outcomes and zero-error checks.
4. The task record after orchestrator close: confirm status `completed`, the
   three evidence paths, and a valid workspace.

Verification command and expected result:

```powershell
node tools/agent-workspace.mjs validate --project . --full --json
```

Expected: `valid: true`. A later Base-owned web runtime smoke is still required
for actual rendered timing; visual QC remains intentionally outside this
logic-only setup result. The next unopened Integration task is the exact
28-file Cocos import-metadata registration task.
