# Visual corrective finding — Base Layer gameplay

## Source

Developer manual visual review of the current Cocos Web Mobile output on
2026-07-23, compared with the approved gameplay references in
`docs/reference/evidence` and the attached screenshots.

## Findings

- Vietnamese gameplay text is corrupted or replaced by question marks (level
  title and progress label).
- The gameplay output is cropped and letterboxed: only fragments of plates are
  visible, large gray regions replace the reference sky-blue playfield, and the
  board is not composed as one centered portrait scene.
- Target boxes, holes/screws, progress crate and HUD are not positioned/scaled
  to the approved 720x1280 portrait composition; several elements are outside
  the visible frame.
- The visual treatment of the playfield/background does not match the supplied
  level references, even though the config-driven level data and gameplay logic
  remain the source of truth.

## Required correction

Repair the Base-layer-owned presentation while preserving the existing
config-driven gameplay and typed run contract: use valid UTF-8 Vietnamese
strings and a font resource with the required glyphs; normalize the runtime
camera/canvas and responsive portrait scaling; keep the full board and HUD
inside the safe area; restore the approved background, plate, hole, screw,
tray and progress composition for levels 1–10. Verify representative early,
middle and late levels after rebuilding.
