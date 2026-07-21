# Giai Do Vit - Stage 2 Base Layer execution plan

## Authority and current state

Gate 1 is **APPROVED** against frozen commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b` by the exact decision recorded in
[`GATE-1-APPROVAL-20260721.md`](GATE-1-APPROVAL-20260721.md). Stage 2 is open
only for the independently runnable Base Layer, its bounded Cocos project
enablers and independent quality control. Gate 1 does not preapprove any
Stage 2 player-visible output.

| Boundary | Current state |
| --- | --- |
| QC Target Output and Resource preflight | **PASS / READY FOR IMPLEMENTATION** for `qc-stage2-base-layer-ten-levels` |
| Base producer task | **ACTIVE**: `stage2-implement-base-layer-ten-levels` |
| Headless Base domain | **VERIFIED** at `177e61bf35e40da07f535d9f82149e7b1c21f730` |
| Base resources and Cocos-facing adapters | **VERIFIED** at `91187f5b0bdebc6cdac6b13862a4943b41f88c12` |
| Base Cocos import/compile checkpoint | **BOUNDED PASS** at `ab0ec014d90ceaf2250be6411e8138977547cf96`; import/compile only |
| Base context repin | **CURRENT** at `ba6072816515b6fc3add2bd5c00e618e5a374eec` |
| Four Neutral contract metadata files | **COMPLETED** at `5c0a7c4f743d0c7fa5fbc03af9fd125e62491b35` |
| Portrait project-settings task | **ACTIVE / BLOCKED IN PROGRESS** until the Windows desktop is unlocked |
| Exact 28 global/sibling/game-kit metadata follow-up | **READY**, but may start only after the settings task completes |
| Base-owned production source/component and BaseLayerLab extension | **NEXT / UNBLOCKED NOW**; may continue without waiting for desktop unlock |
| First saved Base-only scene | **UI-BLOCKED**; pinned REST has no scene-create/Save As and the current untitled two-node scene has no asset |
| Browser Preview and Google Chrome player-visible QC | **UI-BLOCKED / NOT STARTED**; pinned REST has no Preview launch/current-URL and no screenshot capture |
| Base-only standalone web build | **NOT STARTED** |
| Gate 2 | **CLOSED** |
| Gearbox runtime and retention implementation | **CLOSED** |
| Integration gameplay/platform behavior | **CLOSED**; only the two narrow Cocos setup tasks above are open |
| Full-game `deliverables/web-standalone.zip` acceptance | **CLOSED UNTIL GATE 5** |

## Objective and Gate 2 end state

Deliver all ten configured puzzle levels as one independently runnable Cocos
Creator 3.8.8 Base Layer. It consumes only immutable
`{ levelIndex, randomSeed }`, uses the frozen complete-board catalog, executes
the tap/coverage/box/tray/plate loop, and returns only factual pass/failure
output or typed cancellation/errors. A project-owned dockable BaseLayerLab must
exercise the same typed production API.

Gate 2 may be presented only after all ordered flow slices pass direct tests,
legal solver/replay evidence covers every configured level and declared seed,
the full Base flow runs without Gearbox or retention, a Base-only Browser
Preview/web build covering all ten levels passes smoke tests, and every visible
slice has independent Cocos Browser Preview/Google Chrome QC `PASS`. That build
is Stage 2 evidence only; it is not the final full-game
`deliverables/web-standalone.zip`.

## Closed enabling checkpoints

The producer activation controls are now satisfied: Base owns exactly
`assets/app/gameplay`, `docs/base-layer`, `test/base-layer` and
`extensions/base-layer-lab`; the stable QC owner published a passing Target
Output Pack and Resource Report; workspace validation preserved one active Base
writer; and the Base task was hydrated from the approved Gate 1 and current
resource evidence.

Three committed implementation checkpoints are intentionally narrower than
Gate 2:

1. `177e61bf35e40da07f535d9f82149e7b1c21f730` verifies the headless domain,
   transaction, geometry, solver and replay behavior.
2. `91187f5b0bdebc6cdac6b13862a4943b41f88c12` verifies the exact resource
   package, fail-closed activation and Cocos-facing adapter seams.
3. `ab0ec014d90ceaf2250be6411e8138977547cf96` closes only the Cocos
   import/compile corrective. Its recorded evidence is:

   - 29/29 project-owned resource bytes match the QC SHA-256 authority;
   - 22/22 PNGs expose exact SpriteFrame and Texture2D import contracts;
   - 11/11 Base scripts are imported;
   - 61/61 files/directories in the Base subtree have metadata closure;
   - 105/105 primary/subasset UUIDs are present and unique;
   - the verified Cocos instance reports zero compiler/console errors; and
   - an independent read-only re-audit returns `PASS` for the same bounded
     claim.

The owning evidence is
[`STAGE2-COCOS-IMPORT-COMPILE-RECEIPT.md`](../base-layer/STAGE2-COCOS-IMPORT-COMPILE-RECEIPT.md).
It explicitly establishes no production component, BaseLayerLab, scene,
Browser Preview, rendered pixels, game-feel comparison, web build or Gate 2
approval.

## Metadata ownership and routing

Creator-generated metadata remains owned by the layer that owns the associated
source path; no worker hand-authors or broadens metadata scope.

- Neutral completed exactly four contract metadata files at
  `5c0a7c4f743d0c7fa5fbc03af9fd125e62491b35`:
  `base-run.ts.meta`, `first-clear-handoff.ts.meta`,
  `level-catalog.ts.meta` and `level-progression.ts.meta`. The Neutral receipt
  records 4/4 valid, unique UUIDs, matching Cocos `cc.Script` assets and zero
  observed editor errors.
- Integration task `stage2-configure-cocos-project-settings` remains active.
  Exact project identity passed, but portrait/60-FPS Project Settings mutation
  was not attempted because Windows is locked. Resume the same stable
  Integration task only after the developer unlocks the interactive desktop.
- Integration follow-up `stage2-register-global-cocos-import-metadata` is
  `ready`, not active. It owns exactly the 28 paths enumerated by its task
  manifest: the three bootstrap/platform script metas; five `assets/app`
  directory metas; five game-kit directory metas; three game-kit contract
  script metas; eight game-kit core script metas; `index.ts.meta`; and three
  game-kit service script metas. It depends on completion of the settings task
  and cannot infer visual or Gate 2 approval.

The Integration follow-up is a deterministic-import audit only. It may not edit
copied game-kit TypeScript, Base output, Neutral contracts, Gearbox, retention
or framework sources.

## Pinned Cocos tooling boundary

A read-only audit of the project-pinned Skills For Cocos 1.3.0 package and the
exact `giai-do-vit` Cocos Creator 3.8.8 instance on port 1922 establishes:

- the full-auto manifest exposes 112 skills, with scene skills exactly
  `scene_context`, `scene_save`, `scene_reload`, `scene_open`, `scene_close`
  and `scene_list`;
- there is no `scene_create`, no scene Save As/path parameter, no Browser
  Preview launch capability and no current-Preview-URL capability;
- `screenshot_scene` is a compatibility stub that returns
  `not_supported_in_cocos`; Google Chrome, not the extension, must capture QC
  evidence;
- `scene_context` currently reports only `Main Light` and `Main Camera`, while
  `scene_list` reports zero scene assets; the open scene is therefore an
  untitled, unpersisted two-node editor scene; and
- `scene_save` can save only an already-backed current scene. It cannot create
  the first `.scene` asset.

The desktop lock blocks Project Settings, Creator Save As for the first real
scene, and Creator's Preview launch. It does **not** block Base-owned TypeScript
component/adapter work, BaseLayerLab extension source, headless tests or safe
supported REST operations such as asset refresh/import and read-only scene
inspection. Unsaved-scene node mutations are not durable evidence and must not
be reported as implementation progress.

## Owner and write boundary

The stable `base-layer-agent` may write only:

- `assets/app/gameplay` for Base domain, production Cocos components/adapters,
  runtime resources and versioned fixtures;
- `docs/base-layer` for Base-owned behavior and evidence;
- `test/base-layer` for direct contract, domain, replay and adapter checks; and
- `extensions/base-layer-lab` for the project-owned dockable Lab.

Base may not edit Project, Neutral, Gearbox, retention, Integration or QC
output. Cross-layer needs are routed through typed requests. QC owns
`docs/quality` and cannot edit producer output. Global Cocos settings and the
28 metadata paths above remain Integration-owned.

## Ordered production flow slices

The headless/resource/import work is an enabling checkpoint, not a playable
slice. Keep the complete prefix independently runnable after every step.

| Slice ID | Status | Entry -> action -> observable result | QC requirement |
| --- | --- | --- | --- |
| `S2-BL-00` | **PARTIAL / ENABLING PASS** | Approved catalog/resources -> deterministic domain, solver/replay, exact resource activation, adapter seams and verified Cocos imports -> immutable board or typed pre-interaction error with seed/checksum/performance facts | No visual PASS claim; production component/Lab/scene still required |
| `S2-BL-01` | **NEXT; SOURCE UNBLOCKED / SCENE UI-BLOCKED** | Production Cocos component + BaseLayerLab + saved Base-only scene -> complete portrait board, three active boxes, five-slot tray, progress and correct source presentation | Independent target-versus-actual visual/game-feel PASS |
| `S2-BL-02` | **PENDING** | Interactive board -> covered tap and exposed tap -> unchanged rejection or one exclusive reservation/motion/commit to box or tray | Independent coverage, input, motion, cue and transaction PASS |
| `S2-BL-03` | **PENDING** | Third match and compatible tray content -> full-box cue/progress, serialized replacement and compatible drain -> settled conserved state | Independent box/tray/progress/game-feel PASS |
| `S2-BL-04` | **PENDING** | Final clear, settled full tray, dismissed exit and confirmed exit -> factual pass/failure, same-run resume or typed cancellation with idempotent cleanup | Independent terminal/cancel PASS; result screens remain out of scope |
| `S2-BL-05` | **PENDING** | All ten levels x three declared seeds -> full replay, measured evidence and Base-only web-build smoke -> deterministic checksums, no illegal state and a Gate 2 candidate | Full Base journey and build PASS; no Gearbox/retention or final-deliverable claim |

For each player-visible slice, the producer uses the approved resources and the
same production API in the Lab. QC then captures actual Cocos Browser Preview
in Google Chrome at the recorded viewport/scenario, compares visual fidelity,
game feel and balance, and routes every `FIX_REQUIRED` item back to the same
Base owner. Only persisted QC `PASS` closes a visible slice.

## Immediate next sequence

Two owner-scoped lanes may progress without falsely serializing all Base work
behind the desktop lock.

Base can continue now:

1. implement the Base-owned production Component classes, presentation ports
   and BaseLayerLab extension source;
2. keep their headless seams/tests green, refresh/import scripts through the
   authenticated extension where useful, and prepare explicit scene bindings;
3. use the untitled scene only for disposable inspection/prototyping, never as
   persisted evidence.

The UI-gated lane resumes after the desktop is unlocked:

1. Integration finishes portrait/60-FPS Project Settings; its exact 28-meta
   audit may then activate under its existing dependency;
2. Base uses Cocos Creator **Save As** to create the first Base-owned `.scene`
   asset, because the pinned REST surface cannot do so;
3. after `scene_list` resolves that asset, supported REST node/component
   operations and `scene_save` may construct and persist the production scene;
4. launch Browser Preview through the Creator GUI, discover the actual current
   URL from Google Chrome rather than guessing it, and capture QC evidence in
   Chrome because `screenshot_scene` is unsupported;
5. resolve all QC findings, create and smoke-test the Base-only web build, then
   assemble a Gate 2 candidate only after every Base/QC/build condition passes.

These lanes preserve separate Base and Integration ownership. Neither opens
Gearbox, retention or platform gameplay.

## Frozen facts and negative constraints

- Ten explicit configured entries are `Customs1..Customs8`, then exact repeats
  `Customs3`, `Customs4`; configured totals are 132 plates, 498 holes and 166
  triples. No modulo, clamp, source formula, screenshot/OCR, scene scrape,
  previous output or generated default may construct a level.
- Runtime color visuals are exactly `0 pink`, `1 yellow`, `2 orange`,
  `3 green`, `4 brown`.
- `Customs8` root `x = -26`.
- Visible inclusive window is `top..top-3` (four layers); dynamic inclusive
  window is `top..top-1` (two layers).
- Solver/replay checks cover 30/30 level/seed combinations, but headless
  evidence cannot substitute for player-visible runtime QC.
- The 1,800-second sum is a provisional hypothesis, never a countdown or
  terminal rule. Later 27-33 minute acceptance needs at least five qualified
  players x all three declared seeds, retaining failures, retries and
  cancellations.
- Base owns no selector, progression, rewards, `X2`, result panel, navigation,
  persistence, economy, ads, analytics or platform side effect.

## Verification and evidence contract

The current Base regression command covers Stage 1 plus all Stage 2 tests,
including the three import-contract checks, and must report `57/57`:

```powershell
node tools/run-typescript.mjs --test test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME = 'tsx'
node tools/run-typescript.mjs --test test/base-layer/stage2/cocos-import-contract.test.ts
Remove-Item Env:\COCOS_TYPESCRIPT_RUNTIME
```

Before Gate 2, evidence must additionally include:

- a persisted `.scene` asset created once through Creator Save As before any
  REST `scene_save` claim; `scene_list=0` cannot be accepted as persistence;
- production API parity between the game scene and dockable BaseLayerLab;
- actual Cocos Browser Preview identity/URL evidence for the intended project,
  obtained through the Creator-GUI/Chrome-current-tab fallback while the pinned
  extension lacks Preview control; the URL must never be guessed;
- Google Chrome screenshots/traces and independent QC comparisons for every
  declared visible scenario;
- a Base-only ten-level web build smoke-tested for boot, level loading, input
  and terminal flow, without publishing it as the final deliverable;
- layered-doc, workspace, UTF-8/link and scoped diff validation; and
- one coherent Gate 2 candidate receipt while the producer remains under
  orchestrator review.

Current limitations are intentional: Base source/Lab work is unblocked, but no
saved production scene or runnable Lab exists; desktop unlock is still required
for first-scene Save As and Preview; no Browser Preview/Chrome capture,
visual/game-feel/balance PASS, Base-only web build or Gate 2 candidate exists.
Gearbox, retention and Gate 2 remain closed.
