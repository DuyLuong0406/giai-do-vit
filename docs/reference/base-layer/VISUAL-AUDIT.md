# Base Layer visual audit

## Screen composition

| Element | Static evidence | Runtime disposition |
| --- | --- | --- |
| 720×1280 portrait canvas | serialized scene and boot settings | observed in all full-viewport captures |
| level title `Cấp độ : N` | `GameScrewView` label | readable and positioned in level 1/2 captures; font identity unknown |
| progress label/bar | initial `Tiến độ 0%`, bar sprite `icon_2` | 0/20/40/60/75/80/100% states represented; exact fill tolerance not measured |
| three target boxes | three serialized `box` nodes, three holes each | color/frame/position observed |
| five-slot tray | holes at x −128, −64, 0, 64, 128 | placement and five-capacity failure observed |
| plate board | eight authored prefabs from 3/4/5-hole plates | original runtime levels 1/2 geometry/z-order observed; portrait images labeled levels 3/4 are partial and do not prove source-layout mapping |
| close control | 70×70 `gb_1`/button mapping | position/modal route observed; exact hit target not measured |
| tutorial | hand sprite and `newbieTaskGuide` clip compiled | selector instruction illustration visible; gameplay tutorial animation not isolated |

Representative evidence is indexed in [RUNTIME-EVIDENCE.md](../product/RUNTIME-EVIDENCE.md).

## User portrait checkpoints

The independently verified [portrait set](../evidence/user-portrait-targets-20260720/README.md) adds bounded visual samples:

- selectors labeled levels 3–5 share a portrait cyan/glossy/Vietnamese template;
- level-3 images show displayed progress 0/31/84%, and level-4 images show 0/68%;
- first-clear panels for levels 3–5 visibly use `Chiến thắng`, `Tiền thưởng lần đầu`, `X2`, and `Tiếp tục`; the level-4 sample contains confetti;
- level 5 has no gameplay sample;
- `USER-PORTRAIT-004` includes browser chrome; level-4 board images clip lower/right geometry; result panels obscure the completed board.

The PNG canvases vary from 616–620 px wide and 905–951 px high. They do not establish a new design resolution. QC must record per-checkpoint crop/scale normalization, and pixels cannot define anchors, hidden geometry, mechanics, production sprites, timing, or transactions.

## Motion evidence

- Screw static model: 360° lift/scale, distance-scaled translation, settle.
- Blocked screw static model: three short horizontal shake cycles.
- Filled box static model: three shake cycles then vertical exit; replacement enters from y=500.
- Plates: Cocos 2 physics with dynamic/static layer window; exact fall/rotation/collision route is engine-dependent.
- Results: 13 burst frames (`yanhua*`) and nine confetti frames (`caidai*`).

`REF-RT-004..007` provide representative transfer, rejection, tray and box-lifecycle windows. Some late files are byte-identical and prove only a stable state. Samples do not establish formal easing, amplitude, cadence or frame-rate tolerances. Plate fall/collision motion was not isolated.

## Typography

No standalone font file is present. Captures show readable Vietnamese glyph appearance, line wrapping, outlines and approximate placement at 720×1280 for sampled screens. They do not reveal system-font identity, fallback stack, computed style or responsive variants. A substitute cannot be chosen silently; later Cocos QC must compare rendered glyph geometry against screenshots.

## Visual identity risks

- Cocos 2 trim/anchor/cap-inset behavior may differ after Cocos 3 import.
- Physics-driven plate movement is not isolated by the runtime sequence.
- Several raw images are effect atlases/trimmed frames with large transparent canvases.
- Serialized mapping plus rendered captures support the five color/frame identities; preserve UUID/native linkage rather than relying on enum names.
- Chrome version/UA/locale and formal reference tolerances are unavailable.
- Audio playback/mix was not audibly captured.
- Portrait checkpoints have incomplete/cropped coverage and no interaction trace; visual similarity cannot be promoted to behavior or config.

These are QC obligations, not permissions to improvise.
