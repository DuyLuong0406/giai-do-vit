# Feedback 2.0 — Level-1 previous-button cold-boot flash

Date: 2026-07-25
Owner layer: `gearbox`
Failure ID: `F20-GBX-L1-PREVIOUS-FLASH-001`
Disposition: investigation complete; production correction not yet applied

## Reproduction

1. Launch the shipped `assets/app/gearbox/lab/GearboxLab.scene` from a cold
   Creator/Web Mobile boot.
2. Observe the selector after `GearboxSelectorRoot` becomes visible but before
   asynchronous Base initialization finishes and the first validated Level-1
   projection is rendered.
3. The left/Previous level button can appear briefly even though Level 1 has no
   previous configured destination.
4. After the controller reaches the documented fresh Level-1 projection,
   `#renderSelector()` hides the button.

The default controller state remains correct: configured index `0`, display
Level 1, `playable`, with `previousAvailable=false`. The flash is stale
serialized presentation before that projection is applied.

## Expected and actual

Expected:

- Level 1 shows no Previous button from the first renderable selector frame;
- the Previous node stays hidden until a validated projection explicitly sets
  `previousAvailable=true`;
- the Next button remains available on Level 1 and continues to follow
  `nextAvailable`.

Actual:

- live Cocos scene context reports `PreviousLevelButton`, UUID
  `6a8ytfNAtAwKnsK3Sb+mzk`, active `true`;
- serialized scene entry `70` also has `_active: true`;
- `onLoad()` calls `#initializePendingSelectorPresentation()` before selector
  visibility and asynchronous initialization, but that initializer only sets
  `previousLevelButton.interactable=false`; it does not hide the node;
- `#setVisibleLayer('selector')` therefore exposes the serialized Previous
  artwork while the component still has no validated controller projection;
- only the later `#renderSelector()` assignment
  `previousLevelButton.node.active = projection.arrows.previousAvailable`
  hides it for Level 1.

## Root cause

`CocosGearboxLabComponent.ts:162-186` correctly orders the synchronous pending
initializer before selector visibility and `void this.#initialize()`, but the
initializer at `:516-522` gates interaction rather than visibility.

The saved scene census is:

- entry `70`: `PreviousLevelButton`, active `true`, parent `22`, UUID
  `6a8ytfNAtAwKnsK3Sb+mzk`;
- entry `74`: `NextLevelButton`, active `true`, parent `22`, UUID
  `f9n6DM2jpMpZAZljj0IKyq`.

Keeping Next active is correct for the fresh Level-1 projection. Previous is
different because the lower catalog bound is known and immutable while
initialization is pending.

The current F19 regression checks both callouts are serialized inactive and
all three buttons are noninteractive before projection. It does not assert
that `PreviousLevelButton` itself is serialized/synchronously inactive.
Controller tests prove `previousAvailable=false` only after controller
construction, so they cannot detect this pre-READY frame.

## Affected acceptance

- `F20-GBX-L1-PREVIOUS-FLASH-001`: no Previous button may be visible before
  the first validated Level-1 projection.
- `F16-GBX-START-L1-001`: the fresh Level-1 lower bound must be correct from
  the first renderable frame, not only after READY.
- `F19-GBX-COLD-BOOT-CALLOUT-001`: the pre-ready defensive presentation must
  suppress all known stale Level-1 state, not only callouts.
- `GBX-S3-UI-STATES-001`: navigation visibility must follow the current
  selector projection and exact finite bounds.
- `GBX-S3-COCOS-LAB-001`: the shipped Cocos Lab must present Level 1 without an
  invalid previous destination.

## Recommended bounded fix

Keep the Level-1 default, finite catalog, selector contracts and Next behavior
unchanged.

1. Through verified Cocos Skills REST, set exact node
   `BaseLayerCanvas/GearboxLab/GearboxSelectorRoot/PreviousLevelButton`
   (`6a8ytfNAtAwKnsK3Sb+mzk`) inactive and save/flush the scene. Do not hand-edit
   scene JSON.
2. In `#initializePendingSelectorPresentation()`, synchronously set
   `previousLevelButton.node.active=false` before selector visibility and
   asynchronous initialization, in addition to keeping it noninteractive.
3. Do not hide or otherwise change the Level-1 Next node; preserve its existing
   `nextAvailable` projection behavior.
4. Keep `#renderSelector()` as the sole post-validation owner of Previous
   visibility so Levels 2–10 still follow
   `projection.arrows.previousAvailable`.
5. Add scene/source regressions for serialized Previous inactivity, initializer
   ordering/visibility, preserved serialized Next activity and later
   `previousAvailable` rendering.

This corrective stays inside Gearbox scene, presentation and test scope. It
requires no Base, progression, persistence, catalog, Preparation/Post, QC or
task-lifecycle change.
