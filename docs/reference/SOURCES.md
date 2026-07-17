# Reference sources

## Authority order

1. `original-playable-build` — current implementation behavior; static findings may be reconciled by project-owned runtime evidence without becoming original source.
2. `original-visual-assets` — visual reference and production-approved reusable media.
3. User brief — fidelity/scope decision: `exact-observable-clone`, Cocos Creator web output.
4. Unclassified mirror metadata — inventory only, never mechanic or art authority.

There is no authored source, GD, user-flow document or product link. The build is never labeled original source.

The Chrome capture under `docs/reference/evidence/runtime` is derived evidence for the exact declared build hash. It is not a provider artifact and does not expand manifest authority.

## Declared build boundary

- Entry: `inputs/game-reference/web/game.choingay.vn/screw-puzzle/index.html`
- Entry SHA-256: `1af3cd56f20b417d31295665c5b58d10139c3503c725b6a05ac81a3a9ffc2385`
- Build tree SHA-256 (`reference-tree-v1`): `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`
- Platform: `web-mobile`; orientation: portrait.
- Launch scene: `db://assets/Scene/helloworld.fire`.
- Cocos design resolution: 720×1280; boot frame rate: 60 FPS.
- Main compiled behavior bundle: `assets/main/index.5c69d.js`, SHA-256 `3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907`.
- Scene/prefab serialized pack: `assets/main/import/0f/0fbac74ab.25e1b.json`, SHA-256 `02784ae226eafe536d285f9506374a75bf50900b029588af8ace3be020e0ddca`.
- Media root: `assets/main/native`, 61 PNG and 7 audio files. Bundle config/pack metadata maps the 61 PNGs one-to-one to 61 SpriteFrames.

## Build responsibility census

| Surface | Responsibility | Status |
| --- | --- | --- |
| `index.html`, `main.80791.js`, `src/settings.7db10.js`, CSS | Cocos web bootstrap, loading and launch settings | analyzed |
| `cocos2d-js-min.e4485.js` | third-party/generated Cocos 2 engine runtime | vendor-excluded from mechanic reading |
| `assets/internal/**` | generated Cocos built-in effects/materials | vendor-excluded |
| `assets/main/index.5c69d.js` | compiled game and portal adapter modules | all 34 modules classified; mechanic-bearing modules analyzed |
| `assets/main/config.5c69d.json` | bundle UUID, pack, scene and native-version map | analyzed |
| `assets/main/import/**` | generated serialized texture metadata, scene, prefabs and animations | analyzed for names, geometry, level composition and asset linkage |
| `assets/main/native/**` | production images/audio | dimensions, hashes and semantic mapping analyzed statically |
| `splash.85cfd.png`, favicon | loading-shell art | analyzed |

See [product/FILE-CENSUS.md](product/FILE-CENSUS.md) for every file, hash and class, and [product/EXTRACTION-NOTES.md](product/EXTRACTION-NOTES.md) for the canonical tree-hash and level-extraction commands.

## Compiled module census

| Group | Modules | Status |
| --- | --- | --- |
| Core run | `C_Config`, `C_Game`, `C_GameScrew`, `C_Customs`, `C_Hole`, `C_Plate`, `C_Box`, `C_SpBox`, `C_Screw` | analyzed |
| Level/editor data | `C_HoleData`, `C_HoleEditor` | runtime state analyzed; editor helper excluded from runtime |
| Player flow/UI | `C_CustomsView`, `C_ExitView`, `C_FailedView`, `C_FirstView`, `C_WinView`, `C_BaseView`, `C_TryGameComponent` | analyzed; trial-only branch dormant because `C_IsTry=false` |
| Runtime utilities | `C_App`, `C_NotificationConst`, `C_MessageCenter`, `C_NodePool`, `C_ObjectPool`, `C_RandomUtils`, `C_SoundManager`, `C_TimeManager`, `C_CollisionCallback`, `C_SwitchFrame` | relevant semantics analyzed |
| Portal/vendor adapters | `AdsManager`, `ApiService`, `EventDispatcher`, `LoadingOverlay`, `Localization`, `config-game`, `mnGameSdkLoader` | classified as platform boundary; excluded from Base Layer |

## Evidence anchor convention

Because minified bundles are one physical line, anchors use `file SHA-256 -> module -> method/symbol`, for example:

`assets/main/index.5c69d.js@3b90957c… -> C_GameScrew -> moveToTarget`

Serialized evidence uses `pack SHA-256 -> asset/prefab name`, for example:

`assets/main/import/0f/0fbac74ab.25e1b.json@02784ae2… -> Customs1`

These are compiled-build anchors with `inferred` provenance. They are reproducible but not `exact-source`.

## Unclassified files

`launcher.json`, `metadata.json`, `download-report.json` and external-host mirror files are inventoried but non-authoritative. In particular, an embedded prior runtime-verification statement in `download-report.json` is not reused as current evidence because that report is outside declared artifact locations.

## Derived runtime evidence

- Normalized report: [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md).
- Canonical payload/metadata: [evidence/runtime](evidence/runtime/README.md).
- Build identity: `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`, equal to the declared playable-build tree hash.
- Integrity: 66/66 source-inventory entries matched byte count and SHA-256; 64/64 source JPEGs passed JFIF signatures; two exact root duplicates were omitted from the 62-image canonical tree.
- Claim limits: no audible audio, storage mutation, true sub-frame concurrent input, formal timing tolerance, Chrome version/UA/locale or capture start/end trace.
