# Base Layer balancing evidence

## Fixed surfaces

| ID | Value | Meaning | Provenance / anchor | Runtime status |
| --- | --- | --- | --- | --- |
| `REF-BAL-001` | 720×1280 portrait | design canvas | inferred, serialized scene + settings | observed across full-viewport Chrome captures |
| `REF-BAL-002` | 60 FPS | boot target | inferred, `main.80791.js -> option.frameRate` | configured value only; effective FPS not measured |
| `REF-BAL-003` | 5 colors | enum 0 yellow, 1 green, 2 pink, 3 orange, 4 brown | inferred, `C_Config.C_ScrewColorEnum` + packed `C_SwitchFrame.fames` | serialized order plus rendered appearance observed |
| `REF-BAL-004` | 3 target boxes × 3 slots | active sorting capacity | inferred, `GameScrewView` prefab + `C_Box` | observed in clean boards and box traces |
| `REF-BAL-005` | 5 temporary slots | fail buffer capacity | inferred, `GameScrewView` prefab + `C_SpBox` | observed; sequential fifth-screw failure captured |
| `REF-BAL-006` | 2400 design units/s | screw translation speed after lift | inferred, `moveToTarget: distance/2400` | motion windows sampled; speed not independently measured |
| `REF-BAL-007` | 0.4 s lift/rotate + 0.2 s settle | transfer fixed timing | inferred, `moveToTarget` | representative frames captured; no formal tolerance/easing measurement |
| `REF-BAL-008` | 0.6 s shake + 0.3 s exit + 0.1 s delay | completed-box animation | inferred, `C_Box.addScrew` | representative windows captured; constants remain static-only |
| `REF-BAL-009` | 0.1 s enter + 0.1 s activation delay | replacement-box entry | inferred, `C_Box.initBox` | replacement observed; activation delay not instrumented |
| `REF-BAL-010` | visible >= top−3; dynamic >= top−1 | plate window/physics threshold | inferred, `C_Customs.checkPlate` | level 2 ordering observed; threshold/physics route not isolated |
| `REF-BAL-011` | y < −900, poll 1 s | fallen plate removal | inferred, `C_Plate.checkPos`, `C_Customs.update` | not runtime-measured |

## Authored level layouts

Counts derive from the eight serialized prefab compositions. `Triples = holes / 3` is the number of queued color-box completions. Layout selection repeats per `REF-MEC-001` after level 8. The exact pack anchor and extraction command are in [EXTRACTION-NOTES.md](../product/EXTRACTION-NOTES.md#eight-authored-layout-counts).

| Display level/layout | Layers | Plates (3-hole / 4-hole / 5-hole) | Total plates | Holes | Triples |
| --- | ---: | --- | ---: | ---: | ---: |
| 1 / `Customs1` | 1 | 2 / 1 / 1 | 4 | 15 | 5 |
| 2 / `Customs2` | 3 | 1 / 4 / 1 | 6 | 24 | 8 |
| 3 / `Customs3` | 8 | 7 / 4 / 4 | 15 | 57 | 19 |
| 4 / `Customs4` | 4 | 7 / 3 / 3 | 13 | 48 | 16 |
| 5 / `Customs5` | 4 | 7 / 2 / 2 | 11 | 39 | 13 |
| 6 / `Customs6` | 4 | 7 / 3 / 3 | 13 | 48 | 16 |
| 7 / `Customs7` | 6 | 7 / 7 / 4 | 18 | 69 | 23 |
| 8 / `Customs8` | 8 | 10 / 7 / 7 | 24 | 93 | 31 |

Provenance: `inferred (compiled serialized build)`, pack `0fbac74ab.25e1b.json@02784ae2…`, high confidence. Levels 1 and 2 geometry/z-order have representative original-build Chrome captures. The separately supplied portrait frames labeled levels 3–4 are incomplete visual/QC samples and do not prove that their boards map to `Customs3/4`; effective difficulty remains unmeasured.

## Random distribution

Each triple independently chooses one of five colors with nominal probability 1/5, then all individual screws are shuffled. For `n` triples, expected triple count per color is `n/5`; duplicate colors are allowed. This is a static algorithm statement, not measured fairness. Required closure for a distribution estimate: at least 30 fresh runs per layout with counts and solvability traces.

## Progress rounding

Displayed progress after a colored box clears is:

`100 - ceil(remaining / total * 100)` percent.

The bar stores `1 - remaining / total`. There is no per-screw progress update; only completed color boxes reduce remaining by three. Runtime shows 20/40/60/75/80/100% states across captured flows, consistent with layout-dependent triple counts.

## Runtime observation windows

| Scenario | Source-reported samples (ms) | Interpretation limit |
| --- | --- | --- |
| matching screw | 462, 619, 759, 961, 1268 | visible windows only; late duplicates prove settle, not distinct phases |
| covered rejection | 311, 404, 531, 670, 811, 983, 1248 | shake then stable return; no displacement/timing tolerance |
| nonmatching tray | 480, 700, 994, 1397 | arrival windows; several byte-identical frames |
| box completion | 466, 622, 827, 1029, 1264, 1513, 1842 | flight/full/shake/departure windows; not an easing curve |

The capture is one run and cannot establish fairness, effective FPS or acceptable timing variance.

## Level 2 exact structure

`Customs2` has three layers: yellow `Plate_5H` cross at `(0,0)`; cyan `Plate_4H` plates at NW/NE/SE/SW `(-160,160)`, `(160,160)`, `(160,-160)`, `(-160,-160)`; pink `Plate_3H` heart at `(0,0)`. Heart screws are initially free. Heart removal frees four inner cyan screws and cross H5. Removing cyan SW/NW/NE/SE frees cross H1/H2/H3/H4 respectively.

Full block mapping and the prefab-instance transform warning are in [RUNTIME-EVIDENCE.md](../product/RUNTIME-EVIDENCE.md#level-2-layout-reconciliation). Source prefab root positions are not instance positions; `Customs2` instances without `_trs` use `(0,0)`.

## Corrected level-scope boundary — 2026-07-20

The table above is the complete source-authored layout set: eight prefabs, 104 plates, 393 holes. Direct product intent is approximately ten config-loaded levels and approximately thirty minutes of first-clear play. It is not evidence for exactly two more layouts, a per-level duration, a countdown, an exact catalog, or a finite terminal rule. Exact per-instance source transforms and the unresolved project config boundary are in [LEVEL-EVIDENCE.md](LEVEL-EVIDENCE.md).
