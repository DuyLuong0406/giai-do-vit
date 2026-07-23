# Corrective Base Layer logic-only verification plan

| Field | Value |
| --- | --- |
| Quality check | `qc-corrective-visual-base-layer-portrait` |
| Producer / layer | `corrective-visual-base-layer-portrait` / `base-layer` |
| Mode | `logic-only` |
| Approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Failure authority | `visual-review-base-layer-20260723.md` |

QC verifies only deterministic logic, production Cocos execution and a fresh
standalone build. It must not capture images or make visual/game-feel/balance
claims. The producer still owns visual implementation and the developer owns
manual visual confirmation.

## Scenarios and oracles

1. **Approval/resource closure (`QC-CORRECTIVE-BASE-PREFLIGHT-001`):** hash
   the adoption file, catalog, layouts and Base resource manifest; all 22
   SpriteFrames, 15 prefabs, five audio clips and one animation have exact
   closure; required UTF-8 labels are source-valid; no important missing asset.
2. **Config-driven ten-level resolution (`BL-CONFIG-001/002`, `BL-LEVEL-001/002`):**
   indices `0..9` resolve only the explicit catalog entries with expected
   layout IDs, counts, source hashes and identity. Unknown, malformed,
   fallback/output-derived or tampered config input fails closed.
3. **Deterministic construction (`BL-CON-001/002/003`):** seeds `0`,
   `0x12345678`, `0xdeadbeef` reproduce start facts, whole-board assignment,
   target queue, initial colors and checksums; draw/swap counts equal
   `tripleCount + holeCount` and every hole is assigned exactly once.
4. **Lifecycle and terminals (`BL-CON-004`..`BL-CON-009`):** public tap,
   transfer, replacement, drain, coverage and plate-maintenance APIs preserve
   tray capacity, conservation and terminal invariants; solved and full-tray
   outputs validate; cancellation/error paths return typed no-output errors,
   cleanup exactly once and ignore late callbacks.
5. **Isolation (`BL-CON-010`):** Base imports and execution remain independent
   of Gearbox, retention, storage, reward and platform services; no raw output
   or screenshots become level configuration.
6. **Cocos/Lab runtime:** the Base Lab and production adapter execute the same
   public APIs, emit READY/start/terminal/error markers, and report no runtime
   exception or unhandled rejection. QC records machine-readable traces only.
7. **Fresh build boundary (`QC-CORRECTIVE-BASE-LOGIC-BOUNDARY-001`):** create
   a fresh Web Mobile build from current source, hash the output, boot the exact
   bytes as a standalone server, and collect objective READY plus one pass or
   failure trace with zero build/runtime console errors.

## Evidence and failure criteria

Every review round uses three distinct hashed artifacts: one `logic` test/trace
file, one `runtime` Cocos/Lab boot or trace file and one `build` inventory/boot
file. Any test failure, skipped scenario, config/resource drift, build failure,
boot error, unhandled rejection, extra side effect or stale cleanup is an
objective `FIX_REQUIRED` finding owned by `base-layer`. No image, viewport
record, subjective visual verdict or manual snapshot can satisfy this plan.
