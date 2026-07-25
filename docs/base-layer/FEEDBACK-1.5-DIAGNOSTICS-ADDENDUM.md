# Feedback 1.5 diagnostics and top-3 boundary addendum

This Stable Base addendum closes the two objective evidence gaps returned by
the first independent F15 review. It does not change puzzle mechanics.

- The true-occlusion regression places the screw owner exactly at `top-3`
  while three higher plates remain active. Remote higher plates do not block.
  Moving one higher plate into overlap through `updatePlateTransform()` blocks
  the screw, and moving it back out with changed rotation/scale exposes it
  again.
- Production `runtimeDiagnostics()` now reports each plate's snapshot
  visibility beside its concrete Cocos node activity. It also reports every
  target box's domain lifecycle/palette, node activity, local transform and
  the UUID/palette identity of both half frames.
- `createCocosPresentationParityDiagnostics()` detaches and recursively freezes
  those checkpoints before the existing production Base Lab bridge exposes
  them. The diagnostic path is read-only and owns no gameplay decision.

Verification on 2026-07-25:

- focused domain/adapter/component suite: **46/46 PASS**;
- Base Stage 1 + Stage 2 and full project suites must be rerun by the producer
  handoff after this addendum if their previously recorded run predates the
  immutable-helper extraction;
- Cocos Creator Node-mode rerun is currently unclaimed because the local
  Electron harness terminates its output pipe with `EPIPE`.

Independent QC owns the final runtime/build evidence and verdict.
