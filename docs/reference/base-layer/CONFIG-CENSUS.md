# Source configuration census

## Scope and authority

This document answers “what is configurable in the supplied reference?” without treating rendered output as input data. The source package contains a compiled Cocos playable build, not original TypeScript, Cocos Creator source, GD, or an authored level-config file. Therefore:

- package paths, sizes, and hashes are **exact package metadata**;
- serialized fields, constants, formulas, and call paths recovered from the build are **inferred compiled-build static evidence**;
- Chrome captures are **observed runtime evidence**;
- the 2026-07-20 brief and screenshots are **developer-supplied intended design**;
- the ten-level/~30-minute catalog is a **deliberate project-owned change pending replacement Gate 0 approval**.

The machine-readable companion is [source-config-census.json](source-config-census.json). Exact authored layouts are indexed by [source-layout-census.json](source-layout-census.json), with one full transform/instance record per layout under [source-layouts](source-layouts).

## Configuration precedence

| Priority | Surface | What it controls | Source authority | Porting disposition |
| ---: | --- | --- | --- | --- |
| 1 | Project-owned level catalog (future Cocos project) | Immutable `levelIndex -> LevelDefinition` resolution | deliberate project-owned change | Canonical level input. Must be validated before a run begins. |
| 2 | Cocos settings and boot options | platform, scene, orientation, design resolution, 60 FPS, collision groups | inferred compiled-build static | Port semantics intentionally; do not copy Cocos 2 generated boot code. |
| 3 | Bundle metadata and serialized packs | asset UUID/index mapping, scene/prefab composition, transforms, editor references | inferred compiled-build static | Extraction evidence and asset map. |
| 4 | Compiled gameplay constants/formulas | capacities, colors, movement, progress, fail/pass, layout repeat rule | inferred compiled-build static | Normalize into typed project config only where design requires authoring. |
| 5 | Runtime state | reservations, occupied slots, remaining counts, physics state, elapsed animation | ephemeral runtime output/state | Never save as authored level config. |
| 6 | Local progression | highest unlocked level under `C_Screw` | observed plus compiled static | Retention-owned state; never level geometry. |
| 7 | Target screenshots | visual checkpoints | developer-supplied intended design | QC targets only; never parsed or copied as level definitions. |

Run output has no precedence in level construction. A run returns facts such as pass/fail/cancel, level ID, progress, and move statistics; it must not contain or select the next level definition.

## Complete configuration surface

| Surface | Recovered values | Anchor / normalized record | Classification |
| --- | --- | --- | --- |
| Build | `web-mobile`, portrait, design 720×1280, launch scene `helloworld`, Retina/resize enabled, target **60 FPS** | `settings.7db10.js`, `main.80791.js`; [source-config-census.json](source-config-census.json) | inferred compiled-build static |
| Android downloader | max concurrency 2; max requests/frame 2 | `main.80791.js` | inferred compiled-build static |
| Collision | groups `default`, `xxltopmap`, `cropimage`, `xxltop2`, `group4`; serialized collision matrix | `settings.7db10.js`; JSON companion | inferred compiled-build static |
| Main bundle | 155 UUID entries, one scene, packs of 61 and 92 assets, 61 PNG + five MP3 + two OGG native files | `assets/main/config.5c69d.json`; [FILE-CENSUS.md](../product/FILE-CENSUS.md) | exact metadata + inferred mapping |
| Internal bundle | 17 paths, two types, 18 UUIDs, one 18-asset pack, one native version pair | `assets/internal/config.*.json`; JSON companion | exact metadata + inferred mapping |
| Gameplay globals | `C_IsTry=false`, start/end index 4, five numeric colors, reward table `{5,10,20,30,40,60}: 2` | `C_Config` in `index.5c69d.js` | inferred compiled-build static |
| Event tokens | `OPEN_SCREW`, `FULL_BOX`, `PASS_CUSTOMS`, `BACK_CUSTOMS`, `ENTER_CUSTOMS` | `C_NotificationConst` | inferred compiled-build static |
| Board capacity | three active target boxes, three slots each; one five-slot temporary tray | serialized `GameScrewView` | inferred compiled-build static + observed runtime |
| Color assignment | triples across five colors; global Fisher–Yates shuffle; no seed | `C_Customs.initCustoms`, `shuffle`, `C_RandomUtils` | inferred compiled-build static |
| Transfer | 0.4 s lift/360°/1.5 scale; translation `distance/2400`; 0.2 s settle | `C_GameScrew.moveToTarget` | inferred compiled-build static + representative observation |
| Rejection | x offsets −3/0/+3/0, 0.05 s each, repeated three times | `C_Hole.banOpen` | inferred compiled-build static + representative observation |
| Full target box | +4/−8/+4 shake; 0.3 s exit; 0.1 s delay; replacement 0.1 s enter + 0.1 s activation | `C_Box.addScrew`, `initBox` | inferred compiled-build static + representative observation |
| Tray drain | compatible screws drain after commits/replacement; first matching screw by scan order | `C_SpBox`, `C_GameScrew.updateTempBox` | inferred compiled-build static + representative observation |
| Plate lifecycle | top-three visible; top-one dynamic; maintenance poll 1 s; destroy below local y −900 | `C_Customs.checkPlate/update`, `C_Plate` | inferred compiled-build static |
| Progress/pass/fail | progress only on full color box; pass at all remaining counts ≤0; fail at five committed tray slots and no reservation | `C_GameScrew.onFullBox/checkPass/checkFailed` | inferred compiled-build static + observed flows |
| Authored layouts | eight prefabs, 104 plate instances, 393 holes; detailed transforms and hierarchy per instance | [LEVEL-EVIDENCE.md](LEVEL-EVIDENCE.md), layout JSON | inferred compiled serialized build |
| Progression | localStorage `C_Screw`; `parseInt(value)||0`; visible arrow browse 1–51; first-clear increments; replay does not | level selector/progression modules | inferred static + observed unlock/replay |
| Audio | seven clips; background loops/plays on load; semantic names/durations listed in JSON companion | serialized pack/native files; [ASSET-AUDIT.md](ASSET-AUDIT.md) | exact media metadata + inferred mapping |
| Presentation | Vietnamese source labels; supplied SpriteFrames; no standalone font | serialized UI + runtime captures | inferred static + observed runtime |
| Vendor/portal | ads/auth/ranking/loading/localization modules | compiled modules and portal mirror | excluded from standalone Base Layer unless separately approved |

The census is complete by disposition: every package file is in [file-census.json](../product/file-census.json); every reusable visual/audio asset is handled by [ASSET-AUDIT.md](ASSET-AUDIT.md); every Base Layer object family is handled by [ELEMENT-CONFIG-MAP.md](ELEMENT-CONFIG-MAP.md); every authored layout instance is in the layout JSON set. Generated engine internals and vendor modules are inventoried but are not project gameplay config.

## What is not source configuration

The supplied build has no authored countdown, coin wallet, drag-to-rotate input, lock/key object, two-step sublevel state, seven-slot fail tray, map nodes, energy, shop, hard-level tag, `Epic!` emoji result, or `+50` coin grant. Those appear only in the 2026-07-20 visual targets. They are intended-design candidates and conflicts, not facts recoverable from the compiled source baseline.

The build's `C_Customs._timer = 1` is the plate-maintenance polling interval. It is not a player countdown. The only authored frame-rate value found is **60 FPS**; there is no authored `setFrameRate(30)` in either immutable package.

## Acceptance: `REF-CONFIG-001`

Pass when all of the following remain true:

1. [source-config-census.json](source-config-census.json) parses and its source hashes match the immutable package.
2. Build, bundle, gameplay, level, progression, presentation, media, runtime-only, target-only, and excluded/vendor surfaces all have an explicit disposition.
3. The project level catalog is the only authority allowed to construct a run; screenshots and run output are explicitly non-authoritative.
4. The 60 FPS source value is preserved as evidence and no unsupported 30 FPS setting is claimed.

Status: **PASS — corrected Stage 0 reference evidence; project-owned ten-level config still requires replacement Gate 0 approval.**
