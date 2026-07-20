# Visual direction evidence

## Identity

Bright 2D casual puzzle presentation with rounded glossy controls, outlined cartoon metal/plastic pieces, cyan/light-blue backgrounds, color-coded screws/boxes and celebratory particle/confetti sprites. The declared production art must be reused; no generated replacement art is authorized.

## Composition

- Portrait design: 720×1280.
- Level selection/result prefabs fill the canvas with centered panels and large rounded buttons.
- Gameplay places three colored three-slot boxes above the board, the layered plate puzzle centrally, a five-slot temporary tray, level/progress labels and a close control.
- Five screw colors are yellow, green, pink, orange/red and brown; exact sampled colors must come from supplied sprites/runtime capture rather than names alone.

## Supplied families

| Family | Static mapping |
| --- | --- |
| Screw icons | `pz_1`…`pz_5`, five 54×54 PNGs |
| Three-slot colored boxes | `di_1`…`di_6` variants, 84×240 canvases, used with transforms/frames |
| Panels/buttons | `di_*`, `anniu_1`, `anniu_2`, `quan`, `tb_*`, `gb_1` |
| Tutorial | `tu_1`, `shou_iconyd` and `newbieTaskGuide` animation |
| Win/fail | `win`, `icon_2`, `icon_9`, `jinbi`, `ring`, 13 `yanhua*` burst frames and 9 `caidai*` confetti frames |
| Loading | `splash.85cfd.png` plus CSS progress bar |
| Audio | background loop plus six effects mapped in the asset audit |

## Exact-clone constraints

- Preserve native canvas size, serialized trim rectangle, offset, original size and cap insets.
- Preserve anchors/pivots from serialized prefabs; static PNG dimensions alone are insufficient.
- Do not use unclassified portal cover/logo art as a runtime asset.
- Do not approve layout, typography, sprite stacking or motion from this static description. Those require Browser screenshots at fixed checkpoints.

## User portrait evidence

`USER-PORTRAIT-001..011` reinforces the visible portrait cyan/glossy/Vietnamese identity for sampled selectors, level-3/4 gameplay, and level-3/4/5 first-clear results. It also shows one sampled level-4 confetti state. The files have varying canvases, one includes browser chrome, several clip/obscure gameplay, and level 5 has no gameplay frame. Therefore they do not define a new viewport, responsive profile, full layout, motion, mechanics, config, font, or production asset. A QC Target Output Pack must record its crop/scale policy per checkpoint before comparison.
