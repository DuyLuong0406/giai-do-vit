# Giai Do Vit - Gate 0 corrective evidence

## Objective and gate state

This checkpoint replaces the previously approved Stage 0 baseline with a
config-driven ten-level product definition. Its testable end state is a
reviewable project contract in which every playable level is an explicit,
validated Base-owned configuration entry and the measured first-clear target is
approximately 30 minutes across ten levels.

Current state: **REPLACEMENT_GATE_0_APPROVED / STAGE_1_ACTIVE**. The exact
developer decision and approved full commit are persisted in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md). Stage 1 is active
for contract revalidation only. Gate 1, Stage 2, gameplay implementation and
every player-visible production task remain closed.

## Superseded history

- Historical Gate 0 commit `9792254` remains preserved, but its eight-layout
  repeat model and portrait product assumptions are superseded by this
  correction.
- Historical Stage 1 proposal commit `203bda5` remains preserved as evidence,
  but its contracts and owner outputs are invalidated as current authority and
  require owner revalidation after replacement Gate 0 approval.
- This document originally recorded evidence and decisions without
  self-approving the gate. The separate developer approval record now approves
  this replacement baseline and activates only Stage 1 contract revalidation;
  it does not revive invalidated tasks or authorize implementation.

## Evidence baseline

### Supplied source package

The provider archive and canonical extracted source are byte-identical:

- archive:
  `inputs/game-reference-archive-20260720/archive/giai-do-vit__1079.zip`;
- archive size: `4,690,453` bytes;
- SHA-256:
  `2204f538ece872e2b608cb51d14bd2d3c7868ae57b1ecac9b99b9c1bef75d631`;
- comparison: `99/99` exact path, byte-size and SHA-256 matches;
- unsafe paths, mismatches and unexpected extra files: `0`.

The compiled source contains exactly eight authored layouts (`Customs1` through
`Customs8`), 104 plate instances and 393 holes. Source indices `0..7` select
those layouts directly. Later source indices repeat `Customs2..8` through a
runtime modulo rule; `Customs1` does not repeat. A selector display that reaches
51 is therefore not evidence of 51 authored layouts.

### Developer target evidence

The 15 supplied PNGs are target-output evidence. They directly cover gameplay
or result states for Levels 1-5, show map-only states for Levels 6-9, and do not
show Level 10. Thirteen distinct hashes exist; images 12-14 are byte-identical.
These images may define QC targets and metadata links only. They are never a
runtime geometry, mechanic, text, OCR or level-construction source.

No Cocos Browser Preview capture, Google Chrome target-versus-actual comparison,
resource preflight PASS, solver/legal replay, game-feel PASS or balance cohort
exists yet. Those are later-stage obligations, not Gate 0 claims.

## Corrective product decisions

1. The candidate catalog is
   [`../base-layer/config/level-catalog.proposed.json`](../base-layer/config/level-catalog.proposed.json),
   version `1.0.1-gate0-proposed`.
2. It defines exactly ten complete entries, `level-01` through `level-10`, with
   13 ordered phases, 122 configured phase plate instances and 462 holes.
3. Levels 9 and 10 explicitly reuse the content-addressed source layouts
   `Customs2` and `Customs3`. No modulo, missing-level default, generated level,
   prior output, screenshot, scene capture or OCR fallback is allowed.
4. `RunInput` remains the proposed exact two-field value
   `{ levelIndex, randomSeed }`. The catalog is an injected Base dependency; it
   is neither `RunInput` nor `RunOutput`.
5. A run may start only when progression says the selected level is unlocked
   **and** an exact catalog entry exists. A legacy frontier above index 9 does
   not manufacture additional playable levels.
6. The Base Layer owns level resolution, immutable snapshots, board/phase/
   layer/plate/hole/screw state, matching and rack behavior, rotation, numeric
   locks, tutorial, display timer, physics/presentation/audio cues and factual
   terminal results.
7. Result celebration, progression map, coin wallet/reward, energy, shop,
   navigation and hard-state presentation remain outside Base. Each requires
   its named Gearbox or retention/presentation owner and separate approval, or
   an explicit defer decision.
8. The proposed runtime is Cocos Creator 3.8.8 standalone web at 60 FPS with a
   landscape `960 x 540` design target. A PNG canvas dimension is not browser
   viewport evidence; final responsive rules require later QC.

## Exact configuration load boundary

```text
RunInput.levelIndex + RunInput.randomSeed
  -> injected Base-owned catalog/repository
  -> exact level lookup
  -> JSON Schema + catalog/hash/reference + semantic validation
  -> resolve fully packaged project config
  -> detached immutable LevelDefinition snapshot
  -> deterministic builder
  -> enable interaction
```

Stage 0 files under `docs/reference` are authoring/import evidence only. The
Cocos runtime must package a complete game-owned catalog and may not read
`docs`, `inputs`, `.agent-work`, an adjacent framework checkout or a mutable
external URL. Missing or invalid configuration hard-fails before interaction
with a typed configuration error; no partial board is playable.

## Ten-level duration contract

| Level | Target first-clear time |
| --- | ---: |
| 1 | 90 s |
| 2 | 120 s |
| 3 | 180 s |
| 4 | 180 s |
| 5 | 210 s |
| 6 | 180 s |
| 7 | 210 s |
| 8 | 240 s |
| 9 | 180 s |
| 10 | 210 s |
| **Total** | **1,800 s / 30:00** |

Acceptance is measured from first interactive input to terminal first clear:
each level median must stay within +/-20% of its target, and the aggregate median
must be `1,620..1,980` seconds (`27:00..33:00`) in a cohort of at least five
qualified players using declared seeds `0`, `305419896` and `3735928559`.
This target is not a countdown or fail rule. Level 1 has no timer; Levels 2-5
may show a nonterminal 300-second display timer that clamps at zero and allows
play to continue; Levels 6-10 have no timer.

## Acceptance trace

| Project ID | Gate 0 evidence and current status |
| --- | --- |
| `PRJ-G0-REOPEN-001` | Supersession history and replacement gate boundary in this document - evidence complete and replacement Gate 0 approved. |
| `PRJ-G0-CONFIG-001` | Base `BL-CONFIG-001/002`, schema, proposed catalog and semantic validator - design ready, runtime proof pending. |
| `PRJ-G0-LEVELS-001` | Reference `REF-LEVEL-001` and Base `BL-LEVEL-001/002` - ten explicit entries ready, solver proof pending. |
| `PRJ-G0-DURATION-001` | Base `BL-DURATION-001` - 1,800-second curve specified, cohort measurement pending. |
| `PRJ-G0-TARGETS-001` | Reference `REF-TARGET-001` and QC `QC-TARGET-001..004` - target inventory ready, Cocos/Chrome comparison pending. |
| `PRJ-FL-G0-CORRECTIVE-001` | Project-learning checkpoint `gate-0-corrective-20260720` - must validate before handoff. |
| `PRJ-G0-APPROVAL-001` | [`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md) - verbatim developer decision recorded against full commit `e5a2543e94b8f0280d21ae821a60a69c37292784`. |
| `PRJ-S1-ACTIVATION-001` | Replacement Gate 0 approval activates the ordered Stage 1 contract-revalidation plan; Gate 1 and implementation remain closed. |

The semantic validator currently proves schema and reference integrity plus
per-phase triple-count compatibility for 13 phases x 3 seeds = 39 checks. It
does **not** prove that a legal move sequence can solve each level. Stage 2 must
add a solver or legal replay before activating a playable level.

## Approval decision and remaining boundary

The developer approved the ten-level config-driven replacement Gate 0 with the
exact sentence recorded in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md). That decision opens
Stage 1 contract revalidation in the order defined by
[`STAGE-1-PLAN.md`](STAGE-1-PLAN.md).

It does not approve Gate 1, Stage 2 or runtime implementation. Historical
Stage 1 output remains non-authoritative until its stable owner produces current
revalidation evidence. Economy, energy, shop, wallet/coin rewards, hard badges,
result/map mechanics and any negative legacy `C_Screw` policy remain
decision-pending and are not authorized by this approval.
