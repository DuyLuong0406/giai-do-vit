# Feedback 1.3 Base Layer failure evidence

## Historical-task control

Feedback 1.3 exposes regressions after the completed
`corrective-feedback-1-2-base-layer` task. Preserve that task as history, mark
it `needsRevalidation`, and implement these findings only in one linked
corrective task owned by the same stable writer, `base-layer-agent`, with
`causedByTaskId: corrective-feedback-1-2-base-layer` and this document as its
`failureEvidencePath`.

This is failure-control evidence only. It makes no visual PASS, screenshot
PASS, pixel-parity, Gate PASS, or developer-approval claim.

## Confirmed findings

- `F13-PHYS-001` — released plates can overlap or jam instead of completing
  their fall. `ScenePhysicsPort` creates one independent world-static
  `SupportAnchor` body and radius-27 circle collider per present hole, enables
  those anchors while plate compound colliders become dynamic, and assigns both
  by the same layer-parity collision group. The falling compound plate can
  therefore collide with fixed screw anchors and become trapped. The approved
  source `C_Plate` instead toggles physics owned by the plate and its child
  holes through `plateActive`; it does not create independent world-static
  support bodies for every screw.
- `F13-BOX-BATCH-001` — unrelated full boxes and compatible tray drains wait
  behind one global lifecycle chain. `CocosBaseRunDriver` owns one
  run-wide `lifecycleTail` and repeatedly executes only
  `pendingLifecycleActions()[0]`; `ScrewPuzzleDomain.#scheduleNextDrain`
  additionally refuses to reserve another drain while any replacement or drain
  is pending and returns after the first reservation. The approved source runs
  each `C_Box` tween independently and starts compatible screw moves without a
  global await chain. The authored per-box 0.1-second replacement delays are
  correct and are not the cause to remove.

## Corrective invariants

- Secured plates must not be held by invented independent static support
  fixtures. Released/falling plate physics and any hole fixtures must move as
  one plate-owned body, preserve source parity groups, and reach strict
  `localY < -900` removal without fixed-anchor jams.
- Replacement pipelines may overlap across distinct box indices, but one box
  remains single-flight and every replacement transaction settles exactly
  once. Preserve the source shake, departure, replacement-entry and activation
  timing for each box.
- Compatible tray drains may be reserved and animated concurrently only when
  tray slots and destination slots are distinct. Settlement, rollback,
  terminal gating, checksum and deterministic replay remain authoritative.
- Corrective automated QC is logic-only: prove transaction safety, bounded
  plate removal and concurrent independent lifecycle work. It must not create
  or claim screenshot/visual PASS; final visual confirmation remains the
  developer's separate decision.
