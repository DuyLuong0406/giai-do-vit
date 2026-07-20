# Giải Đố Vít — Base Layer configuration census

## Purpose

This is the project-owned answer to “what configuration exists and which part
constructs a level?” It complements, and does not relabel, the immutable source
census in
[`docs/reference/base-layer/CONFIG-CENSUS.md`](../reference/base-layer/CONFIG-CENSUS.md).

The source package has distributed Cocos 2 serialized/compiled settings and
eight layouts. The approved replacement design normalizes them plus explicit
target-first changes into one Base catalog. Runtime state and output are not configuration.

The later provider ZIP was revalidated as **99/99 byte-identical** to the
canonical `inputs/game-reference` payload. It strengthens provenance but adds
no config, layout, asset, or runtime delta, so this census and catalog require
rehydration rather than invalidation. See the
[provider archive verification](../reference/evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md).

## Authority precedence

1. Approved, packaged project-owned Base catalog snapshot.
2. Project registries/profiles referenced by that snapshot.
3. Content-addressed source evidence during Stage 0 authoring/import only.
4. Immutable `RunInput` for exact index and deterministic seed.
5. Runtime state and factual output, which have **zero** authoring precedence.
6. Screenshots/QC targets, which have **zero** construction precedence.

## Complete project configuration surface

| Surface | Machine path | Values/disposition |
| --- | --- | --- |
| Catalog identity/version | `schemaVersion`, `catalogId`, `configVersion`, `status` | Schema 1; `giai-do-vit.base-levels`; approved replacement Gate 0 baseline used by the active Stage 1 Base contract. |
| Data-source policy | `authorityPolicy` | exact index; missing/invalid hard-fail; screenshot/OCR/capture/output/modulo/generation forbidden. |
| Source geometry registry | `registries.sourceLayouts[]` | Eight decoded layouts with path/hash/layer/plate/hole counts; authoring import only. |
| Plate archetypes | `registries.plateArchetypes[]` | Four IDs, source asset/UUID, runtime prefab ID, physics/collider refs, exact ordered hole anchors/capacity. |
| Color palette | `registries.palette[]` | Source enum 0..4: yellow, green, pink, orange, brown. |
| Camera/view | `registries.cameraProfiles[]`, `levels[].view` | Proposed 960×540 landscape, target 60 FPS, center origin and finite per-level scale. |
| Safe area | `registries.safeAreaProfiles[]`, `levels[].view.safeAreaProfile` | Typed landscape-centered uniform-scale/letterbox policy; Stage 2 viewport verification required. |
| Copy/localization | `registries.copyRefs[]`, presentation/tutorial copy keys | `Level {displayNumber}`, `Match 3 Colors`, `Drag to rotate`; English defaults with intended-design provenance and Stage 2 localization readiness. |
| Physics | `registries.physicsProfiles[]` | source-compatible visibility/dynamic offsets, 1 s poll, Y −900 removal, transfer and rejection timing. |
| Collision | `registries.colliderProfiles[]` | higher-layer positive contact blocks; source alternating groups; Cocos 3 semantic port required. |
| Assets | `registries.assetRefs[]`, `levels[].media.assetIds` | Four plate prefabs, source screw family and target-first rack/HUD/tutorial/lock/phase-dot logical IDs with readiness. |
| Audio | `registries.audioRefs[]`, `levels[].media.audioCueIds` | Seven full source UUID/duration/path mappings; physical Stage 2 port required. |
| Catalog balance | `balance` | 1,800 s total, 1,620–1,980 aggregate band, per-level ±20%, five-player/three-seed protocol. |
| Level identity/provenance | `levels[].levelIndex/id/displayNumber/revision/provenance` | Exactly ten unique contiguous entries and explicit evidence/change labels. |
| QC correlation | `levels[].qc` | Target checkpoint IDs/coverage, metadata-only; ignored by builder. |
| Phase/sublevel order | `levels[].phases[]` | 1 or 2 explicit ordered phases; source geometry selections and count assertions. |
| Layer/plate/hole geometry | resolved source records + archetypes | Parent layer/order, sibling order, position/quaternion/Z/scale, archetype and exact anchors. |
| Screw generation | `levels[].screws` | five colors, match size 3, `per-phase` triple inventory and shuffle, reverse phase-hole traversal, one `mulberry32-v1` stream consumed in configured phase order. |
| Matching/destinations | `levels[].destinations` | unified rack triples; 7 visible/5 playable/2 locked; deterministic insertion/removal/failure; legacy 3×3 boxes disabled but recorded. |
| Rotation | `levels[].rotation` | explicit disabled or proposed Z drag range/sensitivity/inertia/coverage behavior. |
| Locks | `levels[].numericLocks[]` | typed phase/count/decrement/threshold/effect; Levels 4/5 only. |
| Tutorial | `levels[].tutorialSteps[]` | stable phase/element/copy/action/dismiss; Levels 1/2 only. |
| Timer | `levels[].timer` | explicit disabled or 300 s visible/nonterminal/clamp-zero; Levels 2–5 enabled. |
| Terminals/output boundary | `levels[].terminals` | all phases cleared pass; settled rack-full fail; typed cancel; factual output only. |
| Gameplay presentation flags | `levels[].presentation` | copy keys, phase/restart/rack-lock flags and conflict label; result/map/economy excluded. |
| Per-level balance | `levels[].balance` | difficulty and first-clear target: 90/120/180/180/210/180/210/240/180/210. |

## Complete recovered source configuration surface

The reference owner already accounts for build/boot 720×1280 portrait and 60
FPS, collision matrix/groups, bundle/UUID packs, globals/events, five colors,
three source target boxes, five-slot source tray, triple shuffle, transfer and
rejection motion, target-box replacement, tray drain, plate lifecycle,
progress/pass/fail, eight layouts, `C_Screw` progression, seven audio clips,
Vietnamese presentation and excluded vendor modules. See the source census and
machine companion
[`source-config-census.json`](../reference/base-layer/source-config-census.json).

Those facts remain evidence even where the target-first project catalog
deliberately supersedes their product behavior.

## Runtime-only state (not config)

Catalog digest/cache, current lifecycle/phase, PRNG cursor, assigned colors,
coverage contacts, body velocities, screw presence, rack occupancy/reservations,
active transfer/tween, pending match/compaction, current lock count/effect,
board angle/pointer, remaining display seconds, counters and terminal snapshot
are run-local facts. They may appear in Lab traces; they are never written back
as a level definition.

## Output-only facts (not config)

Pass/fail, resolved identity/digest, completed phase count, total/removed/matched
and remaining screws, settled rack occupancy and diagnostic action facts are
detached results. Output cannot select the next level, supply geometry, change a
timer, grant reward, update progression or repair missing config.

## Non-Base config

`Epic!`/emoji/result motion, `+50`/coin wallet, progression map/nodes/locks,
energy, shop, bottom navigation, settings, first-clear policy, persistence,
portal/ad/analytics and reward handoff belong to Gearbox, retention or platform
owners. Base target IDs may correlate a full-screen checkpoint but do not make
these fields Base configuration.

## Validation disposition

Catalog `1.0.1-gate0-approved` passes AJV draft 2020-12 and the local semantic
resolver, including all hash/reference/count/transform/capacity/duration/
no-fallback checks, typed safe-area/copy/tutorial/QC reference closure and 39
per-phase color-inventory checks across the three declared seeds. This proves
triple-count compatibility, not legal action-order solvability. Target-only
runtime resources, solver/replay evidence, Cocos build and Chrome QC remain
later blockers; none is concealed by the schema pass.
