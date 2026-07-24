# Feedback 1.3 logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Evidence mode | `logic-only` |
| Known producer | `corrective-feedback-1-3-gearbox` |
| Base producer | bind when orchestrator registers the Feedback 1.3 Base task |

QC evaluates only objective source contracts, logic, runtime markers and build
integrity. It captures no screenshot and makes no visual, game-feel or
balancing PASS claim.

## Scenarios

| ID | Objective acceptance |
| --- | --- |
| `F13-SEL-Z-001` | Source-contract tests assert the required Gearbox selector node hierarchy and deterministic sibling/order contract. Runtime debug commands report the same hierarchy/order, `Gearbox READY`, level-selection state, and no warning/error. |
| `F13-PHYS-001` | Tests assert native rigid-body/collider configuration and single support ownership. Objective Base runtime markers show one settle per moved plate, with no jam, duplicate support owner or double-settle. |
| `F13-BOX-BATCH-001` | Tests drive multiple same-wave completed boxes and assert concurrent replacement dispatch, exact requested/started/completed counters, stable batch order and a single terminal continuation. Runtime markers reproduce those counters/order without a stalled transfer. |

## Evidence buckets

1. **Logic:** SHA-256-pinned output from:

   ```text
   node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts test/gearbox/stage3/*.test.ts
   npm.cmd run example
   npm.cmd run test:game-art
   ```

2. **Runtime:** identity-verified Cocos Skills `/health`,
   `debug_get_errors(limit=500)`, scenario-specific debug commands, and an
   objective in-app Browser trace containing the required Gearbox/Base,
   physics-settle and replacement-batch markers.
3. **Build:** a fresh isolated Cocos Creator 3.8.8 Web Mobile build from the
   reviewed source, with source/artifact digests, Gearbox start scene,
   completion marker, zero fatal build errors and a clean objective boot.

Logic, runtime and build must use three distinct evidence files.

## Failure criteria

QC returns `FIX_REQUIRED` if hierarchy/order differs; a body/collider or support
owner is missing/duplicated; a plate jams or settles twice; same-wave
replacements serialize, reorder, miscount or stall; any focused/art test fails;
the exact Cocos project reports errors; or the fresh build/boot is incomplete.
Missing evidence also fails. Visual appearance remains outside this QC mode.
