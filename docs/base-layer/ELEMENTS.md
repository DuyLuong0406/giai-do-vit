# Giải Đố Vít — Base Layer element/config map

## Mapping rule

Every executable Base element must resolve from the approved packaged
`LevelDefinition` or a declared Base registry/profile. The final column lists
state created only during a run. If an object has no authoritative config path,
it cannot be silently instantiated as gameplay.

## Base-owned elements

| Element kind / multiplicity | Config object and authoritative path | Cocos projection / identity | Runtime-only state |
| --- | --- | --- | --- |
| Catalog repository / 1 injected | top-level `authorityPolicy`, `configVersion`, `levels[]` | `LevelCatalogRepository` adapter; packaged project asset in Stage 2 | active catalog digest/cache; never a global locator |
| Level root / 1 | `levels[levelIndex]`, especially `levelId`, `revision`, `view` | one Base run root | lifecycle, active phase, terminal guard |
| Camera/board root / 1 | `view.cameraProfileId`, `boardOrigin`, `boardScale`, `orientation` → `registries.cameraProfiles[]`; `view.safeAreaProfile` → `registries.safeAreaProfiles[]` | Canvas/camera/board transform | resolved viewport projection; pointer state |
| Phase root / 1 active | `phases[].id/order/geometry/completion` | one phase container instantiated from the resolved snapshot | current/complete/disposing state |
| Source-layout import / Stage 0 only | `registries.sourceLayouts[]` path/hash/counts | authoring resolver input; **not a shipping runtime dependency** | none |
| Layer / 1..N per phase | resolved `geometry.selection` plus source `parentLayerName/parentLayerOrder` | ordered Cocos node/coverage stratum | visibility, dynamic/static status, contact set |
| Plate instance / configured | resolved source plate record: `fileId`, layer/order, transform, prefab UUID → archetype | prefab instance with stable derived ID `level/phase/layer/order/fileId` | remaining screws, body mode, velocity, fallen/removed flag |
| Plate archetype / 4 shared | `registries.plateArchetypes[]` | `plate-3h-a`, `plate-3h-b`, `plate-4h-a`, `plate-5h-a` | none; immutable definition |
| Hole / 3–5 per archetype | `plateArchetypes[].holeAnchors[]` | child interaction anchor and collider | coverage counts, screw identity/presence, enabled flag |
| Screw / one per selected hole | `levels[].screws` (`per-phase` scope, phase-local shuffle, single-stream phase order) + palette registry + `RunInput.randomSeed` | supplied five-frame source screw family | assigned color, present/removed/reserved/transfer state and phase-local assignment trace |
| Flying screw / pooled | transfer values in `registries.physicsProfiles[].settings.transfer` | transient sprite using screw asset | route phase, local/world positions, scale/angle, destination reservation |
| Covered-tap feedback | collider/layer order + `coveredRejection` profile + `audio.ban` | shake tween/audio cue | transient feedback trace only; no puzzle mutation |
| Unified rack / 1 | `levels[].destinations.rack`, asset `ui.rack-seven-slot` | seven-position row | per-slot empty/reserved/committed/color; compacting flag |
| Playable rack slot / 5 | `rack.playableCapacity`, insertion/removal/failure rules | interactive destination anchors | reservation/commit/color |
| Locked rack slot / 2 | `rack.lockedSlotCount`, `showRackLocks` | lock presentation on positions 6–7 | visual state only in this ten-level proposal; not unlockable storage |
| Match transaction / 0..1 | `screws.matchSize`, `rack.matchRemoval` | VFX/animation adapter later | selected color/slot IDs, commit/removal/compaction state |
| Board rotation control / optional | `levels[].rotation` | board drag input adapter | active pointer, current angle, pending coverage refresh |
| Numeric lock / 0..N | `levels[].numericLocks[]`, asset `ui.numeric-lock` | count label/lock node bound to a typed effect | current count, unlocked/effect-applied flags |
| Tutorial step/pointer / optional | `levels[].tutorialSteps[]`, `registries.copyRefs[]`, asset `ui.tutorial-pointer` | copy/pointer overlay targeting a resolved selected-hole or enabled board-rotation-control ref | current step, shown/dismissed state |
| Phase dots / optional | `phases[]`, `presentation.showPhaseDots`, asset `ui.phase-dots` | one dot per phase | completed/current phase projection |
| Level title/copy / 1 | `displayNumber`, `presentation.gameplayCopyKeys` → `registries.copyRefs[]` | localized labels with declared English defaults | rendered text only |
| Display timer / optional | `levels[].timer` | HUD label | remaining display time; no terminal authority |
| Restart action / optional visible | `presentation.showRestart` | Base restart request adapter | request/disabled state; creates a fresh run via owner flow, never mutates config |
| Progress facts / 1 | phase and screw counts; no image-derived values | phase dots/count/debug projection | completed phases, removed/remaining counts |
| Gameplay HUD / 1 | `view`, `presentation`, `timer`; asset `ui.gameplay-hud` | target-first landscape HUD | labels/input enabled state |
| Physics body/colliders | archetype profile refs → physics/collider registries | Cocos 3.8.8 bodies/colliders ported semantically | contacts, velocities, body modes |
| Gameplay audio cues | `media.audioCueIds[]` → `registries.audioRefs[]` | injected audio service using approved clips | playback handles/cursors; not authoritative game state |
| Base terminal snapshot / at most 1 | `terminals` and factual output requirements | no required result-screen node | immutable factual counters/outcome after settlement |

Plate and hole details are sufficient to construct a snapshot: all 104 decoded
source plate records preserve transform/layer/order, and the four archetypes
preserve exact ordered local hole anchors. A phase resolves a named subset and
copies the complete data into its project-owned snapshot. No pixel coordinate
or prior scene state is consulted.

## Source elements deliberately superseded

| Source element | Source config | Replacement Gate 0 disposition |
| --- | --- | --- |
| Three active target boxes × three slots | compiled `GameScrewView`, `C_Box` | Recorded as `legacyTargetBoxes { enabled:false, sourceCount:3, sourceSlotsPerBox:3 }`; replaced by unified rack proposal. |
| Separate five-slot temporary tray | compiled `C_SpBox` | Its five-slot failure pressure is retained as five playable positions inside the seven-position target rack. |
| Single prefab/run with no phase list | `Customs1..8` | Explicit phase arrays select complete or disjoint source geometry. |
| Tap-only board at zero authored Z rotation | source layout data | Retained when rotation is disabled; Levels 2, 5 and 9 explicitly enable proposed rotation. |
| Vietnamese source gameplay labels | serialized UI/runtime capture | English target copy is proposed through localization keys; font/resource mapping remains blocked. |

These are deliberate project changes pending approval, not claims that the
compiled build behaved this way.

## Elements outside Base ownership

| Visible element | Owning boundary | Why it is not a level element |
| --- | --- | --- |
| `Epic!`, emoji reaction, rays and result button | Gearbox Post/presentation | Interprets factual terminal output after Base ends. |
| `+50`, coin total/wallet | retention/economy + Post | A reward decision/state mutation cannot be a Base fact or level config side effect. |
| Progression map nodes/paths and `PLAY` | Gearbox Preparation + level progression | Selects an unlocked index before Base; cannot inject geometry. |
| Energy header | independent retention feature if approved | Private meta-game state, not run-local puzzle state. |
| Shop and bottom navigation | independent retention/presentation | Outside the puzzle run. |
| `HARD` map badge | progression/presentation; Base only exposes difficulty config for QC | Map status is not a gameplay object. |
| Milestone locks 5/8/11/19 below the rack | unresolved retention/booster UI | They are visible target evidence only; no executable Base meaning is approved. |
| Coin/energy/settings top bar | top-level UI/retention | Never read by the Base builder. |

`QC targetIds` may correlate these end-to-end checkpoints with a level, but the
builder ignores them. That metadata does not transfer ownership.

## Resource readiness

Source plate/screw/audio identities are mapped, but their Cocos 3.8.8 runtime
paths still require Stage 2 porting. The seven-slot rack, target HUD, numeric
lock and phase dots are `target-resource-blocked` per the independent Resource
Report. A schema-valid config therefore proves design completeness and reference
resolution—not that player-visible implementation preflight has passed.
