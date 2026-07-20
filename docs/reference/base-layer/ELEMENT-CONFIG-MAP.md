# Base Layer element-to-configuration map

## Boundary

An “element” here means every object family required to execute or present the independent puzzle run in the supplied compiled build. Result screens, selector/progression, and portal widgets are listed at the boundary but are not Base Layer-owned. The source has no generic authored `LevelConfig`; its effective configuration is distributed across serialized prefabs and compiled constants. The Cocos port must normalize those inputs before implementation.

Provenance for all source rows is **inferred compiled-build static evidence**, strengthened where noted by **observed runtime evidence**. Asset UUIDs and pack indices are serialized identifiers, not names invented from screenshots.

## Source-backed Base Layer elements

| Element / multiplicity | Source object or prefab | Configuration that defines it | Runtime-owned state | Evidence / disposition |
| --- | --- | --- | --- | --- |
| Run controller / 1 | `C_GameScrew` on `GameScrewView`, asset 0, UUID `06rZ…` | `customsList`, three box refs, temp-box ref, progress/title refs, audio refs | current layout, counts, queues, reservations, terminal state | Core Base composition root; full serialized refs are in the main pack. |
| Level/layout root / 1 per run | `C_Customs`; `Customs1..8` | selected prefab UUID; root child order; layer roots; tutorial roots | active/fallen plate set; top layer; poll elapsed | Eight authored layouts only; see [LEVEL-EVIDENCE.md](LEVEL-EVIDENCE.md). |
| Layer node / 1..8 per layout | children below each `CustomsN` root | serialized sibling order/name and contained plate instances | active/static/dynamic state derived at runtime | Order establishes `curIndex`/coverage hierarchy. |
| Plate instance / 104 total authored | `C_Plate` on instances of plate prefabs | prefab UUID, parent layer/order, child order, position, quaternion, scale, hole capacity | remaining screws, rigid-body mode, collider group, transform after physics | Every instance and transform is enumerated in [source-layouts](source-layouts). |
| Three-hole plate, visual shape A | `Plate_3H_1`, asset 63, UUID `b4Bp8tLORLTofQnG0nO+J8` | three child holes, SpriteFrame/collider/rigid-body serialized by prefab | physics and screw occupancy | Reusable plate archetype. |
| Three-hole plate, visual shape B | `Plate_3H_2`, asset 81, UUID `e5mL2qnXlM+bH3Xu2sz89m` | three child holes and serialized component refs | same | Separate archetype; must not collapse with shape A. |
| Four-hole plate | `Plate_4H_1`, asset 56, UUID `a54lE2EwVPxI6mvN7mta4N` | four child holes and serialized component refs | same | Reusable plate archetype. |
| Five-hole plate | `Plate_5H_1`, asset 37, UUID `5aJgF++lNFHqN7+mISpMRi` | five child holes and serialized component refs | same | Reusable plate archetype. |
| Hole / one per plate capacity | `Hole`, asset 86, UUID `eeMv…`; `C_Hole` | local transform, plate index, Screw/SwitchFrame refs, collider | coverage counts keyed by higher layer, current screw presence | Tap acceptance/rejection owner. |
| Board screw / one per authored hole | `Screw1`, asset 65, UUID `b9FU…`; `C_Screw`, `C_SwitchFrame` | generated color ID 0..4; five ordered SpriteFrames | live/removed, enabled input, collision coverage | Color is run-generated in triples, not layout-authored. |
| Transient flying screw / pooled | same screw visual family, created by controller | start/destination coordinates; lift/rotation/speed/settle constants | tween phase and destination reservation | Visual transfer only; not an authored level element. |
| Active color target box / 3 | `C_Box` children of `GameScrewView` | x positions −178/0/178; three local holes at (−40,−26), (40,−26), (0,26); target color queue | active/color, occupied and reserved slots | First matching box receives screw; observed in Chrome. |
| Temporary fail tray / 1 | `C_SpBox` child of `GameScrewView` | five local holes at x −128/−64/0/64/128 | color per occupied slot plus reservations | Fifth committed screw with no reservation triggers fail. This source capacity is independently static/runtime backed. |
| Progress bar and label / 1 each | serialized refs on `GameScrewView` | total hole count; formula `1 - remaining/total`; label rounding formula | displayed percentage after full-box events | No per-screw progress update. |
| Level title / 1 | serialized label ref | displayed `levelIndex + 1`; source copy `Cấp độ : N` | none after initialization | Presentation input derives from selected config ID. |
| Board close action / 1 | `C_Game`/view serialized button | confirmation route and localized copy | paused/modal route | Opens exit confirmation; no level geometry. |
| Tutorial pointer / optional | root `GodFinger`; source tutorials in layouts 1, 3, 4 | tutorial node tree, visibility/touch behavior, transforms | hides on touch | Presence is layout-authored; there is no generic tutorial-step config in source. |
| Background audio source / 1 | serialized `cc.AudioSource` on game view | `bg` UUID, loop/play-on-load/preload true | playback cursor | Platform/audio service in port; gameplay depends only on cues. |
| Gameplay sound cues | `C_SoundManager` and seven supplied clips | semantic clip refs and sound enum | current playback | See [source-config-census.json](source-config-census.json) and [ASSET-AUDIT.md](ASSET-AUDIT.md). |
| Physics components | `cc.RigidBody`, colliders on plates/holes | serialized mass/damping/collider fields plus group/collision matrix | velocity, contacts, dynamic/static mode | Cocos 2 values are evidence; Cocos 3.8.8 behavior requires QC rather than direct component-copy assumptions. |

Pack asset names abbreviated with `…` are labels only; exact dependency UUIDs and per-instance `fileId`/prefab UUID data live in the machine-readable detail files. The complete media identifier mapping remains owned by [ASSET-AUDIT.md](ASSET-AUDIT.md), avoiding a conflicting second asset registry.

## Boundary elements outside the Base Layer

| Element | Owner in staged architecture | Source configuration/evidence |
| --- | --- | --- |
| Level selector, arrows, lock tooltip | Gearbox Preparation + level progression query | selector prefab; displayed browse range 1–51; stored highest-unlocked scalar |
| Pass/fail/exit screens | Gearbox Post | `WinView`, `FailedView`, `ExitView`, `FirstWinView`; source Vietnamese copy |
| First-clear X2 handoff | Gearbox Post / platform capability | `C_CustomsReward` table and external `C_GameEnd(2)`; no source wallet |
| Persistence | retention `level-progression` | localStorage key `C_Screw`; `parseInt(value)||0` |
| Portal auth/ranking/ads | optional platform integration | vendor modules; excluded from standalone baseline |

These boundary objects may consume the run's factual output, but they cannot mutate Base Layer state or provide ad-hoc geometry after the run starts.

## Portrait evidence boundary

`USER-PORTRAIT-001..011` visibly sample selectors for levels 3–5, gameplay states for levels 3–4, and first-clear results for levels 3–5. They reinforce the visible Vietnamese/cyan/glossy style, source-like five-color screw family, level/progress labels, close control, layered plate silhouettes, and first-clear `X2` presentation.

They do not add a Base element or configuration record. In particular:

- level 5 has no gameplay frame;
- level-4 gameplay frames clip the board;
- the level-3 84% frame contains browser chrome and no visible board;
- box contents, gray circles, percentages, and changed boards are visible states, not proof of routing, capacity, causality, transition order, or a progress formula;
- every image is Reference/QC-only and cannot be imported as art or traced into exact geometry.

The withdrawn supplement's former candidate-element map has been removed. No mechanic or UI element inferred only from that material is approved.

## Preliminary project-owned level-input boundary

The following is a safety boundary, not a frozen schema or approval of an exact catalog. Every playable entry eventually needs a validated immutable data object with:

1. stable identity and schema/revision information;
2. an approved board/layout reference or complete approved geometry, never pixels or prior output;
3. ordered source-equivalent layers/instances when a decoded source layout is used;
4. approved color-generation, destination, pass/fail, physics, tutorial, and presentation settings;
5. stable project-local media references;
6. validation for identity, known archetypes/assets, transforms, hole/count invariants, and independence from screenshots/runtime output;
7. factual run-output fields only; progression/reward decisions remain outside Base.

Direct intent is approximately ten config-loaded levels and approximately thirty minutes of first-clear play. Exact count, IDs, mapping, pacing, extra layouts, and any mechanic extension remain pending. The evidence boundary is in [LEVEL-EVIDENCE.md](LEVEL-EVIDENCE.md).

## Acceptance: `REF-ELEMENT-001`

Status: **PASS** when every source-backed Base element maps to serialized or compiled configuration, every runtime-only field is separated from authored input, all non-Base boundary elements have an owner, and portrait pixels remain visual/QC evidence rather than elements/config/assets. This document meets that condition for the corrected Stage 0 evidence set; it does not approve a project catalog.
