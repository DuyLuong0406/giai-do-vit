# Giai Do Vit - Gate 2 approved, Stage 3 Gearbox architecture

## Status

This source-aligned architecture is now approved through Gate 2. The exact
developer decision `Phê duyệt Gate 2` is persisted in
[`GATE-2-APPROVAL-20260722.md`](GATE-2-APPROVAL-20260722.md) against exact
Stage 2 commit `f52f7d334eb58d0e05aacacd499490c7876162a4` and its isolated review
snapshot. Base gameplay is developer-approved under the project-owned
logic/runtime-only automated-QC rule. Screenshot and subjective visual,
game-feel and balancing review were intentionally not performed; the pinned
machine check remains `ready-for-implementation` and the Base task remains
active because its player-visible validator cannot represent that evidence
split without a false visual `PASS`.

Base, Neutral, the Project selector authority, session progression and Gearbox
headless contracts remain current. The Project product authority remains
[`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md):
it freezes selector ownership and session progression meaning. Completed
headless contracts retain their original meaning. The exact direction in
[`STAGE-3-OPENING-20260722.md`](STAGE-3-OPENING-20260722.md) now opens only
Stage 3 Gearbox. Production retention, Stage 4 and later Integration gameplay/
platform behavior remain closed.

The current Stage 2 implementation chain is bounded and cumulative:

- `177e61bf35e40da07f535d9f82149e7b1c21f730` verifies the headless Base
  domain;
- `91187f5b0bdebc6cdac6b13862a4943b41f88c12` verifies exact resources and
  Cocos-facing adapter seams;
- `ab0ec014d90ceaf2250be6411e8138977547cf96` verifies only Base Cocos
  import/compile closure;
- `ba6072816515b6fc3add2bd5c00e618e5a374eec` repins the Base context to that
  checkpoint; and
- `5c0a7c4f743d0c7fa5fbc03af9fd125e62491b35` completes the four routed
  Neutral contract metadata files;
- `432e389` adds the production Base component, saved BaseLayerLab scene,
  exact runtime bundle, Integration setup/metadata closure and final Web Mobile
  logic smoke; and
- `f52f7d334eb58d0e05aacacd499490c7876162a4` repins the exact committed
  candidate used by the isolated review snapshot and developer approval.

The first five entries remain bounded prerequisite history. The last two form
the approved Stage 2 runtime candidate. None of them creates a screenshot-based
visual QC `PASS`; Gate 2 authority comes only from the separate exact developer
decision.

Historical Stage 1 code, tests, contracts and receipts that consumed withdrawn
or superseded authority remain audit evidence only. Current corrective receipts
replace their owned scopes without rewriting history. The superseded
[`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md)
remains byte-identical history, not current authority.

## Candidate composition

```text
approved Gate 0 catalog design baseline
  -> completed Base catalog/run contract
  -> completed Neutral shared run/catalog contract
  -> completed selector Reference evidence
  -> completed Project selector/session-progression decision
  -> completed Neutral state-query/pass-command contract
  -> completed independent session progression contract model
  -> completed Neutral revalidation against Base shuffle parity
  -> completed Project selector-authority control-plane revalidation
  -> completed Gearbox revalidation against corrected dependencies
  -> final Project candidate freeze
  -> independent cycle-2 QC PASS 6/6
  -> Stage 1 commit ba4a01108ec6bde3dc27d75dcf6785948abc1e8b
  -> explicit developer Gate 1 approval
  -> completed Stage 2 Base ownership repair and QC resource preflight
  -> verified headless Base domain commit 177e61b
  -> verified Base resource/adapter commit 91187f5
  -> bounded Cocos import/compile commit ab0ec01
  -> current context repin ba60728 and four Neutral metas commit 5c0a7c4
  -> production Base component + saved BaseLayerLab scene + exact runtime bundle
  -> Integration portrait settings and exact global metadata closure
  -> final Web Mobile objective logic smoke at commit 432e389
  -> exact committed snapshot candidate f52f7d334eb5
  -> explicit developer Gate 2 approval under logic-only automated QC
  -> explicit Stage 3 opening for the two-phase Gearbox
  -> headless Gearbox core/Lab before approved-inventory Cocos UI
```

The current contract evidence is headless only; no runtime implementation
follows by inference. Its shared catalog identity is:

- `configVersion = 2.0.0-gate0-candidate-source-aligned`;
- canonical digest
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`;
- `status = candidate-awaiting-gate0-approval`;
- `runtimeApproved = false`.

The Stage 2 Base Lab composition root resolves Base dependencies once and runs
the same immutable production Base API without constructing Gearbox or a
retention feature. The later full-game composition root may inject the frozen
progression capability into Gearbox only after their independent gates open.
No feature may use the registry as a global service locator.

## Catalog and run boundary

The candidate catalog owns ten explicit complete-board records for indices
`0..9`: `Customs1..Customs8`, then explicit repeats `Customs3` and `Customs4`.
Configured totals are 132 plates, 498 holes and 166 triples. The eight unique
source layouts total 104 plates, 393 holes and 131 triples.

The current immutable run input is exactly `{ levelIndex, randomSeed }`.
Catalog lookup resolves the exact entry; Base cannot select a level from mutable
progression state, screenshots, scene contents or a prior run.

Catalog resolution is fail-closed before player interaction:

- exact index lookup only;
- no modulo or source runtime repeat formula;
- no generated/default entry;
- no screenshot, OCR or captured-scene construction;
- no previous `RunOutput` or documentation/runtime file fallback;
- integrity, schema and referenced-layout mismatch return a typed failure in
  the current typed contract rather than a partial board.

The frozen Stage 1 catalog keeps its Gate 0 runtime media fields null and is not
retroactively rewritten. Stage 2 now owns a separate QC-bound activation v2
that binds 15 Base resource IDs to 29 exact project-owned files and fails
closed on byte, catalog or evidence drift. Its verified import metadata does
not change the catalog contract or imply visual acceptance.

## Base Layer ownership

Base is independently runnable and owns only one run's puzzle state:

- complete source-board geometry and serialized ordering;
- deterministic whole-board triple construction and Fisher-Yates shuffle from
  the injected seed;
- reverse hole traversal and derived target-color queue;
- tap-only input and higher-layer contact rejection;
- exclusive destination reservations;
- three active three-slot target boxes;
- one five-slot temporary tray;
- box completion, replacement and compatible tray drain;
- source progress facts, plate lifecycle and gameplay motion;
- factual pass/fail/cancel facts and run diagnostics;
- five Base cues: background, booster-collect, fly-back, treasure-click and
  ban.

Base does not own selector state, level unlocks, rewards, `X2`, result panels,
win/lose result cues, save data, navigation, ads or analytics. The provisional
duration values are measurement hypotheses and cannot create a runtime timer or
terminal condition.

## Gearbox boundary

Gearbox contains exactly two phases: Preparation and Post. The current
corrected headless contract consumes the current Neutral and session-progression
boundaries. The prior minimal zero-downstream-effect contract is superseded
history and supplies no current authority.

### Preparation

Preparation owns the selector presentation and coordination:

- browse only configured catalog entries;
- present the selected-level label and illustrated preview;
- query the progression capability and present exactly `locked`, `playable` or
  `completed-replayable`;
- disable Challenge for `locked` and enable it for the other two states;
- present `X2` visually without reward semantics; and
- perform a final state query on Challenge before creating the exact immutable
  Base input and calling Base.

Only a successful final query for the same configured index in `playable` or
`completed-replayable` permits Base. Locked, absent, malformed and failed
results cause zero Base calls.

### Post

Post independently validates the canonical Base completion. Post alone may
invoke the typed progression command, and only for factual `passed` output for
the exact started configured level. Failure, cancellation, Base error, malformed
output and mismatched/forged completion never invoke the command and never
advance progression. Post does not mutate feature state directly.

Critical operations use command results. `EventHub` is for post-commit,
non-critical notifications only and is never awaited to make a command correct.

## Neutral contracts and session progression

Neutral contracts are owned outside Base, Gearbox and concrete features. The
current corrected Neutral contract exposes typed tokens/interfaces for:

- a side-effect-free query that classifies one exact configured index as
  `locked | playable | completed-replayable`; and
- a command used only by Post to submit a canonical passed configured level and
  return the session transition result.

The Neutral layer owns no private campaign state and no persistence. It must
retain catalog-backed exact availability, reject absent indices without modulo,
clamp, projection or fallback, and encode final `catalog-completed` without an
index `10`.

The independent retention contract model owns the private session
classification for all configured indices. Its frozen transition semantics are:

- current playable pass at `0..8` completes that level and makes exactly the
  next configured index playable;
- current playable pass at `9` completes the catalog and makes every configured
  level replayable;
- completed replay does not advance; and
- rejected, locked, failed, cancelled or invalid paths do not advance.

The feature contract runs and is tested without a concrete Base. Gearbox calls
it only through injected typed capabilities. No production default initial state,
durability, slot/schema/order, migration/legacy `C_Screw` rule, command ledger
or durable idempotency is approved. Stability beyond a replay-safe private
session state remains deferred.

Economy, energy, shop, badge, map, reward wallet, result routing, ads,
analytics and other meta features are not part of this candidate. `X2` is a
visible selector fact only; no grant behavior follows. Withdrawn supplement
claims and portrait pixels do not create future obligations, state or
contracts.

## Stage 2 Base implementation boundary

Stage 2 keeps the Base Layer independently runnable and delivers one ordered
flow slice at a time. Authoritative gameplay state stays in the typed Base
domain; Cocos components remain input/view/scheduling/audio/physics adapters.
A complete immutable `RunInput`, factual `RunOutput`, seed, replay checksum and
performance facts must be observable through the same production API from the
game scene and the isolated BaseLayerLab.

The stable Base owner now owns exactly `assets/app/gameplay`,
`docs/base-layer`, `test/base-layer` and `extensions/base-layer-lab`. The QC
Target Output Pack, Resource Report and machine state for
`qc-stage2-base-layer-ten-levels` passed preflight, so
`stage2-implement-base-layer-ten-levels` is active. These conditions authorize
Base production work; they do not self-approve player-visible output.

The approved Base implementation has four cumulative checkpoints:

1. The headless domain, geometry, transactions, solver, replay and immutable
   Base facade are committed at `177e61bf35e40da07f535d9f82149e7b1c21f730`.
2. Exact QC-authorized resources, fail-closed activation and Cocos-facing
   adapter seams are committed at
   `91187f5b0bdebc6cdac6b13862a4943b41f88c12`.
3. Base-owned Cocos imports are committed at
   `ab0ec014d90ceaf2250be6411e8138977547cf96`: 29/29 resource hashes,
   22/22 exact SpriteFrames, 11/11 scripts, 61/61 subtree metadata closure,
   105/105 unique primary/subasset UUIDs and zero compiler/console errors.
   An independent read-only re-audit passed that same bounded claim.
4. Commit `432e389` adds the production component, concrete scene ports,
   ten-level BaseLayerLab, saved Base scene, exact `base-runtime` bundle and
   Web Mobile logic smoke. Commit `f52f7d334eb58d0e05aacacd499490c7876162a4`
   repins the exact candidate reviewed and approved at Gate 2.

The approved runtime evidence is objective: Base `62/62`, solver/replay
`30/30`, focused layout/config/activation/import `16/16`, browser production
harness `10/10`, zero Base Lab markers and zero console errors. It proves an
independently runnable Base without Gearbox or retention. Screenshot and
subjective visual/game-feel/balancing review were intentionally not performed.
The machine quality record remains `ready-for-implementation`; the Base task
stays active because the pinned validator cannot mechanically complete this
approved logic-only mode without a fabricated visual `PASS`.

## Cocos project and metadata routing

Cocos-generated artifacts follow source ownership; import success does not
permit a layer to retain metadata outside its declared scope.

- Base owns metadata below `assets/app/gameplay/**`. The import/compile receipt
  covers only that subtree and explicitly excludes `assets/app/gameplay.meta`.
- Neutral completed exactly the four frozen contract metas
  `base-run.ts.meta`, `first-clear-handoff.ts.meta`,
  `level-catalog.ts.meta` and `level-progression.ts.meta` at
  `5c0a7c4f743d0c7fa5fbc03af9fd125e62491b35`. Their owner receipt reports
  4/4 unique UUIDs, 4/4 matching `cc.Script` assets and zero editor errors.
- Integration task `stage2-configure-cocos-project-settings` is completed. Its
  receipt verifies the exact Cocos Creator 3.8.8 project identity, portrait
  `720 x 1280` settings and persisted BaseLayerLab Canvas/Camera scene state.
- Integration task `stage2-register-global-cocos-import-metadata` is completed.
  It owns and verifies exactly 28 generated metadata paths:
  three bootstrap/platform script metas; five `assets/app` directory metas;
  five game-kit directory metas; three game-kit contract script metas; eight
  game-kit core script metas; `index.ts.meta`; and three game-kit service
  script metas, with 28/28 AssetDB matches and globally unique identities.

The pinned Skills For Cocos 1.3.0 surface creates a separate capability
boundary. Its full-auto manifest has 112 skills but only six scene operations:
context, save, reload, open, close and list. It exposes no scene-create or Save
As operation, no Browser Preview launch/current-URL operation, and its
`screenshot_scene` endpoint is a `not_supported_in_cocos` stub. A read-only
query against the exact port-1922 project reports an untitled current scene
with only `Main Light` and `Main Camera`, empty selection and zero `.scene`
assets from `scene_list`.

The missing create/Preview APIs remain truthful historical capability evidence,
but Stage 2 obtained the saved scene and build through the approved narrow
manual-action plus authenticated verification route. No screenshot was
captured, and that missing machine-QC evidence is not retroactively invented.

Neither Integration task may change Base, Neutral, Gearbox or retention
behavior. The 28-meta follow-up may not edit the copied game-kit TypeScript or
infer visual/Gate 2 approval. Cocos Creator remains the metadata authority; no
layer hand-authors UUIDs or scene serialization.

## Presentation and platform boundary

The source-aligned candidate view is portrait `720 x 1280`, Vietnamese, 60 FPS
and tap-only. That fact guides later design; it is not current responsive,
performance or Cocos acceptance.

Current QC sources remain external comparison evidence:

- `REF-RT-001..011` bounded visual/game-feel targets;
- `REF-RT-012` console-only evidence;
- `USER-PORTRAIT-001..011` bounded visible composition with partial Levels 3-5
  coverage and no Level 5 gameplay frame; and
- `USER-SELECTOR-STATE-001..003` bounded locked/playable/completed selector
  states for Levels 7, 6 and 1.

They never enter production config or ship as flattened UI. The selector stills
do not prove browsing wrap/clamp, hitboxes, timing, animation, audio, responsive
rules, rewards or persistence. Platform, storage, audio and other vendors must
later sit behind stable game-kit service contracts; vendor calls cannot leak
into Base or feature domains.

Production resource preflight for the Base task has passed. The project now
contains 29 byte-exact Base resources and verified Cocos import contracts for
the 22 PNG SpriteFrames, while the five audio files and two serialized source
artifacts remain exact evidence-bound resources. The later runtime checkpoint
additionally establishes the saved Base scene, production component/Lab, exact
bundle and objective Web Mobile smoke. No Browser Preview screenshot
comparison, font/render comparison, subjective motion/audio/physics review,
responsive proof or machine player-visible `PASS` exists. Gate 2 is approved
by the explicit developer decision under the separate logic-only rule, not by
reclassifying those absent checks.

## Repository and control-plane isolation

- The game writes only inside its independent Git root and uses its pinned
  copied framework/game-kit snapshot.
- No symlink, import, runtime path or context pack points to an adjacent
  framework checkout.
- Project, Reference, Base, Neutral, Gearbox, each retention feature and QC keep
  stable, non-overlapping owners.
- Cross-layer changes use requests and target-owner receipts.
- QC owns `docs/quality`; producers cannot self-approve visible output.
- Completed history is preserved. A failed baseline is invalidated/corrected,
  never silently rewritten.
- A reusable framework gap is only recorded in the project ledger. Framework
  mutation still requires a separate proposed request, explicit developer
  approval and an isolated framework branch/MR workflow.

## Stage boundary and next architecture action

Base, revalidated Neutral, the revalidated Project selector authority, session
progression and revalidated Gearbox form the complete current Stage 1 owner
chain. Both supported TypeScript paths pass Base `11/11`, Neutral `18/18`,
session `8/8` and Gearbox `10/10`. QC cycle 1 independently passed semantics
but returned control-plane `FIX_REQUIRED`; all three findings now have later
current owner resolutions, while the historical cycle-1 disposition remains
unchanged.

The current six-task direct authority chain is completed and each manifest has
`needsRevalidation=false`: Base corrective, Neutral revalidation, prior Project
control-plane revalidation, Gearbox revalidation, session progression and QC
cycle 1. Cycle 1 remains historical `FIX_REQUIRED`; its three findings are
resolved by later owner receipts, not by rewriting that report. Older
completed tasks whose flags remain historical/superseded are outside this
current chain.

Independent cycle-2 QC passed the exact frozen Stage 1 candidate, the developer
approved Gate 1 and the baseline is committed at
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. Stage 2 then completed its
owner-routed domain, resource, import, scene/Lab, Integration metadata and Web
Mobile logic-runtime evidence. The exact candidate and snapshot are bound to
`f52f7d334eb58d0e05aacacd499490c7876162a4`, and the developer approved Gate 2
with `Phê duyệt Gate 2` on `2026-07-22`.

The runtime architecture is therefore accepted through Base, while the pinned
control plane remains unable to close the active Base task: its unchanged
player-visible check is `ready-for-implementation`, not `passed`. Existing
learning entry `FW-CAP-006` owns that gap. **Stage 3 Gearbox is now open** with
exactly Preparation and Post. Preparation performs the final same-index access
check and invokes the approved Base API once; Post preserves factual output and
commits progression only for a canonical pass. The headless core and pure
GearboxLab run first. Cocos UI waits for exhaustive inventory/report approval
and exact UI/Lab ownership. Production retention, Stage 4 and later Integration
gameplay/platform behavior remain closed.
