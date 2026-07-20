# Giai Do Vit - approved corrected Gate 0 architecture

## Status

This is the source-aligned architecture approved for corrected Gate 0 at full
commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`. Stage 1 is active only for
ordered contract refreeze; Gate 1, Stage 2 and runtime implementation are
closed. The document allocates ownership and semantic boundaries only. It does
not freeze a TypeScript contract or make the catalog runtime-approved.

Historical Stage 1 code, tests, contracts and receipts remain audit evidence.
They consumed the withdrawn supplement baseline and are parked pending stable-
owner revalidation. They are not current implementation or contract evidence.

## Candidate composition

```text
approved Gate 0 catalog design baseline
  -> Preparation resolves exact levelIndex and injects randomSeed
  -> immutable Base run input
  -> independently runnable source-aligned Base puzzle
  -> factual completed-run output
  -> Gearbox Post result/persistence/progression commands
```

Today only the approved design baseline exists; no current runtime contract or
implementation follows by inference. Its catalog identity is:

- `configVersion = 2.0.0-gate0-candidate-source-aligned`;
- canonical digest
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`;
- `status = candidate-awaiting-gate0-approval`;
- `runtimeApproved = false`.

The future composition root may register and inject capabilities only after
their Stage 1 owners freeze them. It resolves dependencies once, injects them
into owners and seals the registry before gameplay. No feature may use the
registry as a global service locator.

## Catalog and run boundary

The candidate catalog owns ten explicit complete-board records for indices
`0..9`: `Customs1..Customs8`, then explicit repeats `Customs3` and `Customs4`.
Configured totals are 132 plates, 498 holes and 166 triples. The eight unique
source layouts total 104 plates, 393 holes and 131 triples.

Candidate design intent for a future immutable run input is the pair
`{ levelIndex, randomSeed }`. This is not yet an approved TypeScript type.
Preparation will resolve the exact entry and pass a seed; Base will not select a
level from mutable progression state, screenshots, scene contents or a prior
run.

Catalog resolution is fail-closed before player interaction:

- exact index lookup only;
- no modulo or source runtime repeat formula;
- no generated/default entry;
- no screenshot, OCR or captured-scene construction;
- no previous `RunOutput` or documentation/runtime file fallback;
- integrity, schema and referenced-layout mismatch return a typed failure in
  the future frozen contract rather than a partial board.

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

## Gearbox ownership

The future Gearbox remains exactly two phases.

### Preparation

Preparation will query approved progression/catalog capabilities, validate
entry conditions, build immutable run input, optionally present entry UI and
start Base. It may generate a production random seed outside Base and inject it.
No current Preparation contract is frozen.

### Post

Post will interpret factual Base output, invoke typed owner commands, save
committed state and optionally show results. First-clear `X2`, win/lose result
presentation and cues, navigation and progression effects belong here or in an
injected retention owner. They cannot be added to Base output as UI or reward
instructions.

Critical operations use command results. `EventHub` is for post-commit,
non-critical notifications only and is never awaited to make a command correct.

## Neutral contracts and retention

Neutral contracts are owned outside Base, Gearbox and concrete features. Any
future shared input/output, capability or event identity must use typed exported
tokens; raw strings are reserved for serialized/config IDs and wrapped by
factories or constants.

The only progression work in the active refreeze sequence is a finite catalog-
backed level-progression contract after current Base, Neutral and Gearbox
receipts exist. Its historical Stage 1 WIP is parked and needs owner
revalidation against the corrected ten-board baseline. No
public index beyond the approved catalog may be invented. Private persistence,
migration policy and campaign-completion semantics must be re-frozen by that
feature's stable owner.

Economy, energy, shop, badge, map, reward wallet, ads, analytics and other meta
features are not part of this candidate. Portrait result/selector pixels do not
create their state or contracts.

## Presentation and platform boundary

The source-aligned candidate view is portrait `720 x 1280`, Vietnamese, 60 FPS
and tap-only. That fact guides later design; it is not current responsive,
performance or Cocos acceptance.

Current QC sources remain external comparison evidence:

- `REF-RT-001..011` bounded visual/game-feel targets;
- `REF-RT-012` console-only evidence;
- `USER-PORTRAIT-001..011` bounded visible composition with partial Levels 3-5
  coverage and no Level 5 gameplay frame.

They never enter production config or ship as flattened UI. Platform, storage,
audio and other vendors must later sit behind stable game-kit service contracts;
vendor calls cannot leak into Base or feature domains.

Production resource preflight is `BLOCKED_NOT_STARTED`. No scenes, prefabs,
fonts, production sprites, audio mappings or import settings are approved, and
no machine quality check exists.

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

No Stage 1 contract in the worktree is current. The corrected Gate 0 approval
activates only this orchestrator-routed stable-owner order:

1. refreeze Base contract from the approved candidate;
2. refreeze the Neutral run contract against Base;
3. freeze Gearbox Preparation/Post against those authorities;
4. revalidate finite level progression against the approved catalog;
5. run independent cross-owner coherence review before presenting Gate 1.

The parked Stage 1 files are not current inputs unless their stable owner
explicitly reconciles or replaces them in its own task. Gate 1 stays closed
until the chain and independent review pass; Stage 2 runtime work remains
closed until a later explicit Gate 1 approval.
