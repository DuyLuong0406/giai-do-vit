# Giai Do Vit - Gate 1 candidate architecture

## Status

This is the source-aligned architecture approved for corrected Gate 0 at full
commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`. Base, Neutral, the Project
selector authority, session progression and Gearbox are current, and all Stage
1 owner/control revalidations are complete. The final Project candidate is
frozen as `AWAITING_FINAL_QC`. Gate 1 is not approved, and Stage 2/runtime
remain closed. The Project product authority remains
[`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md):
it freezes selector ownership and session progression meaning. Completed
headless contracts do not make the catalog runtime-approved.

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
  -> current final Project candidate freeze (AWAITING_FINAL_QC)
  -> required independent final QC PASS at the cycle-2 report path
  -> explicit developer Gate 1 decision
```

The current contract evidence is headless only; no runtime implementation
follows by inference. Its shared catalog identity is:

- `configVersion = 2.0.0-gate0-candidate-source-aligned`;
- canonical digest
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`;
- `status = candidate-awaiting-gate0-approval`;
- `runtimeApproved = false`.

The later Stage 2 composition root may register and inject these frozen
capabilities only after Gate 1 approval. It resolves dependencies once, injects
the progression query/command into Gearbox and seals the registry before
gameplay. No feature may use the registry as a global service locator.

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

Production resource preflight is `BLOCKED_NOT_STARTED`. No scenes, prefabs,
fonts, production sprites, audio mappings or import settings are approved, and
no player-visible machine quality check exists. Read-only Stage 2 audits report
no important missing Base art/geometry, but those reports are planning input,
not imported resources or runtime acceptance.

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

The next architecture action is independent final QC of the exact frozen
Project snapshot. Its only planned authoritative result path is
`docs/quality/stage1-headless-gate1-coherence-cycle2/REPORT.md`. Gate 1 remains
closed and becomes ready for an explicit developer decision only if that report
is `PASS`. A later approval would open Stage 2 planning only; it would not make
the catalog runtime-approved or grant visible PASS. Runtime, resource import
and player-visible work remain closed.
