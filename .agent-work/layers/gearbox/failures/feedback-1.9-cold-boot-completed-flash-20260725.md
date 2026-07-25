# Feedback 1.9 — cold-boot completed-callout flash

Date: 2026-07-25
Owner layer: `gearbox`
Failure ID: `F19-GBX-COLD-BOOT-CALLOUT-001`
Disposition: investigation complete; production correction not yet applied

## Reproduction

1. Launch the shipped `assets/app/gearbox/lab/GearboxLab.scene` from a cold
   Web Mobile/Creator boot.
2. Observe the selector before Base runtime initialization finishes and the
   first `GIAI_DO_VIT_GEARBOX_LAB:READY` marker is emitted.
3. The baked completed callout (`Đã vượt ải`) can appear briefly.
4. After asynchronous initialization creates the Level-1 controller and
   renders its projection, the callout disappears.

The deterministic default from Feedback 1.6 is already Level 1 / index `0`,
`playable`, Challenge-enabled. The flash is not progression-state corruption;
it is stale serialized presentation visible before the first projection.

## Expected and actual

Expected:

- cold boot presents Level 1 as `playable` from the first renderable frame;
- both mutually exclusive locked/completed callouts are inactive until a
  validated selector projection explicitly enables one;
- no completed-state text is visible before READY.

Actual:

- scene entry `67`, node `CompletedCallout`, serializes `_active: true`;
- scene entry `53`, the component's `lockedStateCallout` binding named
  `StateCallout`, also serializes `_active: true`;
- component entry `80` binds `lockedStateCallout -> 53` and
  `completedStateCallout -> 67`;
- `onLoad()` activates the selector root with
  `#setVisibleLayer('selector')`, but does not synchronously clear either
  callout;
- `onLoad()` then starts `void this.#initialize()`;
- `#initialize()` awaits `base.initializeRuntime()` before creating the
  default controller and calling `#renderFromController()`;
- only `#renderSelector()` finally assigns callout activity from
  `projection.stateKind`.

Therefore at least one render opportunity exists where the selector root and
serialized completed callout are active while no validated Level-1 projection
has yet been applied.

## Root-cause evidence

- `assets/app/gearbox/lab/GearboxLab.scene:2731` identifies
  `CompletedCallout`; its serialized node body contains `_active: true`.
- A read-only JSON census reports:
  - entry `53`: `StateCallout`, active `true`, parent `22`;
  - entry `67`: `CompletedCallout`, active `true`, parent `22`;
  - entry `80`: Gearbox component bindings `lockedStateCallout=53` and
    `completedStateCallout=67`.
- `assets/app/gearbox/lab/CocosGearboxLabComponent.ts:162-186` shows the
  synchronous `onLoad()` path makes the selector visible, publishes the bridge
  and starts asynchronous initialization without first initializing the
  projection-dependent callouts.
- `assets/app/gearbox/lab/CocosGearboxLabComponent.ts:312-375` shows
  `#initialize()` awaits Base before the controller exists and before the first
  `#renderFromController()`.
- `assets/app/gearbox/lab/CocosGearboxLabComponent.ts:507-592` shows the only
  current callout-state correction occurs later in `#renderSelector()`:
  locked is active only for `locked`, completed only for `completed`.
- Current source-contract tests verify final hierarchy/direction/default
  semantics but do not assert safe serialized callout defaults or synchronous
  pre-await initialization.

## Affected acceptance

- `F19-GBX-COLD-BOOT-CALLOUT-001`: no stale completed/locked callout may be
  visible before the first validated projection.
- `F16-GBX-START-L1-001`: Level-1 fresh boot must be correct from the first
  renderable frame, not only after READY.
- `GBX-S3-UI-STATES-001`: mutually exclusive state presentation must follow
  the current selector projection.
- `GBX-S3-COCOS-LAB-001`: the shipped Cocos Lab must start in the documented
  playable Level-1 state.
- `GBX-S3-RUNTIME-BRIDGE-001`: asynchronous bridge readiness must not expose
  stale player-visible state.

## Recommended bounded fix

Keep the Feedback 1.6 controller/default/progression behavior unchanged.

1. Through the approved Cocos scene workflow, serialize both state-callout
   nodes inactive. Do not hand-edit scene JSON.
2. Add a synchronous defensive presentation initialization in `onLoad()`
   before `#setVisibleLayer('selector')` and before any asynchronous startup:
   explicitly deactivate both `lockedStateCallout` and
   `completedStateCallout`, and leave Challenge/browse controls noninteractive
   until a validated projection is rendered.
3. Keep `#renderSelector()` as the sole projection-driven activator after
   controller creation.
4. Add source/scene regressions proving both serialized callouts are inactive
   and the defensive initializer runs before `void this.#initialize()`.
5. Run a fresh objective cold-boot runtime trace/build check confirming Level
   1 is playable and no callout activation occurs before READY.

This corrective must stay inside Gearbox-owned presentation/scene/test paths.
It does not require changes to Base, progression, persistence, catalog,
Preparation/Post semantics or QC-owned evidence.
