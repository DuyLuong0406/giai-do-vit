# Giai Do Vit - Gate 2 approved, Stage 3 Gearbox open scope

## Current stage state

| Boundary | Current state |
| --- | --- |
| Corrected Gate 0 | **APPROVED** at `ccef8ae43a765806a73e9452bdc178aad60ad9df` |
| Stage 1 | **FROZEN AND COMMITTED** at `ba4a01108ec6bde3dc27d75dcf6785948abc1e8b` |
| Base contract and shuffle-parity correction | **COMPLETED - CURRENT HEADLESS CONTRACT** |
| Neutral run/catalog and player-level access | **REVALIDATED - CURRENT HEADLESS CONTRACTS** |
| Selector/progression decision | **REVALIDATED BY CURRENT PROJECT TASK** |
| Session progression contract model | **COMPLETED - CURRENT HEADLESS OWNER EVIDENCE** |
| Corrected Gearbox selector/Post contract | **REVALIDATED - CURRENT HEADLESS OWNER EVIDENCE** |
| Prior finite resolver/minimal Gearbox work | **SUPERSEDED HISTORY** |
| Independent Gate 1 coherence evidence | **CYCLE 2 PASS 6/6; FIX_REQUIRED 0** |
| Final Gate 1 candidate | **APPROVED AS FROZEN AT THE STAGE 1 COMMIT** |
| Gate 1 | **APPROVED** by `Phê duyệt Gate 1, bắt đầu Stage 2` |
| Stage 2 Base gameplay | **DEVELOPER-APPROVED** at `f52f7d334eb58d0e05aacacd499490c7876162a4` |
| Gate 2 | **APPROVED** by exact sentence `Phê duyệt Gate 2` on `2026-07-22` |
| Automated evidence mode | **LOGIC/RUNTIME ONLY**; visual and screenshot QC intentionally not performed |
| Machine quality check | **UNCHANGED / READY FOR IMPLEMENTATION**; no fabricated player-visible `PASS` |
| Base producer task | **ACTIVE / MECHANICAL COMPLETION BLOCKED BY PINNED VALIDATOR** |
| Stage 3 | **OPEN - TWO-PHASE GEARBOX ONLY** by explicit developer direction on `2026-07-22` |
| Gearbox implementation | **HEADLESS CORE COMPLETE / COCOS UI GATED** under [`STAGE-3-PLAN.md`](STAGE-3-PLAN.md) |
| Selector art authority | **CONDITIONAL REUSE-ONLY DELEGATION RECORDED**; important missing assets `NONE`, actual inventory hash still pending |
| Stage 3 save port | **LAB/FAKE TRACE ONLY**; no production persistence policy or durability claim |
| Retention/integration implementation | **CLOSED** |
| Stage 4 and later gates | **CLOSED** |
| Further player-visible/later-layer production | **CLOSED** |

The current decision is bound in
[`GATE-2-APPROVAL-20260722.md`](GATE-2-APPROVAL-20260722.md). It approves the
exact Stage 2 Base candidate and isolated snapshot at commit
`f52f7d334eb58d0e05aacacd499490c7876162a4` under the previously approved
logic/runtime-only automated-QC rule. The Base logic/runtime evidence passed;
screenshots and subjective visual, game-feel and balancing review were
intentionally not performed. The pinned player-visible quality record remains
`ready-for-implementation`, so the Base task cannot be mechanically completed
without fabricating a visual `PASS`. Stage 3 is now open only by the exact
developer direction in
[`STAGE-3-OPENING-20260722.md`](STAGE-3-OPENING-20260722.md), not by inference.

The earlier Gate 1 decision and approved Stage 1 commit remain bound in
[`GATE-1-APPROVAL-20260721.md`](GATE-1-APPROVAL-20260721.md). Their immutable
candidate and cycle-2 evidence continue to describe the Stage 1 contract
baseline; the later Gate 2 record adds runtime approval without rewriting that
history.

The historical replacement Gate 0 approval at commit
`e5a2543e94b8f0280d21ae821a60a69c37292784` remains preserved in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md), but it is
superseded as current authority. Nothing here rewrites that decision, validates
parked WIP or revives supplement-derived Stage 1 work.

The earlier
[`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md)
is also superseded as current authority by the selector/progression decision.
It remains byte-identical historical evidence.

## Current Stage 1 authority

The current exact-hash owner chain is:

- Base refreeze receipt
  `.agent-work/layers/base-layer/receipts/stage1-refreeze-base-contract-after-reference-rebase-20260720.json`
  at SHA-256
  `6e8a549030095ea1750ab64bbdf43d0d9425913989b7f2fda918bb229fddb9c7`,
  followed by the inclusive source-shuffle corrective receipt
  `.agent-work/layers/base-layer/receipts/stage1-correct-base-shuffle-draw-source-parity-20260721.json`
  at SHA-256
  `c5eaf1d49f29a9976375ee6c344103f47a78353c494eb3ed869f52184cb1fa1f`;
- Neutral player-level access receipt
  `.agent-work/layers/neutral-contracts/receipts/stage1-refreeze-player-level-access-contract-20260721.json`
  at SHA-256
  `185c854b709d0bf911d9ed6df271e82e57a9278457dd115f6d94862c71b091e6`;
- Neutral run/catalog revalidation receipt
  `.agent-work/layers/neutral-contracts/receipts/stage1-revalidate-neutral-run-after-base-shuffle-parity-20260721.json`
  at SHA-256
  `23584106a1f1e01a536e6959cc73f1d237c0fb5d570a4a457697707a566f1837`;
- session progression receipt
  `.agent-work/layers/retention-level-progression/receipts/stage1-refreeze-session-level-progression-from-selector-evidence-20260721.json`
  at SHA-256
  `ea21d5413f961faf173d76af536dcbca2eb029223aeb9095b3b9a14e0b8cbc3d`;
- prior Project control-plane revalidation receipt
  `.agent-work/layers/project/receipts/stage1-prepare-gate1-candidate-20260721.json`
  at SHA-256
  `c2f61a0dfb890d2e61384845fc0f4fe82ffbfeacdfb91ad4fb3c30cf0455095c`;
- Gearbox revalidation receipt
  `.agent-work/layers/gearbox/receipts/stage1-revalidate-gearbox-after-base-shuffle-parity-20260721.json`
  at SHA-256
  `f8d34599f464f3899ef422c2bb0eb15c984d60f14c5e511ef2deb5fe239b9a2e`,
  which resolves `QC-S1-CTRL-003` with all seven public outputs unchanged and
  `10/10` Gearbox traces under both supported TypeScript paths;
- Project session-learning receipt
  `.agent-work/layers/project/receipts/stage1-record-session-progression-learning-20260721.json`
  at SHA-256
  `eab5bbd5af688ac62d8169ec1a74d33f5d1434808de5326eee7e51f77ead8bc1`;
  and
- developer-authoritative selector evidence for locked Level 7, playable Level
  6 and completed/replayable Level 1, normalized in
  [`../reference/evidence/user-selector-progression-20260721/manifest.json`](../reference/evidence/user-selector-progression-20260721/manifest.json).

The current native and `tsx` fallback runs each pass Base `11/11`, Neutral
`18/18`, session progression `8/8` and Gearbox `10/10`, for `47/47` checks per
runtime. `npm.cmd run example` also passes. QC cycle 1 independently confirmed
those semantics but returned historical `FIX_REQUIRED` for control-plane
findings `QC-S1-CTRL-001..003`. Neutral, Project and Gearbox have now resolved
all three through current owner-routed tasks whose authoritative manifests are
`completed` with `needsRevalidation=false`. Cycle 1 is not retroactively
upgraded. Independent final QC must audit this frozen snapshot at
`docs/quality/stage1-headless-gate1-coherence-cycle2/REPORT.md`.

Several older completed tasks still carry historical or superseded
`needsRevalidation=true` flags, including earlier Project learning, finite
Neutral/Gearbox learning, the Stage 0 QC whitespace correction and provider-
archive verification. They are outside the current Gate 1 authority chain and
do not contradict the current six direct dependencies, all of which are
completed and current-ready.

Current Project authority freezes these headless product meanings:

- Gearbox Preparation owns selector browsing, selected label, board preview,
  state-dependent Challenge presentation and the final pre-Base state query;
- the independent progression feature owns private session states exactly
  `locked | playable | completed-replayable`;
- locked is disabled and causes zero Base calls; playable and
  completed-replayable are enabled after a final successful query;
- Gearbox Post alone submits a progression command, and only for canonical
  factual Base pass;
- passing the current playable index `0..8` advances exactly the next configured
  catalog index; passing current index `9` completes the catalog with every
  configured level replayable and no index `10`;
- completed replay, failure, cancellation and invalid completion never advance;
  and
- Base remains unchanged and independent with exact input
  `{ levelIndex, randomSeed }`.

This is session authority only. It approves no persistence/durability, default
initial state, save slot/schema/order, legacy `C_Screw` migration, command
ledger, reward/economy/`X2` behavior, runtime selector details or QC tolerance.

## Stage 3 injected save-trace boundary

Stage 3 may inject a save port only as Lab/fake trace evidence for the exact
Post call order. It selects no production storage provider, save slot, schema,
durability, retry or recovery policy. For an `advanced` or
`catalog-completed` receipt, the progression command commits before the save
call. Save failure is terminal for that Post invocation with
`committed: true`, `persisted: false`, no success event and no navigation.

There is no automatic retry, rollback, recovery or durable-idempotency claim.
A later `replay` skips save and cannot repair a prior failed save. `runId` is
correlation-only; no processed-run or save-repair ledger exists. Production
persistence and Stage 4 remain closed until explicit Gate 3 approval.

## Product objective

Recreate the supplied screw puzzle as an independent Cocos Creator 3.8.8 game
that can later be built for standalone web, while keeping every current claim
traceable to the surviving source package, original runtime evidence, bounded
portrait evidence or an explicit project-owned candidate decision.

The approved corrected baseline makes the developer's approximate direction
concrete for ordered contract refreeze:

- ten explicit, configuration-loaded playable boards;
- approximately thirty minutes of first-clear play across the candidate curve;
- source-aligned tap-only gameplay in portrait presentation;
- no executable level data derived from screenshots, OCR, captured scenes,
  previous run output, the source runtime repeat formula, modulo lookup or a
  generated default.

## Approved Gate 0 catalog baseline

Approved design-baseline identity:

- config version: `2.0.0-gate0-candidate-source-aligned`;
- canonical digest:
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`;
- catalog artifact status: `candidate-awaiting-gate0-approval` (preserved at
  the approved commit; Stage 1 must refreeze it rather than rewriting history);
- runtime approval: `false`;
- exact design indices: `0..9`, authorized for Stage 1 contract refreeze only;
- lookup: exact index, failing before interaction for missing, invalid or
  integrity-failing entries.

The ten entries are complete source boards, not partial phases:

| Display level | Complete source board | Plates | Holes | Triples |
| ---: | --- | ---: | ---: | ---: |
| 1 | `Customs1` | 4 | 15 | 5 |
| 2 | `Customs2` | 6 | 24 | 8 |
| 3 | `Customs3` | 15 | 57 | 19 |
| 4 | `Customs4` | 13 | 48 | 16 |
| 5 | `Customs5` | 11 | 39 | 13 |
| 6 | `Customs6` | 13 | 48 | 16 |
| 7 | `Customs7` | 18 | 69 | 23 |
| 8 | `Customs8` | 24 | 93 | 31 |
| 9 | explicit repeat of `Customs3` | 15 | 57 | 19 |
| 10 | explicit repeat of `Customs4` | 13 | 48 | 16 |
| **Configured total** | **10 boards** | **132** | **498** | **166** |

The source owns eight unique authored layouts totaling 104 plates, 393 holes
and 131 triples. Configured occurrences and unique source content are separate
facts and must never be conflated.

## Base gameplay included in the candidate

- Primary input is tap on a screw; rotation and drag are absent.
- A higher-layer positive contact blocks the screw and produces source-aligned
  rejection feedback without mutating the puzzle.
- Screw colors are constructed as complete triples for the whole board, then
  shuffled deterministically from the injected seed and assigned in reverse
  runtime-hole traversal.
- The target-color queue is derived from occurrences 1, 4, 7 and so on in that
  same traversal. It initializes three serialized target boxes and supplies
  their replacements.
- There are exactly three active target boxes with three slots each and one
  five-slot temporary tray, including reservation, replacement and compatible
  tray-drain behavior.
- Base produces factual pass/fail/cancel information only. Result screens,
  unlocks, first-clear handoffs, rewards, navigation, persistence and
  progression mutation are excluded. The separate session progression feature
  may later mutate only its private state under the current Project decision;
  none of that authority enters Base.
- The exact Base audio set is background, booster-collect, fly-back,
  treasure-click and ban. Win and lose cues belong to future Gearbox Post.

## Presentation and fidelity boundary

The approved source-aligned view direction is portrait `720 x 1280`, Vietnamese
and 60 FPS. This is a design baseline and original-runtime capture profile, not
a claim that every user PNG has that viewport or that responsive Cocos output
has passed.

Current QC authority is limited to:

- `REF-RT-001..011` as bounded original-runtime visual/game-feel evidence;
- `REF-RT-012` as console-only, `visualTarget=false` evidence;
- `USER-PORTRAIT-001..011` as bounded visible-composition evidence; and
- `USER-SELECTOR-STATE-001..003` as bounded selector-state evidence for locked,
  playable and completed/replayable presentation.

Portrait coverage is partial: Level 3 has selector/gameplay/result samples,
Level 4 has selector/gameplay/result samples, and Level 5 has selector/result
but no gameplay image. The newer selector set adds state samples at Levels 7,
6 and 1, but no runtime behavior proof. Pixels do not define executable config,
exact complete geometry, production assets, transactions, persistence, missing
compositions or numeric tolerances.

Stage 2 resource preflight, exact runtime resources, the Base scene/Lab, Web
Mobile build and objective logic/runtime smoke now pass in the approved exact
candidate. No screenshot or subjective visual/game-feel/balancing review was
performed. The pinned machine quality check still has no supported logic-only
completion path and remains `ready-for-implementation`; this project does not
reinterpret that state as a player-visible `PASS`.

## Balance scope

The candidate per-level seconds sum to 1,800, but they are a provisional tuning
hypothesis, not observed duration and not a countdown. Gameplay cannot terminate
from these values. The later aggregate target is 1,620-1,980 seconds (27-33
minutes), accepted only from at least five qualified players over all three
declared seeds per player, with failures, retries and cancellations retained.

## Repository, rights and delivery boundary

The developer authorized porting and reuse of all supplied source code, assets,
audio and fonts for this project. The game remains an independent repository
using its copied, pinned framework snapshot. No source, runtime path, symlink or
tooling dependency may point to `D:\cocos-framework`; see
[`FRAMEWORK-BOUNDARY.md`](FRAMEWORK-BOUNDARY.md).

The requested final outputs remain, only after all later gates pass:

1. `deliverables/cocos-project/`;
2. `deliverables/web-standalone.zip`.

## Explicitly unopened work

- Stage 4 and every later gate until Gate 3 is explicitly approved;
- production retention implementation and later Integration/platform work;
- Gearbox Cocos UI reconstruction, art import and layout-spec creation until
  the exhaustive inventory/report satisfies the delegated `100%` coverage,
  zero-question, minimum-confidence-`0.8`, important-missing-`NONE` checks and
  records its exact canonical content hash; generated/reskinned art and style
  probes remain unauthorized;
- any claim that the intentionally omitted screenshot/subjective review is a
  visual, game-feel, balancing or machine quality `PASS`;
- mechanical completion of the active Base task under the pinned validator
  unless a released/synced control-plane mode can represent the approved
  logic-only evidence honestly;
- promotion or direct continuation of parked historical Stage 1 WIP;
- production default initial progression state, durability, persistence,
  command ledger/idempotency beyond private session state, save ordering, save
  slot/schema/version, automatic retry/rollback/recovery, save-repair ledger,
  migration or legacy `C_Screw` parsing;
- any project-wide Cocos Browser Preview or web-build settings assigned to
  Base instead of a separately scoped Integration/project-setup task;
- assuming production solver/replay artifacts or runtime replay loading from
  the reported `30/30` conservative read-only witnesses;
- measured duration cohort and numeric player-visible tolerances;
- responsive layout, physics/contact behavior, audio mix and performance QC;
- reward eligibility, `X2` grants, economy, energy, shop, ads, analytics,
  ranking or remote services;
- browse wrap/clamp, selector hitboxes/timing, animations, audio and responsive
  runtime behavior;
- any supplement-only landscape, seven-slot/two-lock rack, drag rotation,
  display timer, numeric lock, phase-dot, English-copy, hard-badge, `Epic!`,
  `+50`, map, energy or shop obligation.

## Next action and unopened stage

The stable Project owner may complete this enabling task through the official
workspace CLI; that completion refreshes affected pinned context packs. It must
not change the quality record, fabricate a visual `PASS`, complete the Base
task, create another snapshot or open a later stage. The unresolved machine
lifecycle is tracked as the existing `FW-CAP-006` control-plane gap.

**Stage 3 Gearbox is open.** The subsequent stable Gearbox inventory task may
stamp decision ID `stage3-selector-art-delegated-auto-approval-20260722` only
after all conditional checks pass and its actual hash is persisted. Current
workspace scopes route the selector art/Lab/evidence paths to Gearbox and
`assets/app/gearbox.meta` to Integration. This Project record approves no
layout, runtime, QC or gate. Production retention, production persistence,
Stage 4, later Integration behavior and every later gate remain closed.
