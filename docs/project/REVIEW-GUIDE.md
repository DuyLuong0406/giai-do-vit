# Giai Do Vit - current Stage 2 Cocos checkpoint Review Guide

## Objective and expected end state

Review task `stage2-reconcile-current-cocos-checkpoint`. A correct review ends
with one coherent, truthful Stage 2 state:

- Gate 1 remains **APPROVED** at
  `ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`;
- the Base producer is **ACTIVE** after QC target/resource preflight;
- commits `177e61bf35e40da07f535d9f82149e7b1c21f730`,
  `91187f5b0bdebc6cdac6b13862a4943b41f88c12` and
  `ab0ec014d90ceaf2250be6411e8138977547cf96` remain bounded domain,
  resource/adapter and import/compile checkpoints respectively;
- Base context is repinned at
  `ba6072816515b6fc3add2bd5c00e618e5a374eec`;
- the four Neutral metadata files are completed at
  `5c0a7c4f743d0c7fa5fbc03af9fd125e62491b35`;
- Integration settings remains active and blocked on Windows unlock, while its
  exact dependent 28-meta task remains ready; and
- Base component/adapter and BaseLayerLab extension source may continue now,
  while first-scene Save As and Preview remain UI-blocked; and
- Browser Preview/Chrome QC, the Base-only web build and Gate 2 remain open.

Gearbox runtime and retention implementation remain closed. No line in this
checkpoint may claim a scene, Lab, visual/game-feel/balance PASS, build PASS or
Gate 2 PASS.

## Critical decisions and risks

1. Commit `ab0ec014d90ceaf2250be6411e8138977547cf96` proves exactly 29/29
   resource hashes, 22/22 SpriteFrame contracts, 11/11 imported scripts, 61/61
   Base subtree metadata closure, 105/105 unique primary/subasset UUIDs and
   zero compiler/console errors. An independent read-only re-audit passed the
   same claim. It does not render or play the game.
2. The current combined Base regression is `57/57`: the earlier `54/54` suite
   plus three import-contract tests. This is headless/import evidence, not
   Browser Preview evidence.
3. Creator-generated metadata follows source ownership. Base owns only its
   subtree metadata. Neutral owns the four frozen-contract metas. Integration
   owns settings plus the exact 28 global/sibling/game-kit metas; no layer may
   retain or hand-author another owner's UUIDs.
4. Neutral advanced after the `ba60728` repin: its task/request are completed
   and its four files are committed at `5c0a7c4`. Documentation must report
   that current state, not the earlier active handoff.
5. Integration project identity passed on the exact `giai-do-vit` Cocos 3.8.8
   instance, but Windows is locked. No portrait/60-FPS Project Settings UI
   mutation was attempted. The same stable task must resume after unlock.
6. The 28-meta Integration follow-up depends on settings completion. Its
   current `ready` state is not permission to bypass that dependency.
7. Pinned Skills For Cocos 1.3.0 exposes 112 full-auto skills but only six
   scene operations: context/save/reload/open/close/list. It has no scene
   create or Save As, no Preview launch/current-URL, and its screenshot skill
   returns `not_supported_in_cocos`.
8. Authenticated read-only port-1922 queries identify the exact project and an
   untitled current scene containing only `Main Light` and `Main Camera`;
   `scene_list` returns zero. REST cannot persist the first scene until Creator
   Save As creates an asset.
9. The desktop lock blocks Project Settings, first-scene Save As and Preview,
   but not Base-owned Component/Lab-extension source, headless tests, script
   import or read-only/safe supported REST work. Documentation must not turn a
   UI blocker into a global Base blocker.
10. The active QC record is ready for implementation and has no completed
   player-visible review round. A resource report or zero compiler errors
   cannot be promoted into visual fidelity, game feel or balance acceptance.
11. This Project task intentionally does not edit
   `FRAMEWORK-IMPROVEMENTS.yaml`, any producer/QC output, control-plane task
   manifests or framework files.

## Ordered review path

1. [`ACCEPTANCE.md`](ACCEPTANCE.md) - confirm the current decision table and
   that `PRJ-S2-STATUS-001`, `PRJ-S2-META-ROUTING-001` and
   `PRJ-S2-NEXT-SLICE-001` each appear exactly once.
2. [`STAGE-2-PLAN.md`](STAGE-2-PLAN.md) and
   [`ARCHITECTURE.md`](ARCHITECTURE.md) - confirm Base activation, the three
   bounded checkpoints, metadata ownership and the strict next-slice order.
3. [Base acceptance](../base-layer/ACCEPTANCE.md),
   [import/compile receipt](../base-layer/STAGE2-COCOS-IMPORT-COMPILE-RECEIPT.md)
   and [import contract test](../../test/base-layer/stage2/cocos-import-contract.test.ts)
   - confirm the exact import evidence and its explicit non-visual boundary.
4. [Runtime activation](../../assets/app/gameplay/config/runtime-activation.v2.json),
   [Base facade](../../assets/app/gameplay/GameBaseLayer.ts) and
   [Cocos driver](../../assets/app/gameplay/presentation/CocosBaseRunDriver.ts)
   - confirm fail-closed resource authority and that the domain remains
   independent from `cc`, Gearbox and retention.
5. [Pinned scene skill](../../extensions/skills-for-cocos/cocos-skills~/skills/scene/SKILL.md),
   [scene implementation](../../extensions/skills-for-cocos/source/skills/SceneSkills.ts),
   [screenshot skill](../../extensions/skills-for-cocos/cocos-skills~/skills/screenshot/SKILL.md)
   and [screenshot implementation](../../extensions/skills-for-cocos/source/skills/ScreenshotSkills.ts)
   - confirm the missing create/Save-As/Preview capabilities and unsupported
   screenshot boundary from project-local versioned evidence.
6. Authenticated read-only `/health`, full-auto `/skills`, `project_info`,
   `editor_get_context`, `scene_context` and `scene_list` results from port
   1922 - confirm exact project identity, six scene skills, the two-node
   untitled scene and zero scene assets without printing the access token.
7. [QC Target Output](../quality/stage2-implement-base-layer-ten-levels/TARGET-OUTPUT.md),
   [Resource Report](../quality/stage2-implement-base-layer-ten-levels/RESOURCE-REPORT.md)
   and `.agent-work/quality/qc-stage2-base-layer-ten-levels.json` - confirm
   preflight readiness while player-visible review remains absent.
8. Neutral task/receipt/request, Integration settings task/blocked receipt,
   Integration 28-meta task/request and `.agent-work/workspace.json` - confirm
   exact owners, current lifecycle states and dependency order.
9. Project task
   `.agent-work/layers/project/tasks/stage2-reconcile-current-cocos-checkpoint.json`
   and its private receipt - confirm only the four planned Project docs changed,
   the task remains active and completion/commit are left to the orchestrator.

Generated context packs, Cocos caches, copied game-kit TypeScript, binary
resources and Creator-generated metadata require hash/scope review, not
subjective source review. No producer-, Integration-, Neutral- or QC-owned file
belongs in this Project task's diff.

## Verification commands and expected results

Run from `D:\workspace\cocos-games\giai-do-vit`.

```powershell
node tools/run-typescript.mjs --test test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME = 'tsx'
node tools/run-typescript.mjs --test test/base-layer/stage2/cocos-import-contract.test.ts
Remove-Item Env:\COCOS_TYPESCRIPT_RUNTIME
```

Expected: `57/57` and `3/3` respectively, zero failures/skips. The solver log
remains `solved=30`, `maximumExpanded=93`, `maximumBeam=1`.

Run the live tooling audit without printing the project token:

```powershell
$baseUri = 'http://127.0.0.1:1922'
$token = (Get-Content -Raw -LiteralPath 'temp/cocos-skills/access-token').Trim()
$headers = @{ 'X-Cocos-Skills-Token' = $token }
$health = Invoke-RestMethod -Uri "$baseUri/health"
$manifest = Invoke-RestMethod -Uri "$baseUri/skills?mode=full-auto" -Headers $headers
function Invoke-ReadOnlySkill([string]$name) {
  Invoke-RestMethod -Uri "$baseUri/skill/$name" -Headers $headers -Method Post -ContentType 'application/json' -Body '{}'
}
$context = (Invoke-ReadOnlySkill 'scene_context').result
$sceneList = (Invoke-ReadOnlySkill 'scene_list').result.scenes
$sceneSkills = @($manifest.skills.name | Where-Object { $_ -like 'scene_*' })
[pscustomobject]@{
  project = $health.projectName
  extension = $health.version
  editor = $health.editorVersion
  instance = $health.instanceId
  skillCount = @($manifest.skills).Count
  sceneSkills = $sceneSkills
  nodes = @($context.hierarchy.name)
  sceneAssetCount = @($sceneList).Count
}
```

At this recorded checkpoint expect `giai-do-vit`, extension `1.3.0`, editor
`3.8.8`, instance `giaidovit_A4005F85`, 112 skills, exactly the six scene
skills `context/save/reload/open/close/list`, nodes `Main Light` and
`Main Camera`, and `sceneAssetCount=0`. The project-local scene/screenshot
source must also confirm no create/Save As/Preview API and
`not_supported_in_cocos` for screenshots. If later disposable untitled-scene
work changes the node count, it is not persisted acceptance.

```powershell
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/agent-workspace.mjs validate --project . --full --json
git -c core.safecrlf=false diff --check -- docs/project/STAGE-2-PLAN.md docs/project/ARCHITECTURE.md docs/project/ACCEPTANCE.md docs/project/REVIEW-GUIDE.md
```

Expected: layered docs pass; workspace validation returns `valid=true` with no
errors (warnings, if any, must be limited to explicitly active concurrent
outputs); scoped diff check reports no whitespace errors.

Also verify:

- each new Project acceptance ID occurs exactly once in `ACCEPTANCE.md`;
- all local links added by this task resolve;
- changed public docs are UTF-8 without BOM or replacement characters;
- the three implementation commits, repin commit and Neutral commit resolve;
- `git status --short` shows no Project edits outside the four planned docs and
  the authorized private Project receipt; and
- `docs/project/FRAMEWORK-IMPROVEMENTS.yaml` is unchanged by this task.

## Manual boundary scenarios

1. Ask whether Cocos imports compile: expect yes for the exact bounded Base
   checkpoint and zero observed errors.
2. Ask whether the game is visually complete: expect no; no production scene,
   Lab or Browser Preview comparison exists.
3. Ask Base to retain `assets/app/gameplay.meta` or game-kit metadata: expect an
   owner-routed Integration task, never a Base write.
4. Ask whether the four Neutral contract metas are still active: expect no;
   they are completed at `5c0a7c4` with an owning PASS receipt.
5. Ask to run the Integration 28-meta task before project settings: expect no;
   it remains ready behind the active settings dependency.
6. Ask REST to create or Save As the first scene: expect rejection; the pinned
   surface can only save an already persisted current scene.
7. Ask whether desktop lock stops Base source work: expect no; Component,
   adapter, Lab-extension and headless work can continue now.
8. Ask REST to launch Preview, return its URL or capture a screenshot: expect
   no; use Creator GUI plus Chrome current-tab/capture after unlock and never
   guess the URL.
9. Ask to begin Gearbox, retention, rewards, persistence or platform gameplay:
   expect closed.
10. Ask to present Gate 2 now: expect rejection until component/Lab/scene,
   Browser Preview/Chrome QC and Base-only web-build evidence all pass.

## Known limitations and handoff

- Windows must be unlocked before Integration can finish portrait/60-FPS
  Project Settings, Base can Save As the first scene, or Creator can launch
  Preview. Base source/component/Lab-extension work remains unblocked.
- Pinned Skills For Cocos cannot create/Save As the first scene, launch or
  discover Browser Preview, or capture a screenshot; the recorded scene is
  untitled with two nodes and zero scene assets.
- No production Cocos component, BaseLayerLab, saved Base-only scene or Cocos 3
  prefab/animation reconstruction is accepted.
- No Browser Preview URL/capture, Google Chrome comparison, visual fidelity,
  game-feel, balancing, motion/audio/physics or responsive PASS exists.
- No Base-only standalone web build or smoke-test artifact exists.
- No framework mutation, final deliverable, Gate 2 approval, Project-doc commit
  or task completion is authorized by this reconciliation.

The next source sequence starts now with the Base production Component and
BaseLayerLab extension. The UI-gated sequence after unlock is settings plus
first-scene Save As, REST construction/save on that persisted asset, Creator
Preview plus Chrome URL discovery/capture, independent QC, the Base-only web
build, then a Gate 2 candidate. The Project diff and private receipt remain for
orchestrator audit. Next unopened gate: **Gate 2**.
