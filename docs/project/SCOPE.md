# Giai Do Vit - Project scope

## Current authority

The active project checkpoint is the replacement Gate 0 documented in
[`GATE-0-CORRECTIVE.md`](GATE-0-CORRECTIVE.md). The developer approved it
against full commit `e5a2543e94b8f0280d21ae821a60a69c37292784`; the verbatim
decision is persisted in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md). Stage 1 is active
for contract revalidation. Gate 1, Stage 2 and runtime implementation remain
closed. The project-owned meta-feature and unsafe-legacy decisions are recorded
in [`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md).
They narrow the current Gate 1 candidate baseline to the exact catalog `0..9`
plus Base, Neutral, Gearbox and `level-progression` contracts; they do not open
implementation.

Historical Gate 0 commit `9792254` is preserved but superseded. Historical
Stage 1 proposal commit `203bda5` is preserved but invalidated as current
authority; its contracts and owner artifacts are inputs for later revalidation,
not frozen product contracts.

## Product objective

Build an independent Cocos Creator 3.8.8 screw-puzzle project for standalone
web. The product combines:

- exact-observable source behavior where the supplied compiled game provides
  reliable evidence;
- an explicitly approved target-first extension to ten config-driven levels;
- approximately 30 minutes of measured first-clear play across those levels;
- strict separation between factual Base gameplay, Gearbox orchestration and
  independently owned retention or presentation features.

"Exact" means exact against approved observable evidence and declared product
decisions. It does not authorize source-identical implementation claims,
invention from screenshots, or unmeasured visual/game-feel claims.

## Source facts retained as evidence

The validated provider package contains a compiled web game with:

- exactly eight authored layouts, `Customs1..Customs8`;
- 104 source plate instances and 393 source holes;
- source indices `0..7` selecting those layouts directly;
- later source indices repeating `Customs2..Customs8` by modulo, while
  `Customs1` never repeats;
- a source 60 FPS boot target;
- three target boxes with capacity three and a five-slot temporary tray.

The source does not evidence a normal gameplay countdown/fail timer, drag
rotation, numeric locks, ordered phases, one unified seven-slot rack, coin
wallet, energy, map/shop navigation, hard-level badge or emoji result screen.
Those target-first elements must remain explicit proposals with named owners.

## Ten-level product proposal

The replacement baseline has exactly ten explicit Base-owned entries:
`level-01..level-10`. The candidate catalog version is
`1.0.1-gate0-approved`. It contains 13 ordered phases, 122 configured phase
plate instances and 462 holes. Levels 9 and 10 explicitly reuse content from
`Customs2` and `Customs3`; they are complete entries, not runtime modulo output.

| Level | Expected first-clear seconds | Timer presentation |
| --- | ---: | --- |
| 1 | 90 | Disabled |
| 2 | 120 | Visible 300-second display; clamp at zero and continue |
| 3 | 180 | Visible 300-second display; clamp at zero and continue |
| 4 | 180 | Visible 300-second display; clamp at zero and continue |
| 5 | 210 | Visible 300-second display; clamp at zero and continue |
| 6 | 180 | Disabled |
| 7 | 210 | Disabled |
| 8 | 240 | Disabled |
| 9 | 180 | Disabled |
| 10 | 210 | Disabled |
| **Total** | **1,800 / 30:00** | Nonterminal only |

The duration goal is measured playtime, not a fail rule. Aggregate acceptance
is `27:00..33:00` and per-level median tolerance is `+/-20%`, measured on at
least five qualified players with the declared fixed-seed protocol. Solver/legal
replay and cohort evidence remain later-stage requirements.

## In-scope Base Layer

Base owns and can run independently with only immutable
`{ levelIndex, randomSeed }` plus injected production capabilities. Its scope is:

- exact catalog lookup and an immutable resolved `LevelDefinition` snapshot;
- board, phases, layers, plates, holes and screws;
- seeded per-phase color assignment and match-size-three behavior;
- target/rack insertion, deterministic removal/compaction and factual failure;
- configured rotation, coverage, numeric locks and tutorial actions;
- display-only timer behavior where enabled;
- physics, collider, gameplay presentation and gameplay audio cue declarations;
- factual pass, fail, cancellation and typed configuration/runtime errors.

Base does not unlock levels, grant rewards, save progression, mutate wallets,
choose map routes or present an economy/result campaign flow.

## Outside Base and approval boundary

| Concern | Intended owner | Current Stage 1 state |
| --- | --- | --- |
| Level selection and factual result routing | Gearbox Preparation/Post | Stage 1 contract revalidation only; runtime and result presentation closed |
| Finite unlock frontier | `level-progression` retention | Stage 1 contract scope: public playable index `0..9` plus campaign status; private compatibility cursor preserved |
| Map nodes, locks and `PLAY` | Progression query, Preparation and map presentation | Explicitly deferred with future fidelity obligation; not active |
| `Epic!`, emoji, rays and result overlay | Gearbox Post/presentation | Explicitly deferred target evidence; not active |
| `+50`, wallet and coin balance | Economy retention plus Post command | Explicitly deferred; no reward/economy behavior |
| Energy/lives | Independent energy retention | Explicitly deferred; no consume/recovery behavior |
| Shop and bottom navigation | Independent retention/presentation | Explicitly deferred; no catalog/purchase behavior |
| Hard badge and map ornamentation | Progression metadata/presentation | Explicitly deferred; no inferred difficulty behavior |
| First-clear handoff | Neutral, progression and Gearbox integration owners | Dormant provenance only; not injected or called |
| Persistence | Owning retention features | No Base persistence |

The explicit defer and future-owner conditions are recorded in the meta-decision
document. Target screenshots alone do not approve mechanics. Negative, unsafe
or non-finite truthy parsed legacy `C_Screw` values now fail closed as
`legacy-policy-deferred` with no state install, write, delete, ready capability
or product mapping; safe nonnegative raw cursors are preserved privately and
publicly clamped to the finite catalog.

## Platform and presentation targets

- Engine: Cocos Creator 3.8.8 using the project-pinned `game-kit` snapshot.
- Runtime: standalone web build with no live dependency on `D:\cocos-framework`
  or another external checkout.
- Frame target: 60 FPS; later device/browser profiles define measured tolerance.
- Proposed design target: landscape `960 x 540` with responsive safe-area rules.
- Actual screenshot pixel dimensions are QC metadata, not proof of browser
  viewport, safe area or final runtime scale.
- Final baseline handoff, after all gates pass, remains exactly
  `deliverables/cocos-project/` and `deliverables/web-standalone.zip`.

## Rights and evidence use

The developer authorized reuse and porting of the supplied code, assets, audio
and fonts for this project. Raw input packages remain immutable. Every shipped
resource must be copied into the independent game project, declared in a
project-owned registry and pass a player-visible Resource Report before use.

The 15 developer-supplied PNGs are QC targets only. They may be linked by stable
target IDs but may not be parsed, sampled or converted into runtime level
configuration. Missing Level 10 imagery and map-only coverage for Levels 6-9
remain explicit evidence gaps.

## Excluded or unopened work

- No gameplay implementation, Cocos scene mutation or player-visible slice is
  authorized during Stage 1 contract revalidation or before Gate 1 approval.
- No modulo/default/generated/missing-level fallback is allowed.
- No screenshot, OCR, captured scene, prior `RunOutput` or legacy selector value
  may create a level.
- No portal authentication, ads, ranking, analytics or remote service is in the
  baseline unless separately specified and approved.
- No deferred economy, energy, shop, badge, result, map or first-clear-handoff
  behavior may be injected, called or simulated in the current baseline.
- No claim of visual PASS, game-feel PASS, balance PASS, resource readiness or
  full solvability exists at Gate 0.
- No framework repository mutation is authorized by this project correction.

## Gate exit and active stage

Replacement Gate 0 is approved by the decision recorded in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md). Stage 1 contract
revalidation is active under [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md), and the
project-owned meta decisions are now recorded. The next unopened gate is Gate
1; owner evidence, independent coherence audit and explicit developer approval
are still required. Stage 2 and runtime implementation remain closed.
