# Level evidence and config-loading contract

## Answer in one line

The supplied compiled source contains **8 authored board layouts**, then repeats layouts 2–8 forever; the reopened project brief requests **10 deliberately authored/configured levels** totaling roughly **30 minutes**. The extra two levels and all target-only mechanics are new project design, not hidden source data.

## Source-authored level catalog

The counts below were decoded from immutable serialized prefabs. Every plate instance—including prefab UUID, `fileId`, parent layer, sibling order, hole capacity, position, quaternion, Z rotation, and scale—is in the linked JSON. Provenance is **inferred compiled serialized-build evidence**.

| Source display level | Prefab / asset index / UUID | Layers | Plate mix (3H / 4H / 5H) | Plates | Holes | Color triples | Tutorial root | Exact instance record |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 1 | `Customs1` / 20 / `31RMqE8m1NHa0Eo4+nuprt` | 1 | 2 / 1 / 1 | 4 | 15 | 5 | `GodFinger` | [level-01.json](source-layouts/level-01.json) |
| 2 | `Customs2` / 28 / `45u5pBrddOI4gvVb7J2zzx` | 3 | 1 / 4 / 1 | 6 | 24 | 8 | none | [level-02.json](source-layouts/level-02.json) |
| 3 | `Customs3` / 80 / `e3UhacjMRKN7qEEJyHNdk6` | 8 | 7 / 4 / 4 | 15 | 57 | 19 | `GodFinger` | [level-03.json](source-layouts/level-03.json) |
| 4 | `Customs4` / 68 / `bbAvs1mflBha4SJJ0I4Rf2` | 4 | 7 / 3 / 3 | 13 | 48 | 16 | `GodFinger` | [level-04.json](source-layouts/level-04.json) |
| 5 | `Customs5` / 11 / `239AZhUpNFWLwYLK2F5ORI` | 4 | 7 / 2 / 2 | 11 | 39 | 13 | none | [level-05.json](source-layouts/level-05.json) |
| 6 | `Customs6` / 64 / `b7cVqeTypD85NHOVpHuUuv` | 4 | 7 / 3 / 3 | 13 | 48 | 16 | none | [level-06.json](source-layouts/level-06.json) |
| 7 | `Customs7` / 26 / `40MZL7QdNMAIyWtuCqKHR2` | 6 | 7 / 7 / 4 | 18 | 69 | 23 | none | [level-07.json](source-layouts/level-07.json) |
| 8 | `Customs8` / 44 / `6fdct4bNJBlKoDIRez0koz` | 8 | 10 / 7 / 7 | 24 | 93 | 31 | none | [level-08.json](source-layouts/level-08.json) |
| **Total** | 8 authored prefabs | — | — | **104** | **393** | **131** | — | [source-layout-census.json](source-layout-census.json) |

All 104 authored plate instances have serialized Z rotation 0°. The source has no authored per-level countdown, coin reward, difficulty tag, lock/key rule, drag-rotation rule, or ordered sublevel/phase list.

## Source runtime selection after level 8

The compiled selection formula is:

```text
levelIndex 0..7  -> Customs1..Customs8
levelIndex > 7   -> customsList[levelIndex % (customsList.length - 1) + 1]
```

Consequently displayed levels 9, 10, 11, … use `Customs2`, `Customs3`, `Customs4`, … and cycle through `Customs2..Customs8`; `Customs1` never repeats. This means the original selector can display more levels, but it does **not** mean the package contains more than eight authored layouts.

## Requested ten-level / thirty-minute product scope

The developer's 2026-07-20 instruction is **developer-supplied intended design**:

- ship approximately ten levels;
- target approximately thirty minutes of first-clear play;
- load every level from configuration;
- use the supplied screenshots as output targets.

Normalizing that intent gives a target average of roughly three minutes per first clear, but this is a planning budget, not source evidence and not an automatic 180-second timer. Effective duration must be measured through playtests; timeout mechanics exist only if explicitly approved and configured.

The project therefore needs ten stable entries, `level-01` through `level-10`. Reusing the eight decoded source layouts is allowed evidence-backed input, but entries 9 and 10 cannot silently use the source's repeat formula if “ten authored levels” is intended. Their layout/mechanics must be approved and authored as explicit config. No screenshot shows a complete board for levels 6–10, and there is no visual target for level 10.

## Target screenshot coverage and limits

The exact target artifact manifest is [targets-20260720/manifest.json](../evidence/targets-20260720/manifest.json). It records 15 files (13 unique hashes); screenshots 12–14 are byte-identical and intentionally retained as three provider artifacts.

| Intended checkpoint | Target IDs | What it can verify | What it cannot define |
| --- | --- | --- | --- |
| Level 1 tutorial/result | 01–02 | composition, copy, wooden single-plate silhouette, result style | exact anchors, collision, solver, reward persistence |
| Level 2 rotate tutorial/result | 03–04 | desired rotate gesture presentation, timer/coin HUD, result style | rotation rule/limits, geometry coordinates, timeout result |
| Level 3 two states/result | 05–07 | intended two-step indicator and two visible board states | whether states are phases, transitions, complete object list |
| Level 4 state/result | 08–09 | linked colored plates and numbered lock-box appearance | lock semantics, key source, solvability |
| Level 5 two states/result | 10–14 | pyramid/bar silhouettes, changed orientation, result | authoritative transforms, rotation controls, phase transition |
| Progression nodes 6–9 | 15 | intended map/HUD/shop/start presentation and hard marker | board layouts for 6–9, level 10, energy/economy rules |

Pixels are never transformed into `LevelDefinition`. They are QC comparisons after an approved config has been loaded in Cocos Browser Preview.

## Source-versus-target conflicts that affect level config

| Area | Supplied source | New target | Required Gate 0 disposition |
| --- | --- | --- | --- |
| Level 1 | 4 plates / 15 holes | one visible wooden plate / three blue screws | deliberate replacement or separate product/version; cannot call both exact |
| Level 2 | 6 plates / 24 holes; tap-only | target says `Drag to rotate` | approve a new rotation mechanic/config or reject target mechanic |
| Level 3 | one 15-plate / 57-hole prefab | two visibly different step states | approve ordered phases and transition rule or treat one as non-authoritative mockup |
| Level 4 | 13 plates / 48 holes; no locks | numbered lock box | approve typed lock obstacle/rule |
| Level 5 | 11 plates / 39 holes; no rotate/lock | pyramid, rotating bar, lock box, two steps | approve new geometry/mechanics and provide complete config |
| Tray | five gameplay temp slots + separate 3×3 target boxes | seven visible rack sockets + two locks | define gameplay role/capacity; appearance alone is insufficient |
| Results | first-clear X2 external handoff; no wallet | `Epic!` emoji and +50 coin | approve Gearbox/economy design; not level output data |
| Progression | scalar unlock and arrow selector | map, energy, shop, hard tag | independent retention scope/config, not Base level config |

The full conflict register is [CONFLICTS.md](../CONFLICTS.md).

## Canonical settings required for one Cocos level

The future project-owned schema must be typed and versioned. These fields are the minimum acceptance contract; exact type names may be refined in the Stage 1 data docs.

| Group | Required setting | Rule |
| --- | --- | --- |
| Identity | `schemaVersion`, `levelId`, `displayNumber`, optional `revision` | Stable, unique, independent from array position. |
| Pacing | `expectedFirstClearSeconds`; optional `timer` | Sum/median of measured first clears supports ~30 min total. `timer` is explicit `{enabled, durationSeconds, timeoutOutcome}`—never inferred from a screenshot. |
| View | board origin/scale/camera profile and safe-area/UI profile | Must render deterministically at target viewport. |
| Phase order | non-empty `phases[]` with stable IDs | One phase for source-style layouts; multiple only with an approved transition. |
| Layer order | each phase's ordered `layers[]` | Explicit coverage/physics hierarchy. |
| Plate instances | stable instance ID, approved `plateArchetypeId`, parent layer, sibling order, position, quaternion/angle, scale | No coordinates may come from captured pixels or previous run output. |
| Plate archetypes | exact ordered hole anchors/capacity, SpriteFrame, collider, rigid-body/physics profile | Referenced by stable ID; known asset/archetype only. |
| Screw colors | palette IDs plus generation policy/seed policy or explicit assignment | Under source triple grouping, total holes must be divisible by 3 and generated groups must remain solvable. |
| Destinations | target-box count/capacity/order and temporary-tray capacity/order | Source defaults are 3×3 and 5; target changes require approval. |
| Obstacles/controls | typed records for rotation, lock/key, blockers, etc. | Omit when unused; unknown mechanic IDs fail validation. |
| Tutorial | ordered trigger/action/target steps | Stable element IDs only; screenshot gestures are validation targets, not executable definitions. |
| Terminals | explicit pass/fail/cancel criteria and allowed factual `RunOutput` fields | Base output reports facts; no economy grants or next-level construction. |
| Media | stable sprite/audio/VFX IDs | Must resolve inside the independent game project; no framework checkout link. |
| QC | target IDs and scenario setup | Links to target evidence; never embeds target-derived geometry. |

### Required loading sequence

```text
Preparation selects levelId
  -> LevelCatalog resolves immutable LevelDefinition
  -> validator rejects unknown/invalid/unsolvable data
  -> Base Layer receives a defensive immutable snapshot
  -> run executes and emits factual RunOutput
  -> Post interprets output; it cannot rewrite the loaded definition
```

Fallback to a generated board, repeated source prefab, screenshot parser, scene-output capture, or previous `RunOutput` is forbidden when an entry is missing. Loading must fail explicitly with a typed invalid-level result before gameplay starts.

## Ten-entry readiness matrix

| Project entry | Source layout available | Board visual target | Config readiness at corrected Stage 0 |
| --- | --- | --- | --- |
| 1 | `Customs1` | yes, but conflicts strongly | evidence available; deliberate design choice required |
| 2 | `Customs2` | yes, adds rotation | evidence available; new mechanic decision required |
| 3 | `Customs3` | two target states, incompatible with one source prefab | phase/transition decision required |
| 4 | `Customs4` | yes, adds lock | lock mechanic/config required |
| 5 | `Customs5` | two target states, adds rotate/lock | new geometry/mechanics/config required |
| 6 | `Customs6` | no board target; map node only | source geometry may be ported if approved |
| 7 | `Customs7` | no board target; map marks hard | source geometry plus difficulty/presentation decision |
| 8 | `Customs8` | no board target; locked map node | source geometry may be ported if approved |
| 9 | source runtime repeats `Customs2` | no board target; locked map node | must be explicitly authored/approved; no implicit modulo fallback |
| 10 | source runtime repeats `Customs3` | none | must be explicitly authored/approved; evidence gap |

No Stage 1 claim may mark all ten entries ready until the project-owned catalog supplies validated level 9 and 10 definitions and resolves target conflicts for levels 1–5.

## Acceptance: `REF-LEVEL-001`

Status: **PASS for reference ownership.** The source count, exact eight layout configurations, repeat rule, requested ten-level delta, thirty-minute planning boundary, per-level required settings, target coverage, and missing level 9/10 evidence are explicit. Project completion remains pending replacement Gate 0 decisions and later config authoring/testing.
