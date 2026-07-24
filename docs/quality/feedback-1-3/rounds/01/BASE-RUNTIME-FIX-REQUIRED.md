# Feedback 1.3 Base runtime finding

| Field | Value |
| --- | --- |
| Quality check | `qc-corrective-feedback-1-3-base-layer` |
| Producer task | `corrective-feedback-1-3-base-layer` |
| Scenario | `F13-PHYS-001` |
| Evidence mode | `logic-only` |
| Runtime | `build/web-mobile-feedback13-final` on `http://127.0.0.1:4193` |
| Result | **FIX_REQUIRED** |

## Objective reproduction

1. The exact standalone build loaded and emitted `Gearbox READY`.
2. A locked selection produced the expected Challenge no-op.
3. A playable selection emitted `BASE_ENTER`.
4. After Base entry, the browser emitted a repeated Box2D failure every frame
   through this call chain:

   ```text
   Pop -> Query -> UpdatePairs -> FindNewContacts -> SetTransform -> syncSceneToPhysics
   ```

Expected: Base physics synchronization runs without browser/runtime errors.
Actual: the repeated Box2D error prevents a clean objective Base runtime.

## Finding

`QC-F13-BASE-RUNTIME-001` (`critical`, owner `base-layer`): the new native
plate-body/fixture implementation passes source and headless tests but fails in
the real Cocos Web runtime during physics transform synchronization.

The source/build evidence remains useful but cannot override this runtime
failure. The producer must remove the repeated Box2D error, then rerun the same
locked no-op, playable `BASE_ENTER` and Base physics scenario with zero browser
warnings/errors before QC can pass.

No screenshot was captured and no visual-fidelity PASS is claimed.
