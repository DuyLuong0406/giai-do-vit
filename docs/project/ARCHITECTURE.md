# Giai Do Vit - Gate 1 approved, Stage 2 Base Layer architecture

## Status

This is the source-aligned architecture approved through Gate 1. The exact
developer decision is persisted in
[`GATE-1-APPROVAL-20260721.md`](GATE-1-APPROVAL-20260721.md) against frozen
Stage 1 commit `ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. Base, Neutral, the Project
selector authority, session progression and Gearbox headless contracts are
current. Stage 2 is open only for Base Layer and its independent QC preflight;
Gate 2, Gearbox runtime, retention implementation and Integration implementation
remain closed. The Project product authority remains
[`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md):
it freezes selector ownership and session progression meaning. Completed
headless contracts do not make the catalog runtime-approved, and Gate 1
approval does not preapprove Stage 2 runtime output.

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
  -> Stage 2 Base Layer ownership repair plus independent QC preflight
  -> Base production flow slices and independent player-visible QC
  -> unopened Gate 2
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

Runtime config and media paths are intentionally null in Gate 0. Production
resources may be named only after an approved import and resource preflight.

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

Stage 2 must keep the Base Layer independently runnable and deliver one ordered
flow slice at a time. Authoritative gameplay state stays in the typed Base
domain; Cocos components are input/view adapters only. A complete immutable
`RunInput`, factual `RunOutput`, seed, replay checksum and performance facts
must be observable through the same production API from the isolated Base Lab.

The stable Base owner currently owns `assets/app/gameplay`, `docs/base-layer`
and `test/base-layer`. The mandatory feature-owned dockable panel therefore
requires the orchestrator to add exactly `extensions/base-layer-lab` before a
producer task activates. Base may own that extension and its gameplay-local
runtime adapter/fixtures. It must not own global Cocos project, Browser Preview
or web-build settings.

The project currently has no `project.json`, `settings`, `profiles` or
`build-templates` source paths. If Stage 2 needs such global files, the
orchestrator must first create a narrow Integration/project-setup task and grant
only the exact paths that actually exist. That enabling task cannot implement
Gearbox, retention or platform behavior by inference.

Player-visible Base implementation is activation-blocked until stable QC
creates a Target Output Pack, Resource Report and ready-for-implementation
machine quality state for `qc-stage2-base-layer-ten-levels` under
`docs/quality/stage2-implement-base-layer-ten-levels/`. Each completed visible
slice then requires actual Cocos Browser Preview evidence captured in Google
Chrome plus an independent comparison and `PASS`. Gate 2 additionally requires
a smoke-tested Base-only ten-level web build artifact. It is Stage 2 evidence,
not the final full-game `deliverables/web-standalone.zip` accepted at Gate 5.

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

Production resource preflight for the Base task has not yet passed. No scenes,
prefabs, fonts, production sprites, audio mappings or import settings are
accepted, and no Stage 2 player-visible machine quality check exists. Read-only
audits report no important missing Base art/geometry, but those reports are
planning input, not imported resources or runtime acceptance.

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
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. The next architecture action is
the orchestrator-owned Stage 2 preflight: grant Base its exact Lab-extension
scope, assign any later global Cocos settings to a narrow
Integration/project-setup task, and obtain independent QC resource readiness.

Only after those controls pass may the stable Base owner activate
`stage2-implement-base-layer-ten-levels`. Gate 2 remains closed until the full
independent Base flow, solver/replay/runtime evidence and player-visible QC
pass. Gearbox, retention and Integration behavior remain unopened.
