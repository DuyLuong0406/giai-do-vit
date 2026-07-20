# Giai Do Vit - Active Stage 1 contract revalidation plan

## Activation state

**ACTIVE FOR CONTRACT REVALIDATION.** The developer approved replacement Gate 0
against full commit `e5a2543e94b8f0280d21ae821a60a69c37292784`; the exact
decision is recorded in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md). This plan now
authorizes the ordered stable owners to revalidate their contracts. Gate 1,
Stage 2 and runtime/gameplay implementation remain closed.

Historical Stage 1 proposal commit `203bda5` and its neutral/Base/Gearbox/
progression artifacts are preserved as inputs only. The new ten-level catalog,
target-first mechanics and finite selection domain invalidate their old frozen
status. Existing stable owners must revalidate their own scopes; the project
owner must not rewrite layer-owned output.

## Active objective

Freeze a coherent config-driven boundary for exactly ten playable levels before
any Cocos gameplay implementation. The expected end state is:

- one approved Base-owned packaged catalog/repository contract;
- an immutable `LevelDefinition` snapshot and deterministic construction rule;
- the smallest neutral cross-layer input/output capabilities required;
- exactly two Gearbox phases selecting only unlocked, catalog-backed levels;
- progression constrained to the finite ten-level catalog;
- explicit defer/future-owner decisions for target-visible meta-features and
  unsafe legacy values;
- independent executable contract evidence and a developer-approved Gate 1.

The current Gate 1 candidate scope is contract-only: exact catalog `0..9` plus
Base, Neutral, Gearbox and `level-progression`. The project decision in
[`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md)
does not approve any runtime, Cocos scene or deferred feature.

## Mandatory owner order

### 1. Base/config contract

Stable owner: `base-layer-agent`.

Required work:

- freeze the catalog repository interface, exact lookup and packaged-resource
  boundary;
- freeze immutable snapshot/digest behavior and typed pre-interaction errors;
- preserve exact `{ levelIndex, randomSeed }` intent while validating the new
  entry domain and config revision;
- freeze the target-first rack, phases, rotation, locks, tutorial and timer
  semantics from the approved catalog;
- define a factual output sufficient for Post without reward/progression state;
- preserve the per-phase complete-triple shuffle correction;
- add a solver or legal replay obligation for every level/revision before Stage
  2 activation.

Exit evidence: current Base docs/contracts/tests/receipt with no source-repeat or
`Customs1..8`-only assumption and no screenshot/runtime fallback.

### 2. Neutral contracts, only if required

Stable owner: `neutral-contracts-agent`.

Required work:

- update the immutable RunInput/RunOutput/error/envelope shapes required by the
  approved Base contract;
- retain useful factual accounting and idempotency invariants from historical
  Stage 1 where they remain valid;
- remove assumptions tied to three source boxes, the five-slot source tray,
  modulo layout repetition or failure `temporary-tray-full` when those no longer
  describe the approved target;
- export typed capability/event tokens only for actual cross-layer use.

Exit evidence: focused tests reject invalid/under-accounted envelopes and prove
that catalog configuration is neither input nor output.

### 3. Gearbox Preparation and Post

Stable owner: `gearbox-agent`.

Required work:

- keep exactly two phases: Preparation and Post;
- Preparation queries progression and catalog availability, then allows a run
  only when the selected index is both unlocked and exactly configured;
- define selection behavior for the finite domain `0..9`; never manufacture a
  level from a high legacy frontier;
- Post consumes only the new validated factual output, performs zero effects on
  cancellation/error/invalid output, and invokes only approved typed retention
  commands;
- keep required command/save ordering and optional result presentation explicit.

Exit evidence: trace tests for configured/unconfigured selections, all terminal
paths, idempotency and zero-effect invalid paths.

### 4. Ten-level progression and map boundary

Stable owner: `retention-level-progression-agent`.

Required work:

- reconcile versioned state and legacy migration with a catalog containing only
  indices `0..9`;
- expose only finite `highestPlayableUnlockedLevelIndex: 0..9` plus
  `campaignStatus`; keep raw `progressionCursor` private;
- preserve safe raw cursors such as `10`, `12`, `16` and `51` while projecting
  public index `9` plus catalog completion;
- specify first-clear, replay, final-level and high-frontier behavior;
- keep save slot version `1`; no runtime/persisted v1 release exists from which
  to invent a version-2 migration;
- preserve no-radix `parseInt(value) || 0` safe compatibility and return typed
  `legacy-policy-deferred` with zero state/storage/capability effects for
  negative, unsafe or non-finite truthy parsed values;
- keep `first-clear-handoff.ts` dormant and neither inject nor call it;
- own only progression state; do not embed geometry, wallet, energy or shop
  state;
- update independent tests and presentation mock states for ten levels.

Exit evidence: migration, idempotency, finite-bound and map-state tests plus a
current receipt.

### 5. Target meta-feature decision

Stable owner: `project-agent` for scope decision only, followed by one stable
writer per approved feature.

The project-owned decision is now explicit deferral. Each concern retains a
future owner and fidelity obligation, but none becomes an active Stage 1
feature task:

| Concern | Future owner if opened | Recorded state |
| --- | --- | --- |
| `+50` reward, wallet and coin balance | Economy retention owner plus Gearbox Post | Deferred; no reward/economy behavior |
| Energy/lives display and mutation | Energy retention owner | Deferred; no consume/recovery behavior |
| Shop and purchase state | Shop retention owner | Deferred; no catalog/purchase behavior |
| `Epic!`/emoji/rays result mechanics | Gearbox Post presentation owner | Deferred; no result behavior |
| Map nodes, locks and `PLAY` | Progression query, Preparation and map presentation | Deferred; no map/navigation behavior |
| Hard badge | Authored progression metadata plus presentation | Deferred; no inferred difficulty behavior |
| First-clear handoff | Neutral, progression and Gearbox integration owners | Dormant provenance; not injected/called |
| Unsafe legacy `C_Screw` product mapping | Future project decision plus progression/persistence owner | Deferred fail-closed; no normalization/write/delete/ready capability |

A screenshot is not a feature contract. No owner may infer grant amount,
spending rules, recovery timers, price catalog or persistence behavior without
approved evidence. Opening conditions are defined in the meta-decision document
and require an owned contract plus player-visible resource/QC preflight where
applicable.

## Stage 1 task controls

With replacement Gate 0 approval recorded, the orchestrator must:

1. preserve this approval evidence and activate one task for the Base/config
   owner as the first contract-revalidation writer;
2. generate and hydrate current context packs for that stable owner;
3. keep one writer per layer and route cross-layer changes through requests;
4. preserve/invalidate historical tasks rather than rewriting receipts;
5. activate downstream owners only after their declared dependencies complete;
6. mark prior Gearbox/progression artifacts for revalidation until current
   receipts exist;
7. have the independent quality owner prepare targets/resources before any
   later player-visible task, while Stage 1 itself remains contract-only;
8. run an independent coherence audit before presenting Gate 1.

## Stage 1 acceptance requirements

- All ten exact catalog entries are addressable by the frozen contracts.
- Missing/unconfigured selections fail before Base interaction.
- No modulo, generated/default level or external/runtime docs dependency exists.
- Deterministic config resolution and factual result boundaries are executable.
- Progression public view is finite/catalog-aware while its version-1 raw cursor
  remains private compatibility state.
- Final first clear creates catalog completion, never a playable index `10`.
- Unsafe legacy input fails closed with zero state, storage or capability side
  effects; safe nonnegative raw values remain preserved.
- Economy, energy, shop, badges, result/map presentation and first-clear
  handoff remain explicitly deferred with no placeholder behavior.
- Base remains executable without Gearbox or retention.
- Every retention feature remains executable with a mock Base capability.
- Gearbox has exactly Preparation and Post.
- Focused tests, example, layered-doc, workspace and project-learning validation
  are green.
- A concise current Completion Review Guide and explicit developer Gate 1
  approval exist before Stage 2.

## Planned verification

Run from the game Git root, never from an adjacent framework checkout:

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\finite-progression-contract.test.ts
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --full --json
node tools\project-framework-learning.mjs validate --project . --checkpoint stage1-meta-feature-deferrals-20260720
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0-corrective-20260720
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0-corrective-approved-20260720
```

Expected focused results are the current finite progression, finite Gearbox and
Neutral contract suites passing with no failure; layered docs and both learning
checkpoints pass; full workspace is valid with only active-output repin warnings
while this task remains active. Owner-specific final tests, `npm.cmd run example`
and independent coherence audit still belong to complete Gate 1 evidence.

## Next unopened gate

The next unopened gate is Gate 1. Stage 1 is active only for current contract
revalidation and decision/defer records. Stage 2 and runtime implementation
remain unopened until Gate 1 is explicitly approved.
