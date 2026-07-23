# Visual corrective finding — Gearbox selector/menu

## Source

Developer manual visual review of the current Cocos Web Mobile output on
2026-07-23, compared with the approved selector references in
`docs/reference/evidence` and the attached screenshots.

## Findings

- Vietnamese UI text is corrupted or replaced by question marks in the title,
  instruction, reward heading, selected level and Challenge button.
- The selector is rendered inside a narrow, letterboxed viewport with dark
  side/bottom bands and incorrect vertical scale; the reference fills the
  portrait screen and keeps the shell centered with the intended margins.
- Selector composition does not preserve the reference hierarchy/spacing:
  title, four level boxes, preview panel, selected-level strip, reward tile and
  Challenge button are visibly compressed or clipped.
- The runtime background and shell treatment are inconsistent with the
  approved light-blue portrait reference.

## Required correction

Repair the Gearbox-owned selector presentation without changing the typed
selector/progression contracts: use valid UTF-8 Vietnamese strings and a
font resource that contains the required glyphs; make the 720x1280 design
space scale responsively to the browser viewport without clipping or black
bars; restore reference-aligned anchors, spacing and background presentation
for default, completed and locked states. Rebuild and smoke-test all ten
selector states after the correction.
