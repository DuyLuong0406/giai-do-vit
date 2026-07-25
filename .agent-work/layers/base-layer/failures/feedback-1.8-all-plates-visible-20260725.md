# F18 investigation: all non-removed plates must stay visible

**Acceptance ID:** `F18-ALL-PLATES-VISIBLE-001`
**Date:** 2026-07-25
**Disposition:** stable failure evidence; investigation only

## Reproduction

1. Start any configured level through the production Base path. All Levels
   1–10 use `ScenePresentationPort.mount()` followed by
   `synchronize(snapshot, 'maintenance')`.
2. Use Level 3 (`levelIndex=2`, `Customs3`) as the clearest reproduction.
   Its initial snapshot has eight active layers, `topActiveLayer=7`, and all
   15 plates have lifecycle other than `removed`.
3. Observe the first synchronized presentation state.
4. Continue clearing/removing the highest layers and observe lower plate nodes
   as `topActiveLayer` moves downward.

Headless reproduction is also possible by projecting the initial Level 3
snapshot through `isPlatePresentationVisible()`: only IDs in
`snapshot.visiblePlateIds` pass.

## Actual

`ScrewPuzzleDomain.snapshot()` calculates `visiblePlateIds` as active plates in
the moving band `topActiveLayer..topActiveLayer-3`.

`ScenePresentationPort.synchronize()` then constructs a set from that field and
assigns:

```ts
node.active = isPlatePresentationVisible(plate, visiblePlateIds);
```

The helper returns true only when the lifecycle is not `removed` **and** the
plate ID is in that moving band. The initial production synchronization
therefore deactivates deeper plate nodes even though those plates are still
active domain objects. When higher plates fall or become removed,
`topActiveLayer` decreases, the four-layer band shifts downward, and previously
hidden plate nodes become newly visible.

Level 3 initially shows 8 of 15 plates and hides 7 plates in layers 0–3.

## Expected

- Every plate whose lifecycle is not `removed` is visible from the first
  synchronized frame.
- A plate does not become newly visible merely because a higher plate fell or
  was removed; it was already visible underneath it.
- Only transition to lifecycle `removed` may deactivate a plate presentation.
- Draw/sibling order continues to express stacking.
- Higher overlapping plates continue to block screws only through the existing
  live coverage/contact rule.
- Physics dynamic bands, plate falling, screw support pins, screw/hole
  lifecycle, legal taps and target/tray behavior remain unchanged.

## Root cause

Presentation visibility was coupled to a legacy four-layer culling projection:

- `ScrewPuzzleDomain.snapshot()` recomputes `visiblePlateIds` from the moving
  `top..top-3` band.
- `isPlatePresentationVisible()` explicitly requires membership in that set.
- `ScenePresentationPort.synchronize()` applies the helper directly to
  `Node.active` on mount and every later synchronization.
- Existing F15 adapter and source-contract tests intentionally pin this
  behavior, so the incorrect visual contract currently passes CI.

Node creation and hierarchy are not the cause. `mount()` creates every plate,
hole and screw with preserved plate sibling order, then the initial
`synchronize()` performs the deactivation. Hole and screw nodes inherit that
inactive ancestor.

## Affected levels

All ten configured levels use the same presentation adapter and therefore share
the policy. The visible defect occurs immediately on layouts with more than
four layers:

| Game level | Layout | Layers | Plates | Initially visible | Incorrectly hidden |
| --- | --- | ---: | ---: | ---: | ---: |
| 3 | `Customs3` | 8 | 15 | 8 | 7 |
| 7 | `Customs7` | 6 | 18 | 11 | 7 |
| 8 | `Customs8` | 8 | 24 | 10 | 14 |
| 9 | `Customs3` | 8 | 15 | 8 | 7 |

Levels 1, 2, 4, 5, 6 and 10 currently pass only because their layouts contain
four or fewer layers, so the `top..top-3` band happens to include every plate.
They still require matrix coverage because they execute the same adapter path.

## Minimal proposed implementation paths

Recommended surgical correction: decouple engine presentation activity from
the moving `visiblePlateIds` band, without changing domain/solver mechanics.

1. `assets/app/gameplay/presentation/CocosBaseRunDriver.ts`
   - change `isPlatePresentationVisible()` so lifecycle alone controls plate
     presentation: active exactly when lifecycle is not `removed`;
   - remove or ignore the `visiblePlateIds` parameter.
2. `assets/app/gameplay/presentation/CocosBaseScenePorts.ts`
   - synchronize plate `Node.active` through the corrected lifecycle-only
     policy;
   - make diagnostics report the actual lifecycle-only presentation decision,
     rather than treating legacy band membership as the engine-active oracle.

Do not change:

- `#refreshDynamicBands()` (`top..top-1`);
- coverage contacts or `legalTapIds()`;
- `tappablePlateIds`;
- plate sibling order/hierarchy;
- screw/hole lifecycle and parenting;
- replacement/tray/box transactions;
- serialized level/catalog data.

Keeping the domain `visiblePlateIds` field unchanged is the narrowest safe
implementation because the solver currently consumes its length as a scoring
heuristic. Renaming/redefining that field would require a wider solver and
checksum compatibility review and is not necessary to correct `Node.active`.

## Minimal proposed regression tests

1. `test/base-layer/stage2/cocos-adapters.test.ts`
   - replace the F15 “activity exactly follows visiblePlateIds” expectation;
   - assert secured/released/falling plates remain visible even when excluded
     from `visiblePlateIds`;
   - assert only `removed` is hidden;
   - assert a simulated moving visibility band cannot make a plate newly
     visible because its presentation was already active.
2. `test/base-layer/stage2/cocos-components.test.ts`
   - source-contract assertion that plate `node.active` is lifecycle-only;
   - reject `.has(plate.id)` as a presentation activity gate.
3. Add a ten-level initial projection matrix using the prepared runtime levels:
   for every Level 1–10, presentation-visible IDs must equal all snapshot
   plates whose lifecycle is not `removed`. Pin Level 3 counts to `15/15`
   instead of the current `8/15`.
4. Re-run the complete Base suite and solver/replay matrix to prove coverage,
   physics, screw/hole lifecycle and all 30 configured level/seed solutions are
   unchanged.

## Acceptance oracle

`F18-ALL-PLATES-VISIBLE-001` passes only when:

- initial projection on every Level 1–10 has every non-removed plate active;
- removing/falling higher plates never causes a lower non-removed plate to
  transition from inactive to active;
- removed plates are inactive;
- coverage still blocks only a live overlapping higher plate;
- dynamic bands remain `top..top-1`;
- complete Base and 10-level/3-seed solver regressions pass.
