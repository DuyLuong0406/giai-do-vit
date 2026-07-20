# Giải Đố Vít — Ten-level catalog

## Counts and authority

- Supplied compiled build: **8 authored source layouts**, 104 plates, 393 holes.
- Original runtime after Level 8: implicit cycle through `Customs2..8`.
- Approved product baseline: **10 explicit catalog entries**, no implicit cycle or
  generated missing entry.
- Approved measured first-clear total: **1,800 seconds / 30:00**.
- Corrected catalog: **`1.0.1-gate0-approved`**, all ten entries revision 2;
  phase-scoped color inventory and complete typed reference registries.

The source counts remain immutable evidence in
[`source-layout-census.json`](../reference/base-layer/source-layout-census.json).
The approved catalog is machine-readable at the stable historical filename
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json).

## Approved entries

| Index / ID | Explicit geometry selection | Phases | Plates / holes | Proposed controls/obstacles | Base target coverage | First-clear target |
| --- | --- | ---: | ---: | --- | --- | ---: |
| 0 / `level-01` | `Customs1`, exact plate file `2dPhANbGVLXJHnrRvkVkWt` | 1 | 1 / 3 | tap tutorial, unified rack | `L01-TUTORIAL`; result metadata | 90 s |
| 1 / `level-02` | all `Customs2` layers 1–3 | 1 | 6 / 24 | Z drag rotation, 300 s nonterminal display | `L02-ROTATE-TUTORIAL`; result metadata | 120 s |
| 2 / `level-03` | `Customs3` layers 1–3, then 4–8 | 2 | 5/21 + 10/36 | phase dots, 300 s display | `L03-BOARD-A/B`; result metadata | 180 s |
| 3 / `level-04` | `Customs4` layer 1, then layers 2–4 | 2 | 4/12 + 9/36 | numeric lock 4 gates phase completion; 300 s display | `L04-BOARD`; result metadata | 180 s |
| 4 / `level-05` | `Customs5` layers 1–2, then 3–4 | 2 | 6/21 + 5/18 | rotation; zero lock enables rotation; 300 s display | `L05-BOARD-A/B`; result metadata | 210 s |
| 5 / `level-06` | all `Customs6` layers 1–4 | 1 | 13 / 48 | base loop | no board image; map metadata only | 180 s |
| 6 / `level-07` | all `Customs7` layers 1–6 | 1 | 18 / 69 | hard balance label | no board image; hard map metadata only | 210 s |
| 7 / `level-08` | all `Customs8` layers 1–8 | 1 | 24 / 93 | base loop | no board image; locked map metadata only | 240 s |
| 8 / `level-09` | explicit content-addressed `Customs2` reuse | 1 | 6 / 24 | rotation remix | no board image; locked map metadata only | 180 s |
| 9 / `level-10` | explicit content-addressed `Customs3` reuse | 1 | 15 / 57 | final hard remix | no supplied target | 210 s |
| **Total** | 10 explicit entries | 13 | **122 / 462** configured phase instances/holes | — | Levels 1–5 direct, 6–9 map-only, 10 none | **1,800 s** |

The configured total differs from the source census because Level 1 selects one
of four source plates and Levels 9/10 deliberately reuse source geometry in
new explicit entries. This is transparent project configuration, not a claim of
ten distinct source prefabs.

## Target-first versus source evidence

| Levels | Evidence-backed facts | Deliberate proposed changes / unresolved visual risk |
| --- | --- | --- |
| 1 | selected plate transform/archetype/hole anchors from `Customs1` | single-plate target selection, unified rack, English tutorial; exact target plate art still unresolved |
| 2 | full `Customs2` transforms/layers/holes | drag rotation, landscape HUD, unified rack and display timer |
| 3 | all `Customs3` source geometry, partitioned without duplication | two ordered phases and target state mapping |
| 4 | all `Customs4` source geometry, partitioned 12/36 holes | numeric lock and two-phase behavior |
| 5 | all `Customs5` source geometry, partitioned 21/18 holes | rotation, zero lock, two-phase behavior |
| 6–8 | full decoded source layouts | landscape/rack target family; no direct board images for validation |
| 9 | exact `Customs2` reuse | explicit product remix, not source modulo behavior |
| 10 | exact `Customs3` reuse | explicit product remix; no screenshot supplied |

The catalog can construct these semantic boards because every selected source
record, transform, archetype and hole anchor resolves by hash. It cannot by
itself close the target-only isolated resource/font/art gaps reported by QC.
Those remain later player-visible preflight blockers.

## Explicit Level 9/10 rule

`level-09` and `level-10` are independent objects with their own IDs,
revisions, view/control/balance/media settings and explicit source-layout
references. A resolver does not know or execute the original modulo formula.
Deleting either entry makes the corresponding index fail before interaction.

## Deterministic phase-inventory rule

Each entry declares `assignmentScope: per-phase` and one PRNG stream consumed
in configured phase order. A phase receives complete triples, shuffles only its
own inventory and assigns through its reverse hole traversal before the next
phase consumes the continuing stream. This is essential for Levels 3–5: the
superseded whole-level Level 3 seed-0 shuffle yields phase-1 counts
`2/4/6/5/4`, while the corrected validator checks all 13 phases × 3 declared
seeds have per-color counts divisible by three.

This check establishes triple-count compatibility only. It does not replace
the Stage 2 solver or approved legal replay required to prove coverage/order/
lock/rack action solvability.

## Duration status

The numbers are targets for protocol
`first-clear-interactive-to-terminal-v1`, not authored countdowns. Aggregate
acceptance is 27:00–33:00; each level median target is ±20%, using at least five
qualified players and the declared three-seed set. See
[BALANCING.md](BALANCING.md).

## Readiness

| Check | Stage 0 status |
| --- | --- |
| Exactly ten explicit schema-valid entries | PASS |
| Eight source evidence files resolve and match SHA/counts | PASS |
| All selections, archetypes, holes, camera/safe-area profiles, assets/audio/copy IDs, tutorial targets and phase/QC targets resolve logically | PASS |
| Phase totals positive and divisible by three | PASS |
| Per-phase color counts for 13 phases × 3 declared seeds | PASS — triple-count-compatible only |
| Expected durations sum to 1,800 | PASS |
| Screenshots/output excluded as construction data | PASS |
| Replacement Gate 0 developer approval | APPROVED |
| Target-only isolated Cocos resources/import settings | BLOCKED |
| Solver/replay proof for every level/seed | STAGE 2 REQUIRED — not implied by phase color counts |
| Cocos Browser Preview/Google Chrome fidelity and game-feel PASS | NOT STARTED |

Therefore this catalog is the approved, validated Gate 0 baseline. It is not a
claim that ten levels are already playable or visually accepted.
