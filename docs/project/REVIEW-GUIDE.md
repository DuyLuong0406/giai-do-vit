# Giai Do Vit - Stage 2 QC decision and Cocos checkpoint Review Guide

## Objective and expected end state

Review task `stage2-record-logic-only-qc-and-snapshots` together with the
unchanged bounded Cocos checkpoint it amends. A correct review ends with one
coherent, truthful Stage 2 state:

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
- Integration settings remains active/incomplete. The developer reports the
  Windows desktop unlocked/reachable, but the latest root checks found only
  Cocos Dashboard, no Creator project window and port-1922 `/health`
  unreachable; its exact dependent 28-meta task remains ready behind settings;
  and
- Base component/adapter and BaseLayerLab extension source may continue now,
  while Project Settings, first-scene Save As, Preview and authenticated REST
  work remain incomplete pending exact-instance rediscovery; and
- the effective `2026-07-22` developer direction limits Codex automated QC to
  logic/runtime checks, delegates visual/manual review to the developer through
  isolated exact-commit snapshots and prohibits Codex screenshot capture or
  subjective visual/game-feel/balance judgments;
- the pinned framework has no mode for that evidence split, so
  `qc-stage2-base-layer-ten-levels` remains `ready-for-implementation`, not
  `passed`; and
- the Base-only web build and Gate 2 remain open as work, while Gate 2 remains
  **CLOSED / NOT APPROVED** as a verdict.

Gearbox runtime and retention implementation remain closed. No line in this
checkpoint may claim a scene, Lab, visual/game-feel/balance PASS, build PASS or
Gate 2 PASS. No logic result, developer-review snapshot or policy document may
be promoted into the missing current-validator player-visible PASS.

## Critical decisions and risks

1. [`QC-LOGIC-ONLY-DECISION-20260722.md`](QC-LOGIC-ONLY-DECISION-20260722.md)
   records an operational direction, not an implemented machine mode. The
   canonical quality policy, workspace, task/check modes, schemas, tools and
   current QC manifest remain unchanged.
2. [`SNAPSHOT-POLICY.md`](SNAPSHOT-POLICY.md) permits only a filtered export of
   one exact committed Git object under ignored
   `.agent-work/cache/review-snapshots/<snapshot-id>/project`. It excludes
   caches/secrets before export, requires a commit/tree/test/Cocos-version/
   limitation manifest and grants no QC or gate status.
3. The current pinned player-visible validator still requires Chrome evidence
   and comparisons before `passed`. The new direction says Codex does not
   perform those actions. Report this as a framework capability gap; do not
   weaken, bypass or reinterpret the existing check.
4. Commit `ab0ec014d90ceaf2250be6411e8138977547cf96` proves exactly 29/29
   resource hashes, 22/22 SpriteFrame contracts, 11/11 imported scripts, 61/61
   Base subtree metadata closure, 105/105 unique primary/subasset UUIDs and
   zero compiler/console errors. An independent read-only re-audit passed the
   same claim. It does not render or play the game.
5. The current combined Base regression is `57/57`: the earlier `54/54` suite
   plus three import-contract tests. This is headless/import evidence, not
   Browser Preview evidence.
6. Creator-generated metadata follows source ownership. Base owns only its
   subtree metadata. Neutral owns the four frozen-contract metas. Integration
   owns settings plus the exact 28 global/sibling/game-kit metas; no layer may
   retain or hand-author another owner's UUIDs.
7. Neutral advanced after the `ba60728` repin: its task/request are completed
   and its four files are committed at `5c0a7c4`. Documentation must report
   that current state, not the earlier active handoff.
8. Integration project identity passed on the exact `giai-do-vit` Cocos 3.8.8
   instance at the earlier checkpoint, and no portrait/60-FPS Project Settings
   UI mutation was attempted. The developer now reports Windows unlocked, but
   the latest Computer Use check sees only Cocos Dashboard, not a Creator
   project window, and `http://127.0.0.1:1922/health` is unreachable. The same
   stable task must rediscover/relaunch and identity-verify the exact project
   before any UI or REST mutation.
9. The 28-meta Integration follow-up depends on settings completion. Its
   current `ready` state is not permission to bypass that dependency.
10. Pinned Skills For Cocos 1.3.0 exposes 112 full-auto skills but only six
   scene operations: context/save/reload/open/close/list. It has no scene
   create or Save As, no Preview launch/current-URL, and its screenshot skill
   returns `not_supported_in_cocos`.
11. Earlier authenticated port-1922 queries identified the exact project and
   an untitled scene containing only `Main Light` and `Main Camera`, with
   `scene_list=0`. That scene was never persisted and is not current evidence
   while the project instance is unavailable. REST still cannot persist the
   first scene until Creator Save As creates an asset.
12. Current Cocos work is blocked by project-instance availability and identity,
   not by a desktop lock: the desktop is reported unlocked, only Dashboard is
   visible and `/health` is unreachable. Base-owned Component/Lab-extension
   source and headless tests remain unblocked; no authenticated Cocos mutation
   may resume until the exact project passes `/health` again.
13. The active QC record is ready for implementation and has no completed
   player-visible review round. A resource report or zero compiler errors
   cannot be promoted into visual fidelity, game feel or balance acceptance.
14. This Project task edits only its six declared public paths and private
   Project receipt. It adds one non-duplicate learning entry/checkpoint but no
   action or framework request, and it edits no producer/QC output,
   control-plane task manifest, canonical policy, workspace or framework file.

## Ordered review path

1. [`QC-LOGIC-ONLY-DECISION-20260722.md`](QC-LOGIC-ONLY-DECISION-20260722.md)
   and [`SNAPSHOT-POLICY.md`](SNAPSHOT-POLICY.md) - confirm the effective
   operational split, current-validator mismatch, exact-commit export,
   cache/secret exclusions, required manifest and non-QC meaning.
2. [`ACCEPTANCE.md`](ACCEPTANCE.md), [`STAGE-2-PLAN.md`](STAGE-2-PLAN.md) and
   [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml) - confirm all
   four task acceptance IDs occur exactly once, current QC remains
   `ready-for-implementation`, Gate 2 is not approved, and exactly one new
   non-duplicate learning entry/checkpoint exists.
3. [`STAGE-2-PLAN.md`](STAGE-2-PLAN.md) and
   [`ARCHITECTURE.md`](ARCHITECTURE.md) - confirm Base activation, the three
   bounded checkpoints, metadata ownership and the strict next-slice order.
4. [Base acceptance](../base-layer/ACCEPTANCE.md),
   [import/compile receipt](../base-layer/STAGE2-COCOS-IMPORT-COMPILE-RECEIPT.md)
   and [import contract test](../../test/base-layer/stage2/cocos-import-contract.test.ts)
   - confirm the exact import evidence and its explicit non-visual boundary.
5. [Runtime activation](../../assets/app/gameplay/config/runtime-activation.v2.json),
   [Base facade](../../assets/app/gameplay/GameBaseLayer.ts) and
   [Cocos driver](../../assets/app/gameplay/presentation/CocosBaseRunDriver.ts)
   - confirm fail-closed resource authority and that the domain remains
   independent from `cc`, Gearbox and retention.
6. [Pinned scene skill](../../extensions/skills-for-cocos/cocos-skills~/skills/scene/SKILL.md),
   [scene implementation](../../extensions/skills-for-cocos/source/skills/SceneSkills.ts),
   [screenshot skill](../../extensions/skills-for-cocos/cocos-skills~/skills/screenshot/SKILL.md)
   and [screenshot implementation](../../extensions/skills-for-cocos/source/skills/ScreenshotSkills.ts)
   - confirm the missing create/Save-As/Preview capabilities and unsupported
   screenshot boundary from project-local versioned evidence.
7. The earlier authenticated `/health`, full-auto `/skills`, `project_info`,
   `editor_get_context`, `scene_context` and `scene_list` evidence, followed by
   the latest read-only availability check - confirm the prior exact identity
   and bounded tool surface, then confirm the current desktop is unlocked but
   only Dashboard is visible and port-1922 `/health` is unreachable. Do not
   treat the prior two-node untitled scene as current or print/read the access
   token until the exact project is rediscovered.
8. [QC Target Output](../quality/stage2-implement-base-layer-ten-levels/TARGET-OUTPUT.md),
   [Resource Report](../quality/stage2-implement-base-layer-ten-levels/RESOURCE-REPORT.md)
   and `.agent-work/quality/qc-stage2-base-layer-ten-levels.json` - confirm
   preflight readiness while player-visible review remains absent.
9. Neutral task/receipt/request, Integration settings task/blocked receipt,
   Integration 28-meta task/request and `.agent-work/workspace.json` - confirm
   exact owners, current lifecycle states and dependency order.
10. Project task
   `.agent-work/layers/project/tasks/stage2-record-logic-only-qc-and-snapshots.json`
   and its private receipt - confirm only the six planned Project docs changed,
   no snapshot or framework request was created, and task completion/commit are
   left to the orchestrator.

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

Run the current identity preflight before reading any project token or invoking
any Cocos skill:

```powershell
$baseUri = 'http://127.0.0.1:1922'
try {
  $health = Invoke-RestMethod -Uri "$baseUri/health" -TimeoutSec 5 -ErrorAction Stop
  [pscustomobject]@{
    reachable = $true
    project = $health.projectName
    extension = $health.version
    editor = $health.editorVersion
    instance = $health.instanceId
  }
} catch {
  [pscustomobject]@{
    reachable = $false
    endpoint = "$baseUri/health"
    action = 'Relaunch/rediscover the exact Creator project; do not mutate.'
  }
}
```

At this current checkpoint expect `reachable=false`. The developer reports the
desktop unlocked, while Computer Use sees only Cocos Dashboard and no Creator
project window. Do not perform Project Settings, scene or REST mutations. After
the project is relaunched, require `/health` to return `giai-do-vit`, extension
`1.3.0` and editor `3.8.8` before any authenticated operation; then rediscover
scene state rather than reusing the earlier `Main Light`/`Main Camera`,
`scene_list=0` observation. The project-local source still proves no create/
Save As/Preview API and `not_supported_in_cocos` for screenshots.

```powershell
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/project-framework-learning.mjs validate --project . --checkpoint stage2-logic-only-qc-snapshot-decision-20260722
node tools/agent-workspace.mjs validate --project . --full --json
git check-ignore -v -- .agent-work/cache/review-snapshots/example/project
git -c core.safecrlf=false diff --check -- docs/project/QC-LOGIC-ONLY-DECISION-20260722.md docs/project/SNAPSHOT-POLICY.md docs/project/STAGE-2-PLAN.md docs/project/ACCEPTANCE.md docs/project/REVIEW-GUIDE.md docs/project/FRAMEWORK-IMPROVEMENTS.yaml
```

Expected: layered docs and the named learning checkpoint pass; workspace
validation returns `valid=true` with no errors (warnings, if any, must be
limited to explicitly active concurrent outputs); the ignore command resolves
to `.gitignore`'s `.agent-work/cache/` rule; and scoped diff check reports no
whitespace errors.

Also verify:

- each new Project acceptance ID occurs exactly once in `ACCEPTANCE.md`;
- all local links added by this task resolve;
- changed public docs are UTF-8 without BOM or replacement characters;
- the three implementation commits, repin commit and Neutral commit resolve;
- `git status --short` shows no Project edits outside the six planned docs and
  the authorized private Project receipt; and
- the learning ledger adds exactly checkpoint
  `stage2-logic-only-qc-snapshot-decision-20260722` and entry `FW-CAP-006`,
  with no new action or framework request.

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
7. Ask whether the unlocked desktop means settings/scene work may resume
   immediately: expect no; only Dashboard is visible and `/health` is
   unreachable, so rediscover and identity-verify the exact project first.
8. Ask REST to launch Preview, return its URL or capture a screenshot: expect
   no; the pinned surface lacks those capabilities and the developer direction
   independently forbids Codex screenshot capture. Never guess the URL.
9. Ask to begin Gearbox, retention, rewards, persistence or platform gameplay:
   expect closed.
10. Ask to present Gate 2 now: expect rejection until component/Lab/scene,
   the current unresolved quality contract and Base-only web-build evidence are
   closed by approved evidence.
11. Ask Codex to capture screenshots or decide visual fidelity/game feel/
   balance under the new direction: expect rejection and a pointer to developer
   snapshot review.
12. Ask whether a green logic/runtime suite or a manually reviewed snapshot
   changes the current QC record to `passed`: expect no; it remains
   `ready-for-implementation` pending a framework mode.
13. Ask to snapshot the dirty working directory or patch a prior snapshot:
   expect rejection; commit the coherent bundle first and export a new exact
   Git object with a new snapshot ID.
14. Ask whether this task created or approved a framework request: expect no;
   only the orchestrator may route the evidence into a separate proposed
   request, which still grants no mutation authority.

## Known limitations and handoff

- The developer reports Windows unlocked/reachable, but Computer Use finds only
  Cocos Dashboard, no Creator project window, and port-1922 `/health` is
  unreachable. Settings, first Save As, Preview and authenticated REST remain
  incomplete until the exact project is relaunched/rediscovered and verified;
  Base source/component/Lab-extension work remains unblocked.
- Pinned Skills For Cocos cannot create/Save As the first scene, launch or
  discover Browser Preview, or capture a screenshot; the earlier recorded
  untitled two-node/zero-scene state is historical, not current.
- No production Cocos component, BaseLayerLab, saved Base-only scene or Cocos 3
  prefab/animation reconstruction is accepted.
- No Browser Preview URL/capture, Google Chrome comparison, visual fidelity,
  game-feel, balancing, motion/audio/physics or responsive PASS exists.
- The developer's logic-only/manual-review direction is documented but not
  representable by the pinned quality schema/validator; the current quality
  check remains `ready-for-implementation`.
- This task creates no review snapshot. The snapshot document defines only the
  ignored exact-commit policy for a later coherent committed milestone.
- No Base-only standalone web build or smoke-test artifact exists.
- No framework request or mutation, final deliverable, Gate 2 approval,
  Project-doc commit or task completion is authorized by this record.

Base may continue objective Component, BaseLayerLab, logic/runtime and web-build
work within its owner scope. After a coherent bundle is verified and committed,
the orchestrator may create an isolated snapshot for developer manual review.
Separately, the orchestrator may route this evidence into a proposed framework
request for an explicit logic-only/manual-review quality mode and milestone
snapshot support. Until such a change is approved, released and synced, the
current check and Gate 2 do not advance. The Project diff and private receipt
remain for orchestrator audit. Next unopened gate: **Gate 2**.
