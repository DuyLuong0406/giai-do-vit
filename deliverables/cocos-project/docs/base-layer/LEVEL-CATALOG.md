# Giải Đố Vít — Ten-entry source-aligned catalog

## Identity and authority

The machine catalog is
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json),
validated by the closed schema at
[`config/level-config.schema.json`](config/level-config.schema.json).

- Catalog version: `2.0.0-gate0-candidate-source-aligned`.
- Status: `candidate-awaiting-gate0-approval`.
- Runtime approved: `false`.
- Canonical digest:
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`.
- Source authored content: 8 unique layouts, 104 plates, 393 holes, 131
  triples.
- Candidate configured content: 10 explicit boards, 132 plate occurrences,
  498 holes, 166 triples.

Corrected Gate 0 approves this exact identity as the Stage 1 design input at
commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`. That workflow decision does
not mutate the catalog's candidate status or grant runtime approval.

Every entry is exactly one complete source board. Missing data fails before
interaction; runtime formulas and generated defaults are forbidden.

## Exact entries

| Index / ID | Complete source board | Source SHA-256 | Layers | Plates | Holes | Triples | Provisional seconds |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 0 / `level-01` | `Customs1` | `d3f8bf9558c06f13e3aa30644adb3aed3e5f685ee744255783445da2e5e404ea` | 1 | 4 | 15 | 5 | 75 |
| 1 / `level-02` | `Customs2` | `5227e027d1950635faaa73ef373281bea3a631e5cba305a67b728a550429ea39` | 3 | 6 | 24 | 8 | 105 |
| 2 / `level-03` | `Customs3` | `aacae19f0a8f9da9819c1948514f810777e78a1b6463dbc2d66c104c9e51ab80` | 8 | 15 | 57 | 19 | 200 |
| 3 / `level-04` | `Customs4` | `ff889e188feecb5d41b15f43dbf90b0d22a43158387d62d715ce108b5eddb3bd` | 4 | 13 | 48 | 16 | 175 |
| 4 / `level-05` | `Customs5` | `b1b4ca25deca8e2d332bc4437723e6656109a318311ce0c2653ba348395f6078` | 4 | 11 | 39 | 13 | 150 |
| 5 / `level-06` | `Customs6` | `f99fe53f3047a423630f39ff83fd48ecbdbf8674e0b027b8363b1d1ecbed6526` | 4 | 13 | 48 | 16 | 175 |
| 6 / `level-07` | `Customs7` | `ded2c974899290509022d77bd644a159198c136bea99365475b69bee6b39e434` | 6 | 18 | 69 | 23 | 235 |
| 7 / `level-08` | `Customs8` | `de782372537908826d2088b3652a0d753818ba6f49a3d001e189a7bab5656483` | 8 | 24 | 93 | 31 | 310 |
| 8 / `level-09` | explicit repeat of `level-03` / `Customs3` | `aacae19f0a8f9da9819c1948514f810777e78a1b6463dbc2d66c104c9e51ab80` | 8 | 15 | 57 | 19 | 200 |
| 9 / `level-10` | explicit repeat of `level-04` / `Customs4` | `ff889e188feecb5d41b15f43dbf90b0d22a43158387d62d715ce108b5eddb3bd` | 4 | 13 | 48 | 16 | 175 |
| **Total** | **10 complete boards** | — | — | **132** | **498** | **166** | **1,800** |

The explicit repeats preserve the original post-Level-8 source sequence for the
first two additional displayed entries while still requiring exact authored
catalog objects. Deleting either object makes that index unavailable.

## Shared gameplay profile

Every entry references the same source-aligned rules:

- portrait 720×1280, Vietnamese, target 60 FPS;
- tap-only screw input and higher-layer coverage rejection;
- complete triples across the whole board using the five source colors;
- seeded Mulberry32 normalization, Fisher–Yates and reverse hole traversal;
- target queue emission on each color occurrence 1, 4, 7… in that traversal;
- first three queued colors initialize serialized boxes; replacements consume
  the remainder in the same order;
- three active target boxes with three slots each;
- one five-slot temporary tray with exclusive reservations;
- full-box progress, departure, replacement and compatible tray drain;
- source transfer/rejection motion plus full-box shake `[4,-8,4]` over
  `[.05,.1,.05]` s ×3, departure y 0→500/.3 s, .1 s wait, replacement
  y 500→0/.1 s and .1 s activation;
- exact ordered Base cue set `background`, `booster-collect`, `fly-back`,
  `treasure-click`, `ban`; win/lose remain Post-owned;
- source plate visibility/dynamic/cleanup lifecycle;
- factual Base terminal output with result presentation delegated to Post.

## Tutorial mapping

`Customs1`, `Customs3` and `Customs4` contain a source `GodFinger` root. Their
direct entries and explicit repeats preserve it. Other entries use the explicit
no-tutorial profile. No new instruction copy is added.

## External quality mapping

Quality IDs are intentionally absent from runtime config. Reviewers correlate
them separately:

| Candidate entry | External visible evidence | Boundary |
| --- | --- | --- |
| Levels 1–2 | original runtime clean-board and generic gameplay checkpoints | source behavior/composition only |
| Level 3 | partial portrait gameplay 0%, 31% and 84% samples | incomplete board states; browser controls in one image |
| Level 4 | partial portrait gameplay 0% and 68% samples | clipped/occluded board; no causal trace |
| Level 5 | selector and first-clear result only | no gameplay image |
| Levels 6–10 | no portrait gameplay samples | later owner-approved targets required |

Selector/result images do not prove catalog mapping, reward, persistence or
navigation. First-clear `X2` and result presentation are Post-owned.

## Duration disposition

The 1,800-second sum is a planning hypothesis, not measured acceptance and not
an in-game time limit. Product acceptance requires the later five-qualified-
player × three-seed protocol and an aggregate result within 27–33 minutes.

## Readiness

| Check | Current result |
| --- | --- |
| Closed AJV schema and unknown-field rejection | PASS |
| Exact ten IDs/indices/source mappings/hashes/counts | PASS |
| Exact Level 9=`Customs3`, Level 10=`Customs4` repeats | PASS |
| Source and configured totals | PASS |
| Full-board-only geometry | PASS |
| Seeded construction for ten boards × three seeds | PASS — 30 board and 30 derived target-queue checks; inventory only |
| Exact asset/audio identities, owners and five-cue Base set | PASS |
| Semantic corruption probes | PASS — 4 fail-closed mutations rejected |
| Forbidden construction sources and unapproved runtime paths | PASS |
| Measured solvability, duration, Cocos resources and visual feel | NOT STARTED |
| Corrected Gate 0 workflow approval | PASS — exact baseline enables Stage 1 contract refreeze only |
| Base Stage 1 contract parity | PASS — focused v2/revision-3 contract tests |
| Gate 1 / Stage 2 / runtime approval | CLOSED |

Therefore the catalog is approved as the exact Stage 1 design input while
remaining candidate authoring data, not a runtime catalog.
