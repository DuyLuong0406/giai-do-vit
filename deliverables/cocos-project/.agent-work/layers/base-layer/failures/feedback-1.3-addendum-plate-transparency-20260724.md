# Feedback 1.3 addendum: plate transparency regression

## Reproduction

1. Run any configured Base level containing overlapping plates, including the supplied Level 4 target.
2. Compare the project plate silhouettes with:
   - `docs/reference/evidence/user-portrait-targets-20260720/07-level-04-gameplay-00.png`
   - `assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json`
3. Inspect the shared plate construction in
   `assets/app/gameplay/presentation/CocosBaseScenePorts.ts`.

## Expected

- Each plate's two mirrored silhouette sprites render at byte alpha `180`.
- Lower plates and screws remain visible through higher plate silhouettes.
- Hole/screw sprites, HUD, target boxes and physics state remain fully opaque and unchanged.
- The same rule applies to all plate archetypes and all 10 config-driven levels,
  including secured, released and falling plate lifecycles.

The supplied serialized source encodes both plate visual children as
`"New Node",180`; hole and screw children do not carry that opacity.

## Actual

The shared Cocos plate builder creates both plate silhouette sprites through
the generic `spriteNode(...)` helper without applying source opacity. Their
Sprite color therefore remains default alpha `255`, making every plate opaque
and hiding lower-layer plate/screw information.

## Corrective acceptance

`F13A-PLATE-ALPHA-001`: every configured Base plate owns exactly two silhouette
sprites at alpha `180`; all non-plate visuals remain opaque and gameplay,
physics, lifecycle and run-output behavior are unchanged.
