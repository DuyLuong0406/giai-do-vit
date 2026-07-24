# Feedback 1.3 addendum plate-transparency target output

| Field | Target |
| --- | --- |
| Producer task | `corrective-feedback-1-3-addendum-plate-transparency` |
| QC ID | `qc-corrective-feedback-1-3-addendum-plate-transparency` |
| Evidence mode | `logic-only` |
| Scope | Every plate archetype in all 10 config-driven Base levels |
| Source alpha | byte alpha `180` (`180/255`) |

## Required player-visible state

Every configured plate owns exactly two mirrored plate-silhouette Sprite
renderers. Both renderers use byte alpha `180` throughout secured, released and
falling lifecycles, allowing lower plates and screws to remain visible through
higher plate surfaces.

The alpha rule is local to the two silhouette Sprite renderers. Hole sprites,
screw sprites, target boxes, HUD, background, tray, progress UI and terminal
UI remain fully opaque and otherwise unchanged. Plate bodies, colliders,
support ownership, input, motion, progression and run output are unaffected.
No root, Canvas, plate container or shared parent opacity may be used.

## Authoritative evidence

- Machine authority:
  `assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json`,
  SHA-256
  `02784ae226eafe536d285f9506374a75bf50900b029588af8ace3be020e0ddca`.
  The serialized plate archetype records both visual children as
  `"New Node",180`; hole and screw children do not carry that opacity.
- Developer-owned visual context:
  `docs/reference/evidence/user-portrait-targets-20260720/07-level-04-gameplay-00.png`,
  SHA-256
  `d8ee9bec88ef35ed1638b30acd96741f361c54bf459c28b157ea1d8ebe8b8d8d`.

The screenshot is target context only. Logic-only QC captures no screenshot
and makes no visual, game-feel or balancing PASS claim. Developer visual
confirmation remains the final independent confirmation.

## Objective acceptance

`F13A-PLATE-ALPHA-001`: source-contract and runtime evidence prove that all 10
levels construct exactly two silhouette Sprite renderers per plate at alpha
`180`; non-plate visuals remain opaque, no global opacity path exists, and all
gameplay/physics/lifecycle behavior remains unchanged.
