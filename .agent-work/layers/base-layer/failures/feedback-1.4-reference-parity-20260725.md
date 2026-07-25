# Feedback 1.4 — Base reference parity failure

Date: 2026-07-25
Owner: project orchestrator
Target layer: `base-layer`

## Inputs reviewed

- Developer PDF: `D:\New folder\1.pdf`
- Current project: `D:\downloads\CocosProjects\giai-do-vit-dev-lf`
- Supplied reference package: `inputs/game-reference`
- Active Cocos Creator project: `giai-do-vit`, Creator 3.8.8

The reference package validates as `valid-with-gaps`: reusable art and a playable
build are present, while source code, design documentation, user-flow
documentation and product-link evidence are absent. The project-owner rights
manifest authorizes behavioral/visual analysis and reuse of the supplied
materials.

## Confirmed parity failures

1. **Physics starts too late.** The domain exposes the current top-band plates
   through `dynamicPlateIds`, but `ScenePhysicsPort.synchronize()` derives
   dynamic bodies only from released/falling lifecycle state. Secured top-band
   plates therefore remain static until their screws are exhausted.
2. **Board holes are missing.** The current scene adapter creates board screws
   directly under the board root and creates no persistent `Hole:<id>` nodes.
   The reference keeps a 40×40 hole under its plate and removes/hides only the
   screw visual.
3. **Screws do not inherit plate motion.** Current board screws use cached
   absolute board positions. In the reference, hole and screw nodes are
   descendants of their owning plate and inherit its live transform.
4. **Valid-tap coverage is stale.** The tap path begins the domain transaction
   before sampling current physics transforms, while the maintenance sample is
   periodic. A blocker that has already moved away can therefore keep a valid
   screw rejected until a later tick or plate release.
5. **Covered screws need a live guard.** Coverage must be recomputed from the
   latest plate transforms immediately before reservation, so a plate that has
   moved over a screw rejects that tap in the same input cycle.
6. **Progress reveal is wrong.** Current code uses `di_7` as a 148×40 fill and
   scales it horizontally. The reference uses the same `icon_2` artwork twice:
   a gray 148×96 base and a full-color overlay revealed vertically from the
   bottom over 0–100%.

## Confirmed behavior to preserve

- Alpha `180` is applied only to the two plate-half sprites; screw and hole
  visuals remain opaque.
- Existing HUD positions, target-box slot offsets, tray spacing, 40×40 hole
  size and 54×54 screw size already match the supplied reference closely.

## Corrective outcome

Open a new corrective Base Layer task that:

- makes `dynamicPlateIds` authoritative for secured plate bodies;
- parents each persistent hole to its plate and each present screw to its home
  hole;
- implements screw support/pin lifecycle so multiple screws hold, one screw
  permits rotation and the last removed screw releases the plate;
- refreshes live transforms and coverage before every tap;
- preserves immediate covered-tap rejection and newly-valid-tap acceptance;
- renders progress as a bottom-up color reveal over a dimmed copy of the same
  icon; and
- adds deterministic domain/adapter/component regressions plus Cocos
  runtime/build evidence under the project’s approved logic-only QC policy.

No previous PASS is treated as evidence for these newly disproved requirements.
