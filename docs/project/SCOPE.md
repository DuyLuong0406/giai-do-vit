# Giai Do Vit - approved corrected Gate 0 scope

## Current stage state

| Boundary | Current state |
| --- | --- |
| Corrected Gate 0 | **APPROVED** at `ccef8ae43a765806a73e9452bdc178aad60ad9df` |
| Stage 1 | **ACTIVE - ORDERED CONTRACT REFREEZE ONLY** |
| Gate 1 | **CLOSED** |
| Stage 2 | **CLOSED** |
| Runtime/gameplay implementation | **CLOSED** |

This document defines the source-aligned Gate 0 baseline approved by the exact
developer decision in
[`GATE-0-CORRECTED-APPROVAL-20260720.md`](GATE-0-CORRECTED-APPROVAL-20260720.md).
The catalog artifact deliberately remains `runtimeApproved=false`; approval
opens only ordered Stage 1 contract refreeze. No current TypeScript contract,
Cocos scene, production resource path or player-visible output is accepted by
this scope.

The historical replacement Gate 0 approval at commit
`e5a2543e94b8f0280d21ae821a60a69c37292784` remains preserved in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md), but it is
superseded as current authority. Nothing here rewrites that decision, validates
parked WIP or revives supplement-derived Stage 1 work.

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
  first-clear `X2`, rewards, navigation and progression mutation do not belong
  to Base.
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
- `USER-PORTRAIT-001..011` as bounded visible-composition evidence.

Portrait coverage is partial: Level 3 has selector/gameplay/result samples,
Level 4 has selector/gameplay/result samples, and Level 5 has selector/result
but no gameplay image. Levels 1-2 and 6-10 have no portrait targets. Pixels do
not define executable config, exact complete geometry, production assets,
transactions, persistence, missing compositions or numeric tolerances.

Production resource preflight is `BLOCKED_NOT_STARTED`; no machine quality
check or player-visible PASS exists. Every later visible slice still requires a
task-specific Target Output Pack, Resource Report, actual Cocos Browser Preview
capture in Google Chrome and independent visual, game-feel and balancing PASS.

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

- Gate 1 approval, Stage 2 and any Stage 1 work outside the ordered Base ->
  Neutral -> Gearbox -> finite progression contract refreeze;
- promotion or direct continuation of parked historical Stage 1 WIP;
- Cocos runtime, production Lab, scenes, prefabs and asset imports;
- solver or deterministic legal-replay proof for all boards/seeds;
- measured duration cohort and numeric player-visible tolerances;
- responsive layout, physics/contact behavior, audio mix and performance QC;
- rewards, economy, energy, shop, ads, analytics, ranking or remote services;
- any supplement-only landscape, seven-slot/two-lock rack, drag rotation,
  display timer, numeric lock, phase-dot, English-copy, hard-badge, `Epic!`,
  `+50`, map, energy or shop obligation.

## Next action and unopened gate

The orchestrator must refresh affected context and route the stable Base owner
first. Neutral follows the current Base receipt, then Gearbox, then finite level
progression, followed by independent cross-owner coherence review. The next
unopened gate is **Gate 1**. It stays closed until that evidence is complete and
the developer explicitly approves it; Stage 2 and runtime remain closed.
