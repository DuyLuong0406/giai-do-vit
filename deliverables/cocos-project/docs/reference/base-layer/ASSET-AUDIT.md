# Base Layer asset audit

All paths are relative to `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/`. They are declared production-approved art/audio. SHA-256 and byte size for every file are in [../product/FILE-CENSUS.md](../product/FILE-CENSUS.md).

## Gameplay sprite families

| Serialized name/family | Native file(s) | Canvas | Intended use / readiness |
| --- | --- | --- | --- |
| `pz_1` | `native/ef/ef61cafc-89b4-4330-a254-5b79a787aa73.99ebc.png` | 54×54 | enum 0, pink |
| `pz_2` | `native/76/7693c3c2-3b42-499d-8ea7-52f1c60e50fe.c9f49.png` | 54×54 | enum 1, yellow |
| `pz_3` | `native/40/40823b7c-eaf8-4f60-bf97-6db6e364efa2.4958c.png` | 54×54 | enum 2, orange |
| `pz_4` | `native/02/02fc1749-e02a-489f-8a28-30368c117f12.f44fd.png` | 54×54 | enum 3, green |
| `pz_5` | `native/80/809e3a37-1722-42ed-8bde-b6ce6518c1df.93b56.png` | 54×54 | enum 4, brown |
| colored box canvases | `native/1d/...716fa.png`, `native/24/...d2997.png`, `native/75/...4f131.png`, `native/82/...77a12.png`, `native/d3/...d8081.png`, `native/f1/...7cbd4.png` | each 84×240 | target-box frame family; serialized transforms/frames must be preserved |
| plate/shape surfaces | `native/7c/7c5d9b65-...0ea8d.png`, `native/86/86e5c644-...424a4.png`, `native/be/bea31e8f-...6623a.png` | 156×312, 106×184, 156×312 | plate silhouettes/frames; levels 1/2 rendered linkage reconciled |
| hole/circle surfaces | `native/7c/7c07dae6-...6b44a.png`, `native/be/be3d0d5c-...997f5.png`, `native/52/52007fe1-...3b15d.png` | 106×106, 98×98, 40×40 | sockets/panels; static mapped |
| progress/background primitives | `native/9c/9c050997-...38a71.png`, `native/59/59a5b89c-...14238.png`, `native/2e/2ecbb30f-...435ec.png`, `native/fc/fce6b8c7-...f878c.png` | 148×96, 53×40, 6×6, 6×6 | progress/panel stretch sprites; preserve cap insets |
| close/arrows | `native/63/637d5151-...31fa5.png`, `native/ba/ba1efa8c-...13e8b.png`, `native/97/97445184-...f5772.png` | 70×70, 76×72, 148×122 | close/arrow controls; selector bounds and exit modal route observed |

The packed `C_SwitchFrame.fames` arrays for both Screw and Hole resolve `pz_1`…`pz_5` in the enum order above. Runtime board/result captures confirm the rendered five-color family; the serialized UUID/native map remains authoritative.

## Previously omitted packed PNGs

| Native file | Packed name / canvas | Packed use |
| --- | --- | --- |
| `native/b9/b9c3ab8b-9f7f-4ce5-81e6-3eb9f792b7f0.11797.png` | `di_10`, 182×276 | `Plate_3H_2` |
| `native/48/483d54c0-54cd-4d40-a8a0-bdd036b82a7b.4030d.png` | `di_10`, 142×142 | referenced by `CustomsView` |
| `native/5b/5b81b4f0-69a5-4d86-9682-e3db9a10b9d5.fe030.png` | `di_9`, 134×134 | referenced by `CustomsView` |
| `native/2b/2ba69f57-b193-4857-85b6-eedcbeb450fc.8bf88.png` | `di_2`, 178×62 | referenced by `CustomsView` |
| `native/55/55803f01-5c97-4f2c-8cd2-f8dc33826c9a.690cb.png` | `di_3`, 178×62 | referenced by `CustomsView` |

The main config and serialized pack account for 61 PNG native files and 61 SpriteFrames one-to-one. Packed names such as `di_10` are not globally unique; UUID/SpriteFrame-native linkage, not name alone, is the authoritative mapping.

## Tutorial and result assets

| Serialized name | Native file | Canvas / trim note |
| --- | --- | --- |
| `tu_1` | `native/49/493a889f-449f-4950-bc7d-4a970aa2deb4.9cb57.png` | 562×414; sprite rect 558×410 |
| `shou_iconyd` | `native/3b/3b778370-f9d8-4564-9a0e-931a1d1de7c4.69869.png` | 153×171 |
| `win` | `native/a0/a0a3dd51-9e5f-4557-b007-6ea3eeebf954.37715.png` | 170×170 |
| `jinbi` | `native/c1/c1173506-8c5a-44f6-980f-f8daabf763a1.e47bb.png` | 140×140; rect 122×112 |
| `anniu_1` / `anniu_2` | `native/dd/dde723b7-...c4b24.png`, `native/be/be1ad7e8-...25100.png` | 220×88 each |
| result panels | `native/58/58862f8e-...e567d.png`, `native/a6/a63023ed-...5762d.png`, `native/63/63d18dd8-...a1344.png`, `native/72/72ec199a-...c9190.png` | 616×436, 616×268, 630×422, 630×422 |
| bursts | 13 PNGs named `yanhua1`…`yanhua13` in serialized pack | 333×333 canvases with individual trim rects |
| confetti | 9 PNGs named `caidai1`…`caidai9` | 398×216 canvases with individual trim rects |

Exact name-to-file mappings for burst/confetti frames are preserved by SpriteFrame/native UUID linkage in the serialized pack. The file census lists only path/hash/bytes/class and is not a semantic name map; packed `di_*` names can be non-unique. Cocos import must keep original size, trim rect and offset.

## Audio map

| Semantic clip | Native file | Serialized duration | Use |
| --- | --- | ---: | --- |
| `ban` | `native/24/24e426e0-018a-4f7a-b04b-e70a6f68c43e.6114b.mp3` | 0.287347 s | `Ban`; covered-screw rejection |
| `fly_back` | `native/4e/4e5a02be-df5b-4850-9740-29586aaa266f.bf8e8.mp3` | 0.365167 s | `Fly_Screw`; screw transfer |
| `bg` | `native/58/581676c9-6361-4d23-98ff-e20976b1b726.89523.mp3` | 89.82 s | separate `GameScrewView` AudioSource; gameplay background |
| `lose` | `native/99/99ed1e66-1773-4552-b239-a8a154dbb091.2b999.ogg` | 1.854694 s | `Failed`; failure result |
| `booster_collect` | `native/d9/d966e1bb-475f-42d8-a3b8-19abfe4b90e1.45055.mp3` | 1.274 s | `Success_Screw`; completed target box |
| `treasurebox_click` | `native/da/da291843-4193-4715-a856-9283190d9161.6fc7e.mp3` | 0.521667 s | `Open_Screw`; accepted screw opening |
| `win` | `native/e9/e97418de-18bd-4a21-8d87-936b34b63a8e.f2b4e.ogg` | 3.108571 s | `Success`; win/first-clear result |

Mapping anchor: packed Game asset `C_SoundManager.soundFile` order plus `SoundName` enum and call sites in `C_Hole.banOpen`, `C_GameScrew.moveToTarget`, `C_Box.addScrew`, `C_FailedView.initView` and win views. Audio was not audibly captured; volume, overlap, looping and cue timing remain constrained-unobservable, while semantic clip assignment is statically closed.

## Missing/unusable review

- No declared font file exists.
- No missing native game file was discovered statically: config/pack linkage accounts for 61 PNG/61 SpriteFrame and seven audio files.
- Manifest completeness remains `unknown`, but representative selector, board, result and exit screens are reconciled in [RUNTIME-EVIDENCE.md](../product/RUNTIME-EVIDENCE.md).
- Portal logo/cover images outside the declared art root are unclassified and must not be used.
- `USER-PORTRAIT-001..011` are comparison evidence only. They are not declared production art, may not be imported into the Cocos project, and may not replace or extend the 61-PNG/61-SpriteFrame plus seven-audio source inventory.
- The portrait selector/gameplay/result samples visibly align with the supplied rounded cyan panels, five-color screw/box family, victory panel, `X2`, and confetti families, but pixels do not prove UUID linkage, trim/cap-inset metadata, font identity, or complete asset coverage.
