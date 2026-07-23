# Giải Đố Vít — Base Layer configuration census

## Purpose

This is the project-owned answer to “what data constructs a Base run?” It
complements the immutable source census at
[`docs/reference/base-layer/CONFIG-CENSUS.md`](../reference/base-layer/CONFIG-CENSUS.md)
without relabelling compiled evidence as original authoring source.

The current catalog remains a candidate artifact and intentionally lacks
approved runtime resource paths. Corrected Gate 0 approves its exact identity
as Stage 1 design input only; it does not promote the artifact to runtime data.

## Authority precedence

1. The corrected-Gate-0-approved candidate identity for Stage 1 contract work.
2. A future separately approved, packaged project-owned runtime Base catalog.
3. Typed project profiles and media mappings referenced by that catalog.
4. Content-addressed source geometry during authoring/import only.
5. Immutable `RunInput` for exact index and injected seed.
6. Runtime state and factual output, with zero authoring precedence.
7. External reference/QC imagery, with zero construction precedence.

## Complete candidate surface

| Surface | Machine path | Candidate values/disposition |
| --- | --- | --- |
| Catalog identity | schema/version/status/runtime approval/digest | v2 source-aligned candidate; approval false; canonical SHA-256. |
| Authority policy | `authorityPolicy` | exact lookup, pre-interaction typed failure, forbidden image/scene/output/formula/default sources, externally injected production seed. |
| Source summary | `sourceSummary` | 8 layouts, 104 plates, 393 holes, 131 triples. |
| Configured summary | `configuredSummary` | 10 entries/boards, 132 plates, 498 holes, 166 triples. |
| Source layouts | `registries.sourceLayouts[]` | eight IDs with path/hash/layer/plate/hole/triple counts. |
| Palette | `registries.palette[]` | yellow, green, pink, orange, brown in source enum order. |
| View | `viewProfiles[]` | portrait 720×1280, Vietnamese default, 60 FPS, responsive QC pending. |
| Input | `inputProfiles[]` | tap only. |
| Gameplay background | `levels[].profiles.viewProfileId` → `registries.viewProfiles[]`; `levels[].media.assetIds` → `ui.source-gameplay-view` | Base projects the source gameplay background/panel for the run; no puzzle state. |
| Level title | `levels[].displayNumber`, view locale, `ui.source-gameplay-view` | Base projects immutable Vietnamese `Cấp độ : N` for the selected entry. |
| Close/cancel boundary | `levels[].terminal.profileId` → `registries.terminalProfiles[]`; `levels[].media.assetIds` → `ui.source-gameplay-view` | Base owns the direct close surface, typed exit request, cleanup and factual typed cancellation with no normal `RunOutput`; Gearbox Preparation owns confirmation modal/copy/decision composition. |
| Coverage | `coverageProfiles[]` | positive higher-layer contact rejects a screw without puzzle mutation. |
| Color generation | `colorGenerationProfiles[]` | whole-board complete triples, Fisher–Yates, reverse traversal, injected Mulberry32 seed, and target queue emission on per-color occurrences 1, 4, 7…. |
| Destinations | `destinationProfiles[]` | first 3 queue values initialize serialized boxes; later values replace in that order; 3 boxes ×3, 5 temporary slots, reservation, completion, drain and failure. |
| Plate lifecycle | `plateLifecycleProfiles[]` | visible offset 3, dynamic offset 1, 1-second maintenance, remove below Y −900. |
| Motion | `motionProfiles[]` | source transfer/rejection; full box `[4,-8,4]` over `[.05,.1,.05]` s ×3, y 0→500/.3 s, wait .1 s, replacement y 500→0/.1 s, activation .1 s. |
| Progress | `progressProfiles[]` | update on full box; source bar/label formulas. |
| Terminal | `terminalProfiles[]` | settled factual pass/failure/cancel; Post owns result presentation. |
| Tutorial | `tutorialProfiles[]`, `levels[].tutorial` | source `GodFinger` or explicit none; no new instruction copy. |
| Assets | `assetRefs[]`, `levels[].media.assetIds` | ten source identities; runtime paths null pending Stage 2 import. |
| Audio | `audioRefs[]`, `levels[].media.audioCueIds` | seven exact identities/owners; each entry selects ordered Base cues background, booster-collect, fly-back, treasure-click, ban; win/lose are Post-owned. |
| Entry identity | `levels[].levelIndex/levelId/displayNumber/revision/provenance` | exactly ten explicit revision-3 candidate objects. |
| Source and full geometry | `levels[].sourceLayout`, `levels[].geometry` | complete content-addressed source board with all ordering/transforms preserved. |
| Balance | `tuningHypothesis`, `levels[].balance` | provisional values totaling 1,800; measured 27–33-minute acceptance pending; no runtime limit. |

## Recovered source configuration retained

The reference owner records source portrait 720×1280 and 60 FPS, collision
groups, five colors, three active boxes, five temporary slots, whole-board
triple shuffle, transfer/rejection/full-box motion, compatible drain, progress,
plate lifecycle, eight layout records, Vietnamese presentation, seven audio
files and excluded vendor modules. The Base catalog references those facts
without copying generated engine or portal code.

## Runtime-only state

Catalog cache, lifecycle, PRNG cursor, assigned colors, derived target queue,
coverage contacts, physics transforms, screw presence, target-box
colors/occupancy/reservations, temporary contents, transfer cursor,
replacement/drain queues, progress counts, plate state and terminal winner are
run-local. Lab traces may inspect them; they are never authored back into a
level.

## Output-only facts

Outcome, frozen identity/digests, board/color/destination accounting and settled
transaction counts are detached results. Output cannot select a later entry,
supply geometry, grant first-clear `X2`, update progression, save state or route
the player.

## Non-Base configuration

Selectors, exit-confirmation composition, result panels, confetti, first-clear
policy, reward/economy, progression/persistence, navigation and portal
integrations belong to Gearbox, retention or platform owners. Base still owns
the direct close surface and typed cancellation boundary stated above; external
visual checkpoints do not become Base fields.

## Validation disposition

The local validator checks AJV closed shapes, catalog/source hashes, exact ten
mappings/counts/repeats/totals, complete geometry, profile/media closure,
candidate lifecycle, provisional duration, deterministic five-color
construction, absence of retired semantics and null candidate runtime paths.
It reports 30 seeded board checks, 30 derived target-queue checks, five exact
Base cues, four fail-closed semantic probes and 964 assertions.

This proves coherent design data only. Solvability, production resources,
Cocos behavior, measured duration and visual/game-feel acceptance remain later
gates.
