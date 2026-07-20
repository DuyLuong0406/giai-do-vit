# Stage 0 level-target resource report

## Verdict

| Scope | Status | Meaning |
| --- | --- | --- |
| Immutable target catalog | **PASS** | All 15 supplied PNGs are readable, hash-verified, dimensioned and traceable to the supplemental package. |
| Future player-visible Cocos implementation | **BLOCKED / NOT STARTED** | Runtime resources, import settings, target-to-config mapping, viewport and several mechanics are not yet approved. This report must not be used as `quality-preflight`. |

This is an availability and traceability audit for a headless Stage 0 catalog
task. It does not create `.agent-work/quality` state and does not authorize a
producer task to activate.

## Rights and use boundary

- Package: `inputs/game-reference-supplement-20260720`.
- Manifest authority: `visual-reference`; usage: `reference-only`.
- Declaration: `inputs/game-reference-supplement-20260720/rights/USAGE.md`.
- Decision for all 15 PNGs: preserve and reuse for offline QC comparison only.
- Runtime path: **none**. Do not import the screenshots as level textures,
  composite UI, hidden data, OCR sources or layout masks.
- PNG alpha, pivot, slicing, atlas and compression settings are not applicable:
  these are flattened reference captures, not runtime sprites.
- The original package separately declares production assets as reusable, but
  the corrected ten-level target-to-runtime mapping still requires owner review
  against `docs/reference/base-layer/ASSET-AUDIT.md`.

## Target artifact inventory

| Resource ID | Original path suffix | Bytes | Canvas | SHA-256 | Checkpoint | Decision/readiness |
| --- | --- | ---: | ---: | --- | --- | --- |
| `IMG-TGT-001` | `visuals/target-01-level-01-tutorial.png` | 64,080 | 966×545 | `74f894b979c3de923a575c530c7314066d30159fe2bbc4a847121d8557a004e4` | `L01-TUTORIAL` | Offline reference ready. |
| `IMG-TGT-002` | `visuals/target-02-level-01-result.png` | 109,545 | 1194×543 | `2c51fce0a77aef7ccee47fa1e1336ab4a10520a14386a6ccc369e51f332fb00c` | `L01-RESULT` | Offline reference ready. |
| `IMG-TGT-003` | `visuals/target-03-level-02-rotation.png` | 72,783 | 958×541 | `b49d338664d78b43be6f00c2dd231d5a0ba1af27c8c1a661ed3678c709c46a03` | `L02-ROTATE-TUTORIAL` | Offline reference ready. |
| `IMG-TGT-004` | `visuals/target-04-level-02-result.png` | 131,116 | 1194×543 | `fac0547926abc998643bdddd8eac1356e3bb4e6ceebb4ec8896fb19515879aef` | `L02-RESULT` | Offline reference ready. |
| `IMG-TGT-005` | `visuals/target-05-level-03-state-a.png` | 70,837 | 960×539 | `1d522b515bb9e775f1b4bceeb12d5a6df48fc387b5b25f96f930d5be1d2c39fe` | `L03-BOARD-A` | Offline reference ready. |
| `IMG-TGT-006` | `visuals/target-06-level-03-state-b.png` | 54,546 | 965×541 | `913b2d62ad1004cf8b89f59bcd2f45c8d4b35e74254afcdb309e2b85aed9c457` | `L03-BOARD-B` | Offline reference ready. |
| `IMG-TGT-007` | `visuals/target-07-level-03-result.png` | 43,846 | 959×537 | `09caa65f0aa78a9cd0d17b680880baed3414f76f7f6f74057f5cbdb7ad59acd8` | `L03-RESULT` | Offline reference ready. |
| `IMG-TGT-008` | `visuals/target-08-level-04-state.png` | 57,028 | 970×542 | `66d06eb1be031cad20d367b2f39c299f522862780283ac4597adcc52076f75ef` | `L04-BOARD` | Offline reference ready. |
| `IMG-TGT-009` | `visuals/target-09-level-04-result.png` | 45,558 | 964×537 | `d78653d9bf5f4e0317e789cc36a9a11d6ba9d5fbbf3226d4aefad7cc5a9ad8e4` | `L04-RESULT` | Offline reference ready. |
| `IMG-TGT-010` | `visuals/target-10-level-05-state-a.png` | 79,614 | 958×536 | `70bcd479cbfbc340168b589c8a4175f866ed52ba087332d5a72ccd5c39dee5a1` | `L05-BOARD-A` | Offline reference ready. |
| `IMG-TGT-011` | `visuals/target-11-level-05-state-b.png` | 79,852 | 962×542 | `e5d4a966aa0ec2bdb852c0ab176c89222cee1976278a876716fa7fed6b393054` | `L05-BOARD-B` | Offline reference ready. |
| `IMG-TGT-012` | `visuals/target-12-level-05-result-a.png` | 73,829 | 968×541 | `a1a9cc342f936940154b05a1f44fe29413f875f005e20193dd5798b5cd36c5e2` | `L05-RESULT` | Canonical offline reference ready. |
| `IMG-TGT-013` | `visuals/target-13-level-05-result-b-duplicate.png` | 73,829 | 968×541 | `a1a9cc342f936940154b05a1f44fe29413f875f005e20193dd5798b5cd36c5e2` | `L05-RESULT` | Exact alias of `IMG-TGT-012`; preserved. |
| `IMG-TGT-014` | `visuals/target-14-level-05-result-c-duplicate.png` | 73,829 | 968×541 | `a1a9cc342f936940154b05a1f44fe29413f875f005e20193dd5798b5cd36c5e2` | `L05-RESULT` | Exact alias of `IMG-TGT-012`; preserved. |
| `IMG-TGT-015` | `visuals/target-15-progression-map-levels-06-09.png` | 35,008 | 967×529 | `759b80bec9a3101d14995ab06a7fc9be5ba0ebe3610a9b2d7ab45421e7fe077d` | `MAP-L06-L09` | Offline reference ready. |

The exact equality of `IMG-TGT-012..014` was verified by matching byte size,
dimensions and SHA-256. No lossy deduplication or source-file deletion occurred.

## Runtime resource readiness gaps

| Required future resource family | Available evidence | Runtime readiness | Gap/owner action |
| --- | --- | --- | --- |
| Level 1–5 boards, screws and plate materials | New flattened targets plus original compiled sprite/prefab inventory. | **BLOCKED** | Base/reference owners must map approved config element IDs to exact reusable assets/prefabs; screenshots cannot provide coordinates or sprites. |
| Level 6–9 boards | Progression-map nodes only. | **BLOCKED** | No board target image; author and approve config-driven board targets with explicit deliberate-change provenance. |
| Level 10 board and map node | No supplied image. | **BLOCKED** | Author and approve the full config/style target before a player-visible task activates. |
| Seven-position tray, milestone locks and booster | Visible only in targets; behavior conflicts with compiled Base evidence. | **BLOCKED** | Gate 0 must settle mechanics, owner, runtime asset IDs and import settings. |
| Drag/rotate guidance and numeric locks | Still-image intent only. | **BLOCKED** | GD/config must define behavior; UI assets, hit areas, motion and feedback need exact runtime mapping. |
| Timer/restart/coin HUD | Visible only in targets and conflicts with old no-timeout/no-wallet scope. | **BLOCKED** | Project/GD owners must approve semantics before UI assets or values are accepted. |
| Result title, emoji, rays and `+50` action | Flattened reference imagery only. | **BLOCKED** | No approved isolated runtime assets, font, animation, action semantics or Cocos paths are mapped. |
| Progression map header/footer/nodes | One flattened target. | **BLOCKED** | Gearbox/progression must settle ten-level bounds and map behavior; isolated runtime resources are unmapped. |
| Font/localization | English target copy; original package has Vietnamese rendered evidence and no known exact font. | **BLOCKED** | Approve locale/copy and map the font/fallback with glyph comparison. |
| Audio/VFX/haptics | Still screenshots contain no temporal/audio channel. | **BLOCKED** | Reuse approved original media only where semantics match; otherwise request explicit resource direction. |
| Cocos import metadata | No target asset should be imported; final isolated asset set not selected. | **BLOCKED** | Later resource report must list exact `assets/...` paths, dimensions, alpha, pivots, slicing, atlas and compression settings. |
| Chrome viewport/safe area | Source canvas dimensions known; generating browser viewport unknown; old scope says portrait 720×1280. | **BLOCKED** | Replacement Gate 0 must approve viewport/orientation and responsive rules. |

## Preflight consequence

The Stage 0 catalog can complete because its owned result is evidence
normalization, not player-visible output. Every future player-visible producer
task must receive a new task-specific Target Output Pack and Resource Report.
Its machine quality check remains `preflight-blocked` until required runtime
assets, config IDs, import settings, viewport, behavior and balance criteria are
approved. This report cannot be copied forward as a passing preflight.
