# Feedback 1.5 — replacement and true-occlusion parity failure

Date: 2026-07-25
Owner: project orchestrator
Target layer: `base-layer`
Preceding completed task: `corrective-feedback-1-4-base-reference-parity`

## Failure-control boundary

The developer reported both regressions after the preceding corrective task was
completed:

1. a departing target box is replaced visually, briefly shows the old target
   color again, and then returns to the new target color; and
2. some visually exposed screws cannot be selected merely because unrelated
   plates remain in a higher global layer.

Preserve the completed task as history and use this record as the prerequisite
failure evidence for one linked corrective task owned by the stable
`base-layer-agent`. This file does not itself invalidate a task, change runtime
code, pass QC, approve Gate 2, or claim a live Cocos visual recheck.

## Reference status and authority

The current immutable provider package at `inputs/game-reference` was
revalidated with:

```powershell
node tools/validate-reference-package.mjs `
  --package D:\downloads\CocosProjects\giai-do-vit-dev-lf\inputs\game-reference `
  --json
```

Result for package `giai-do-vit-web-reference`: `valid-with-gaps`, with zero
errors and zero warnings. Original source code, authored game design, authored
user flow and product link are missing; the provided art and playable-build
artifacts both declare unknown completeness. The supplied compiled playable
build is `current-implementation` evidence with `porting-approved` usage.
Therefore the findings below use compiled-build static anchors plus bounded
runtime evidence, never an `exact-source` claim.

Relevant normalized evidence:

- `docs/reference/base-layer/MECHANICS.md#ref-mec-003--covered-screw-rejection`
- `docs/reference/base-layer/MECHANICS.md#ref-mec-006--target-box-completion-and-replacement`
- `docs/reference/base-layer/USER-FLOW.md#ref-flow-bl-004--box-completion`
- `docs/reference/product/RUNTIME-CHECKPOINTS.md#ref-rt-007`
- `docs/reference/evidence/runtime/REF-RT-007/capture.json`

`REF-RT-007` observes third-screw completion, shake, departure and replacement,
but does not establish a frame-perfect timing tolerance. The static compiled
anchors establish the state/order relevant to these failures:

- `C_Box.addScrew` completes departure before dispatching `FULL_BOX`;
- `C_GameScrew.onFullBox -> initBox(true)` selects the queued replacement;
- `C_Box.initBox(color, true)` assigns the new color/frame before showing and
  tweening the replacement from y=500 to y=0; and
- `C_Hole.onTouchOpen` rejects only while its positive `topLayer` collision
  counts contain an actual higher-layer blocker. `C_Customs.checkPlate` uses
  the global top band for visibility and plate physics/collider activation, not
  as a separate screw-input prohibition.

## `F15-BOX-VISUAL-001` — old target-box frame overwrites the replacement

### Expected

After the full box has departed and the queued replacement frame first becomes
visible, no later synchronization may restore the completed box's old frame.
The replacement tween owns that box's visible frame, active state and transform
while the authoritative box lifecycle is `replacing`; the settled `active`
snapshot then confirms the same new palette.

### Actual

`ScrewPuzzleDomain.#scheduleReplacementIfFull` correctly keeps the completed
palette in `box.paletteId`, marks the box `replacing`, and carries the queued
palette separately in the pending replacement action. It changes
`box.paletteId` to the replacement only when `settleReplacement` succeeds.

`ScenePresentationPort.animateReplacementTransition` also correctly assigns
`request.action.replacementPaletteId` to the two box halves before the
replacement enters. However, `ScenePresentationPort.synchronize` unconditionally
assigns every non-null `snapshot.boxes[].paletteId` to those same sprite frames,
including snapshots whose lifecycle is still `replacing`. A maintenance/tap
projection or another concurrently completed box's settlement can therefore
apply the still-authoritative old palette after the tween has already shown the
new palette. The final settlement snapshot paints the new palette again,
producing the reported new → old → new flash.

Verified code anchors:

- `assets/app/gameplay/domain/ScrewPuzzleDomain.ts:959-974`
- `assets/app/gameplay/domain/ScrewPuzzleDomain.ts:524-548`
- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts:896-907`
- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts:995-1042`
- `assets/app/gameplay/presentation/CocosBaseRunDriver.ts:479-585`
- `assets/app/gameplay/presentation/CocosBaseRunDriver.ts:682-707`

This is a presentation ownership violation, not a replacement-queue or domain
transaction error. Do not change queue order, per-box concurrency, exact-once
settlement, authored shake/departure/entry/activation timing, or drain behavior
to hide it.

### Deterministic reproduction plan

1. Start from the existing three-box synthetic replacement seed used by
   `three distinct boxes replace in one max-time wave and settle exactly once`.
2. Fill all three boxes and hold the replacement branches at controllable
   transition gates.
3. Let box B assign its queued replacement frame while its domain snapshot
   still reports `lifecycle: replacing` and the completed old `paletteId`.
4. Settle box A first, forcing a full-scene `replacement-settled`
   synchronization while box B remains in that state.
5. Record both box-B half frames after B's replacement assignment, after A's
   synchronization, and after B's own settlement.
6. Current behavior records new → old → new. The corrective assertion requires
   the visible sequence to remain new → new → new after the first replacement
   assignment, while box B still settles exactly once.

A second focused reproduction may hold the replacement activation delay after
the queued frame assignment and force one maintenance synchronization. It must
prove the same invariant without relying on wall-clock scheduling.

## `F15-OCCLUSION-001` — global top-band state rejects an exposed screw

### Expected

A present screw is rejected as covered only when one or more active plates with
a strictly higher layer actually overlap/block that screw. An unrelated active
plate elsewhere in the current top band may affect plate visibility or physics,
but must not make an exposed lower-layer screw untappable.

### Actual

`ScrewPuzzleDomain.beginTap` rejects before inspecting actual coverage whenever
the screw's owner does not satisfy `#isTappableLayer`. That helper allows only
layers `>= topActiveLayer - 1`, so an exposed screw on layer 0 is rejected as
`plate-not-tappable` whenever any unrelated active plate remains on layer 2 or
higher. The later `#coverageByHole` check is never reached.

The reference input path has no equivalent global layer gate:
`C_Hole.onTouchOpen` scans actual positive higher-layer collision counts and
dispatches `OPEN_SCREW` when none exists. Its global top-band calculation in
`C_Customs.checkPlate` controls visibility and plate physics/colliders only.

Verified code anchors:

- `assets/app/gameplay/domain/ScrewPuzzleDomain.ts:364-390`
- `assets/app/gameplay/domain/ScrewPuzzleDomain.ts:1135-1147`
- provider build
  `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/index.5c69d.js`
  at compiled symbols `C_Hole.onTouchOpen`, `C_Hole.onCollisionEnter`,
  `C_Hole.onCollisionExit`, `C_Customs.checkPlate` and
  `C_Plate.plateActive`

This is a domain eligibility error. Do not remove true higher-layer coverage
rejection, live pre-tap transform sampling, contact reference counting, plate
visibility bands or the physics dynamic-body band.

### Deterministic reproduction plan

1. Build a synthetic board with a present screw owned by a layer-0 plate and an
   active layer-2 plate positioned far enough away that their polygons do not
   overlap.
2. Clear the screw's `blockingPlateIds` and verify the live coverage set is
   empty.
3. Call `beginTap` for the layer-0 screw.
4. Current behavior returns `plate-not-tappable` solely because
   `0 < topActiveLayer(2) - 1`.
5. The corrective assertion requires an accepted reservation, provided the
   normal destination/tray capacity conditions also pass.
6. Move the layer-2 plate over the same screw or add a live higher-layer
   coverage contact and retry from a fresh domain. This control case must still
   return `covered-by-higher-layer` with the blocker ID and no puzzle mutation.

Also retain control cases for same-layer and lower-layer overlaps: neither may
block the screw.

## Affected acceptance and revalidation boundary

The two regressions disprove the runtime/presentation closure of:

- `BL-GD-001` — exposed-screw loop and box lifecycle player promise;
- `BL-ELEMENT-001` — target-box replacement-state projection;
- `BL-CON-006` — source transaction, motion, coverage and presentation
  obligations;
- `MEC-004` — only actual higher-layer contact blocks a screw;
- `MEC-007` — completed box leaves and the next queued color enters without
  visual rollback;
- `BL-LAB-COVERED` and `BL-LAB-BOX-DRAIN`; and
- `F13-BOX-BATCH-001` only to the extent that concurrent replacement rendering
  must be revalidated while preserving its established independent pipelines.

The completed `corrective-feedback-1-4-base-reference-parity` task and its
downstream player-visible/QC evidence require workflow invalidation or explicit
revalidation by the orchestrator. A logic-only regression run may establish
domain/adapter/build facts, but it cannot claim that the developer-observed
flash is visually resolved. Separate developer visual review remains required.

## Corrective boundary and required assertions

- Keep the domain's two-phase replacement transaction authoritative.
- While `box.lifecycle === 'replacing'`, prevent generic scene
  synchronization from overwriting the box state currently owned by its
  replacement animation. Once settled, synchronize the `active` new palette
  normally; on rollback/inactive settlement, synchronize cleanup normally.
- Remove the global top-band condition from screw input eligibility. Decide
  coverage exclusively from active strictly higher-layer blockers after the
  existing live pre-tap physics sample.
- Add a domain regression proving an exposed layer-0 screw remains selectable
  with a remote active layer-2 plate, plus a true-overlap control that remains
  rejected.
- Add a replacement regression that forces a sibling/maintenance sync between
  replacement frame assignment and settlement and asserts that the old frame
  is never reapplied.
- Preserve exact-once transaction settlement, destination reservations,
  per-box concurrent replacement, drain ordering, true occlusion feedback and
  terminal/checksum behavior.

No speculative engine timing, undocumented layer mechanic, or unverified
alternative cause is recorded here. The two causes above are anchored to the
current executable paths and reconciled with the validated reference boundary;
live frequency, pixel tolerance and final visual acceptance remain open
verification outcomes rather than causal claims.
