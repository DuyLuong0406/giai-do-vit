# Feedback 1.6 Base temporary-slot render-order corrective

## Bounded outcome

The production Cocos presentation now creates one runtime-only
`TemporaryTrayBackdropRoot` below the persisted `BaseRuntime`. Only
`TemporaryTray` and `TrayHole:0..4` are parented there. The root order is
enforced after every mount and whenever a result/exit overlay is created:

```text
Gameplay backgrounds
< TemporaryTrayBackdropRoot
< BoardRoot
< HudRoot
< active result/exit overlay
```

This is a Base presentation correction only. It does not alter the serialized
Lab scenes, catalog/layout bytes, puzzle rules, target-box lifecycle, coverage,
physics, solver, replay, terminal accounting or random construction.

## Preserved foreground contracts

- board screws keep `Plate -> Hole -> Screw` ancestry while present;
- transfer and tray-settled screws remain under `HudRoot`;
- target-settled screws remain under their `TargetBox`;
- `TargetBox:0..2` and their target holes remain under `HudRoot`; and
- result/exit overlays are always moved to the final runtime-root sibling.

`TemporaryTrayBackdropRoot` persists for the lifetime of the production port
bundle, while its tray/slot children follow normal mount/unmount cleanup.
Repeated runs therefore reuse one backdrop root and cannot accumulate
duplicates.

## Production diagnostics

The existing developer/Lab-only diagnostics bridge now exposes an immutable
top-level `renderOrder` record. It contains:

- `orderedChildren`;
- background, backdrop, board, HUD and optional overlay indices;
- one combined `invariant` boolean;
- the temporary tray parent/sibling fact;
- five indexed tray-slot parent/sibling facts; and
- three target-box parent/sibling control facts.

No log is emitted by default. Pressing the existing developer diagnostic key
`D`, or calling the public production Lab bridge, reads the checkpoint without
changing gameplay:

```js
globalThis.__GIAI_DO_VIT_BASE_LAB__.diagnostics().renderOrder
```

An objective Levels 1-10 sweep can use the same public API:

```js
const bridge = globalThis.__GIAI_DO_VIT_BASE_LAB__;
const waitFor = async (predicate) => {
  while (!predicate()) await new Promise((resolve) => setTimeout(resolve, 0));
};
const rows = [];
for (let levelIndex = 0; levelIndex < 10; levelIndex += 1) {
  const completion = bridge.runLevel(levelIndex, 0x12345678);
  await waitFor(() => bridge.state().state === 'running');
  rows.push({ levelIndex, renderOrder: bridge.diagnostics().renderOrder });
  bridge.cancel();
  await completion;
}
rows;
```

Runtime/Cocos smoke and fresh-build evidence remain owned by the independent QC
round. This Base receipt does not claim those checks or a subjective visual
PASS.

## Deterministic Base verification

The corrective implementation was checked with:

```powershell
node tools/run-typescript.mjs --test --test-isolation=none `
  --test-name-pattern="F16-|slot|root order|hierarchy|concrete Cocos ports" `
  test/base-layer/stage2/cocos-adapters.test.ts `
  test/base-layer/stage2/cocos-components.test.ts `
  test/base-layer/stage2/cocos-import-contract.test.ts

node tools/run-typescript.mjs --test --test-isolation=none `
  test/base-layer/stage2/cocos-adapters.test.ts `
  test/base-layer/stage2/cocos-components.test.ts

node tools/run-typescript.mjs --test --test-isolation=none `
  test/base-layer/stage2/runtime-config.test.ts `
  test/base-layer/stage2/solver-replay.test.ts
```

Results: focused F16 source/diagnostic checks `2/2`, complete adapter/component
files `32/32`, catalog plus solver/replay `12/12`, and the final complete Base
suite `83/83`. The solver reports `solved=30`, `maximumExpanded=93`,
`maximumBeam=1`.

The catalog SHA-256 remains
`3bab8442e93b2bdcbffa2e7c0e3388b7849ffec82051a5ee3bc422e6afd90050`.
The eight source-layout hashes remain the locked Feedback 1.6 values; Levels
9 and 10 continue to repeat `Customs3` and `Customs4`.
