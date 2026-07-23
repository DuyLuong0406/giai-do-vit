# Stage 0 reference supplement withdrawn — 2026-07-20

## Failure ID

`STAGE0-REFERENCE-SUPPLEMENT-WITHDRAWN-20260720`

## Developer correction

The developer withdrew the complete package
`inputs/game-reference-supplement-20260720` and instructed the project to use
evidence under `docs/reference/evidence` as the temporary QC target source.
The developer then supplied eleven new portrait PNG references for Levels 3,
4 and 5. Those images are new evidence and must not revive the withdrawn
supplement, its package ID, its fifteen landscape PNGs or any derived target
catalog.

The following direct product intent remains independently current because it
was stated by the developer and was not withdrawn:

- approximately ten explicit levels;
- approximately thirty minutes of first-clear play;
- every level loads from authored configuration;
- screenshots and prior runtime output are QC evidence only, never executable
  level data.

## Reproduction

1. Search active project files for
   `inputs/game-reference-supplement-20260720`,
   `giai-do-vit-level-targets-20260720`, `TARGET-20260720`,
   `IMG-TGT`, `REF-TARGET-001` or `QC-TARGET`.
2. Inspect `docs/reference/evidence/targets-20260720/manifest.json`.
3. Observe that the folder contains no image bytes and every one of its fifteen
   entries points back to the withdrawn package.
4. Inspect the active Base catalog and project/QC documents.

## Actual invalid state

- The active reference and QC baselines claim fifteen supplied images and
  thirteen hashes from the withdrawn package.
- The active Base catalog version `1.0.1-gate0-approved`, digest
  `db31f8a709fa71877686700040f7e48846bfb476d75b79d0fa189bb7e45ee255`,
  thirteen phases, landscape presentation, seven-slot rack, drag rotation,
  display timers, numeric locks, phase splits, hard badge, result/map IDs and
  related resource identities were approved against withdrawn evidence.
- The recorded replacement Gate 0 approval names a full baseline commit that
  included the withdrawn package.
- Stage 1 contracts freeze identity and output semantics derived from that
  invalidated catalog.

## Expected corrected state

- The nineteen tracked files under the exact withdrawn package path are
  removed after lifecycle invalidation and context repinning.
- `docs/reference/evidence/targets-20260720` is removed as derived evidence.
- The temporary original-build target authority is specifically
  `docs/reference/evidence/runtime`, build hash
  `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`,
  viewport `720x1280`, DPR 1, portrait. `REF-RT-001..011` are bounded
  visual/game-feel checkpoints and `REF-RT-012` is console-only evidence.
- The eleven newly supplied portrait PNGs are copied byte-for-byte into a new
  evidence set with dimensions, SHA-256 values, visible checkpoints, rights
  and limitations recorded by the reference owner.
- Reference, QC, Base and Project owners issue new corrective receipts. The
  Base owner derives source-aligned config from the original source/runtime
  evidence and direct product intent; supplement-only mechanics do not survive
  by default.
- Gate 0 is reopened. Stage 1 is paused. Gate 1, Stage 2 and runtime remain
  closed until a new Gate 0 baseline is reviewed and explicitly approved.

## Preserved evidence

- Original immutable reference package and provider archive.
- Runtime evidence integrity: 64 canonical artifacts checked, zero missing and
  zero hash mismatches; 62 JPEGs comprise 54 full-viewport and 8 cropped
  captures, with two documented duplicate exports omitted.
- Source facts: eight authored layouts, 104 source plates, 393 source holes and
  the original post-Level-8 repeat rule.
- Historical tasks, receipts, failures and commits remain in Git as audit
  history and are invalidated rather than rewritten.

## Current work hold

`stage1-freeze-finite-progression-neutral-contract` is parked as `blocked`, its
stable agent is stopped and `needsRevalidation` is true. Its dirty Neutral
files contain finite `0..9` work but are not current Gate 1 evidence and must
not be completed before the corrected reference, QC, Base and Project receipts
exist.
