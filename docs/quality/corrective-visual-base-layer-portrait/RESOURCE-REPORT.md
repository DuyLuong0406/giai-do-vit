# Corrective Base Layer resource report

Resource authority is the Stage 2 byte-preserving manifest
`docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-MANIFEST.json`
and the supplied package under `inputs/game-reference`. Reuse is mandatory;
no generated replacement art, placeholder or new font is authorized by this
preflight.

## Runtime resources

| Resource group / stable IDs | Source and runtime binding | Format / constraints | Readiness |
| --- | --- | --- | --- |
| Base SpriteFrames `sprite-frame-03`, `04`, `08`, `24`, `25`, `27`, `29`, `39`, `41`, `47`, `54`, `57`, `61`, `62`, `66`, `67`, `69`, `70`, `73`, `77`, `78`, `90` | Exact `sourcePath`, SHA-256, byte length and imported UUID are enumerated per ID in `RESOURCE-MANIFEST.json`; runtime copies are under `assets/app/gameplay/resources/source/textures/` | PNG/ImageAsset/Texture2D/SpriteFrame; preserve alpha, rect, trim offset, pivot, cap insets, sampler and packability from manifest | PASS — 22/22 byte-closed |
| Base prefabs `GameScrewView`, `Customs1`..`Customs8`, `Plate_3H_1`, `Plate_3H_2`, `Plate_4H_1`, `Plate_5H_1`, `Screw1`, `Hole` | Serialized source identities and planned Cocos paths are enumerated in the manifest; runtime paths are under `assets/app/gameplay/presentation/prefabs/` | Reconstruct from serialized source/config; keep node order, transforms, colliders and hole capacity | PASS — 15/15 source identities |
| Base audio `ban`, `fly_back`, `bg`, `booster_collect`, `treasurebox_click` | Exact supplied MP3 paths, SHA-256, byte length and duration are enumerated in manifest; runtime copies are under `assets/app/gameplay/resources/source/audio/` | MP3/AudioClip; preserve duration and cue ownership; no mix claim in logic-only QC | PASS — 5/5 byte-closed |
| Base animation `newbieTaskGuide` | Serialized source asset index 49 / UUID `94snBCFiFBq59NQpnG6cjv`; rebuild path is recorded in manifest | Cocos AnimationClip, duration 1.75s, speed 0.5, wrap mode 2 | PASS — source identity available |
| Level config and layouts | `assets/app/gameplay/config/runtime-config.ts` and project-owned catalog/layout bytes listed by `RESOURCE-MANIFEST.json` | Closed v2 schema, canonical catalog digest `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`; exact source SHA-256/counts; no fallback/output construction | PASS — config-driven |
| Vietnamese text | Runtime UTF-8 strings in Base/scene labels; Cocos system default font (no standalone font in supplied source) | Validate UTF-8 glyphs in the producer build; no mojibake or baked replacement glyphs | PASS — no important missing font |

The manifest's source census is 61 PNGs, 22 Base SpriteFrames, 15 Base
prefabs, one Base animation and five Base audio clips. Deferred Gearbox/result
art, splash/favicon, screenshots and withdrawn `game-reference-supplement`
assets are not Base resources and must not be imported for this task.

## Resource preflight disposition

**PASS — important missing assets: NONE.** Every Base runtime resource is
present or explicitly reusable with exact hashes and import constraints. The
known non-blocking risks are system-font rasterization differences, audio mix
quality and responsive safe-area behavior; these are not logic-only QC
acceptance dimensions. Any new resource or changed binding requires a new
project-owned art decision before implementation.
