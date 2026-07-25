# Feedback 1.4 Base reference parity

## Objective and expected end state

This corrective slice restores the player-visible relationships confirmed by
the supplied PDF and playable reference while keeping the Base Layer independent
of Gearbox and retention:

- the current top two secured plate layers are native dynamic bodies;
- each plate owns a persistent 40×40 hole and each present 54×54 screw is a
  child of its home hole;
- present screws act as collider-less revolute pins: two or more hold the plate,
  one permits rotation, and zero releases it to fall;
- a tap validates coverage against live physics transforms from the same input
  cycle; and
- progress uses one `icon_2` frame as a gray base and a full-color 148×96
  bottom-up reveal.

Plate alpha remains `180` only on the two reconstructed plate-half sprites.
Holes, screws, target boxes and HUD sprites remain opaque.

## Critical decisions and risks

1. Cocos Creator 3.8.8 exposes its revolute joint as `HingeJoint2D`. Each joint
   connects the plate to a static body with no collider, so it cannot reproduce
   the collision-jamming behavior of the removed static circle supports.
2. A joint is enabled only when both its plate is dynamic and its screw is
   `present`. Reservation disables it before lift; rollback re-enables it and
   restores the screw to home-local `(0, 0)`.
3. Progress reveal uses a rectangular mask whose bottom-anchored height is
   exactly `96 * ratio`. It does not scale the artwork horizontally.
4. Native Cocos runtime/build evidence remains independently owned by the
   orchestrator and quality-control agent under the approved logic-only policy.

## Review order

1. `assets/app/gameplay/presentation/CocosBaseScenePorts.ts`
   - Confirm plate/hole/screw ownership, dynamic-body authority, pin lifecycle,
     teardown, plate-only transparency, and bottom-up progress masking.
2. `assets/app/gameplay/presentation/CocosBaseRunDriver.ts`
   - Confirm live physics samples update domain transforms before `beginTap`.
3. `assets/app/gameplay/presentation/CocosBaseLayerComponent.ts`
   - Confirm `di_7` is no longer loaded as progress fill.
4. `test/base-layer/stage2/cocos-adapters.test.ts`
   - Confirm the same-cycle covered/revealed tap regression exercises behavior,
     not only source text.
5. `test/base-layer/stage2/cocos-components.test.ts`
   - Confirm Cocos hierarchy, native joint, opacity, and progress invariants.

## Verification

Run the project with Cocos Creator 3.8.8 as Node:

```powershell
$env:ELECTRON_RUN_AS_NODE='1'
& 'C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe' `
  --import tsx --test test/base-layer/stage2/cocos-components.test.ts
& 'C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe' `
  --import tsx --test test/base-layer/stage2/cocos-adapters.test.ts
```

Expected results are `7/7` and `19/19`. The complete Base Layer suite contains
74 passing tests. The root `tsconfig.json` is not a standalone compiler gate:
the TypeScript version bundled with Creator rejects the project option
`allowImportingTsExtensions` and reports pre-existing engine declaration/test
diagnostics. Use the Cocos Editor import/runtime check for Cocos-facing source.

## Known boundary

This producer evidence proves domain/adapter/component invariants and Cocos
TypeScript compatibility. It does not claim live scene physics, standalone
boot, build success, visual fidelity, game feel or balancing. Those checks are
performed separately by the orchestrator and independent logic-only QC.

Stage commit: pending orchestrator/QC acceptance.
Next unopened gate: corrective logic/runtime/build QC for Feedback 1.4.
