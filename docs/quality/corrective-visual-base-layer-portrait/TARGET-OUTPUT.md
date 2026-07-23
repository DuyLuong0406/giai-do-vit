# Corrective Base Layer portrait target output

| Field | Value |
| --- | --- |
| Producer task / layer | `corrective-visual-base-layer-portrait` / `base-layer` |
| Failure authority | `.agent-work/layers/base-layer/failures/visual-review-base-layer-20260723.md` (`VISUAL-BASE-UI-20260723`) |
| Acceptance IDs | `BL-GD-001`, `BL-CONFIG-001`, `BL-CONFIG-002`, `BL-ELEMENT-001`, `BL-LEVEL-001`, `BL-LEVEL-002`, `BL-DURATION-001`, `BL-CON-001`..`BL-CON-010` |
| Quality check | `qc-corrective-visual-base-layer-portrait` |
| Evidence mode | `logic-only`; developer owns separate visual confirmation |
| Approval | `docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md`, SHA-256 `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |

## Checkpoints

* **Entry:** a production Base run accepts only frozen `{ levelIndex,
  randomSeed }`, resolves one of the ten config entries, creates the exact
  board inventory and exposes a machine-readable READY/start trace. The
  intended presentation design space is portrait 720x1280 with UTF-8 labels;
  visual fidelity remains outside this logic-only verdict.
* **Action:** deterministic seeds `0`, `0x12345678` and `0xdeadbeef` produce
  repeatable assignment/queue/checksum facts. Public lifecycle commands process
  taps, transfers, replacement and drain without changing config or accepting
  output-derived level data. A second run is rejected while one is active.
* **Result:** a solved board returns factual `passed/board-cleared` output with
  conserved counts and the resolved level identity; a full temporary tray
  returns factual `failed/temporary-tray-settled-full`. Confirmed cancellation
  returns typed `cancelled` after idempotent cleanup and no normal output.
* **Error:** malformed input, unknown index, catalog/resource integrity drift,
  driver exception, cleanup failure and illegal lifecycle settlement fail closed
  with stable typed errors and no stale callbacks or side effects.

## Deterministic scope

The ten configured entries are indices `0..9` (display levels `1..10`), backed
by eight source layouts and the exact totals 132 plates, 498 holes and 166
triples. The configured provisional first-clear estimates sum to 1,800 seconds;
they never terminate a run. The 30 level/seed matrix from the Stage 2 target
manifest is the minimum logic fixture. QC must record separate logic, runtime
and build artifacts; it must not capture screenshots or claim visual,
game-feel, balancing or viewport acceptance.

## Reference and freedom boundary

The approved source authority is `inputs/game-reference` plus the current
portrait evidence listed in
`docs/reference/evidence/user-portrait-targets-20260720/manifest.json`.
`docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-MANIFEST.json`
is the exact resource/config binding. Creative freedom is 20% for the
developer's manual presentation review only. It cannot change mechanics,
config identity, text encoding, level mapping, hitboxes, timing, balancing or
resource identity. This document enables implementation; it is not a visual
PASS.
