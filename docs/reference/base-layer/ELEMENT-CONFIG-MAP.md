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
| Temporary fail tray / 1 | `C_SpBox` child of `GameScrewView` | five local holes at x −128/−64/0/64/128 | color per occupied slot plus reservations | Fifth committed screw with no reservation triggers fail. Source capacity is five, not target screenshot's seven visible sockets. |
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

## Target-only candidate elements, not backed by the supplied source

The following appear in the 2026-07-20 screenshots and are **developer-supplied intended design**, not source-derived config:

| Candidate element | Target evidence | Source comparison | Required decision/config ownership |
| --- | --- | --- | --- |
| Countdown timer | targets 03, 05, 06, 08, 10, 11 | no run countdown; `_timer=1` is internal plate polling | Explicit level/global rule plus timeout outcome; project-owned. |
| Coin balance and +50 reward | gameplay/result targets | source has no wallet and uses first-clear X2 handoff | Retention/economy contract; never Base output mutation. |
| Drag-to-rotate board | target 03 and changed level-5 orientation | source has no rotation input; all 104 authored instances have 0° Z rotation | Explicit rotation control/rules in level config and Base mechanics if approved. |
| Seven-socket rack and two lock icons | gameplay targets | source temp tray has five playable slots; target boxes are separate 3×3 objects | Define whether sockets are fail buffer, storage, unlock milestones, or decoration. |
| Lock/key box with numeric state | targets 08 and 10 | no lock/key class, prefab, or rule | New typed obstacle config and mechanic. |
| Two-step/sublevel indicator | targets 05, 06, 08, 10, 11 | source level is one prefab/run, no phase list | New ordered phase config; completion/transition rule required. |
| Progression map, hard tag, energy, shop | target 15 | source has scalar selector only | New independent retention features or presentation; not Base level geometry. |
| `Epic!`, emoji reaction, +50 result | result targets | source uses supplied result panels and first-clear X2 | Gearbox Post presentation/economy decision. |

No candidate may be implemented merely by visually tracing a screenshot. It needs an approved typed setting and acceptance rule.

## Minimum project-owned `LevelDefinition` needed to load a level

This is a normalization requirement, not a claim that the compiled source contained this schema. Each of the requested ten levels must be a validated data object containing at least:

1. identity/version: stable `levelId`, display number, schema version;
2. pacing: expected first-clear duration and optional approved timer/timeout rule;
3. board coordinate/camera profile;
4. ordered phases (one phase if no multi-step mechanic);
5. per phase, ordered layers and every plate instance: stable instance ID, archetype ID, transform, sibling order;
6. each plate archetype's exact ordered hole anchors/capacity and physics/collider profile;
7. color-generation policy: five-color palette, triple grouping, random/seed policy or explicit assignment;
8. destination rules: active target box count/capacity and temporary tray capacity;
9. obstacle records such as locks/keys/rotation, only when the corresponding mechanic is approved;
10. tutorial steps and UI target flags;
11. pass/fail rules and factual result fields;
12. asset/audio references by stable project IDs;
13. validation invariants: unique IDs, known archetypes/assets, valid transforms, holes divisible by three under triple grouping, solvable state, and no screenshot/output dependency.

The detailed authoring contract and ten-level evidence boundary are in [LEVEL-EVIDENCE.md](LEVEL-EVIDENCE.md).

## Acceptance: `REF-ELEMENT-001`

Status: **PASS** when every source-backed Base element maps to serialized or compiled configuration, every runtime-only field is separated from authored input, all non-Base boundary elements have an owner, and every screenshot-only element is marked as intended design requiring explicit project config. This document meets that condition for the corrected Stage 0 evidence set.
