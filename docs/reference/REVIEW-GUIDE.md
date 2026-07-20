# Stage 0 reference completion review guide

## Provider archive revalidation — 2026-07-20

Objective: verify that the newly supplied `giai-do-vit__1079.zip` pins provider provenance without changing the canonical source/config/layout baseline.

Expected end state: [verification.json](evidence/provider-archive-20260720/verification.json) records archive SHA-256 `2204f538ece872e2b608cb51d14bd2d3c7868ae57b1ecac9b99b9c1bef75d631`, 4,690,453 bytes, 99/99 exact normalized path/byte/SHA-256 matches, and zero safety/mismatch/unpaired findings. `inputs/game-reference` remains the working extraction; Base corrective output is rehydrated but not invalidated.

Review [ARCHIVE-VERIFICATION.md](evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md) first, then the archive package manifest/rights, [INTAKE.md](INTAKE.md), [SOURCES.md](SOURCES.md), and [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md). Confirm `REF-ARCHIVE-001`, `REF-ARCHIVE-EQUIV-001`, and `REF-ARCHIVE-IMPACT-001` pass without reopening any source mechanic/config decision.

Verification expectations: archive validator `valid-with-gaps` with 0 errors/warnings; path-safe temp extraction 99 files; exact matches 99; path issues, mismatches, archive-only and canonical-only payload paths all 0; full workspace validation passes after orchestrator repinning. Known limitation: byte equivalence does not create original authoring-source authority. Replacement Gate 0 remains unopened by this evidence alone.

## Reopened correction objective — 2026-07-20

Confirm that the corrected Stage 0 now distinguishes the **8-layout compiled source baseline** from the developer's **10-level/~30-minute intended product**, inventories every recoverable configuration and Base element, and makes a validated project-owned catalog the only level-loading authority.

Expected corrected end state: the reviewer can verify all 104 source plate instances, see exactly which target features are absent from source, confirm all 15 screenshots are target-only evidence, and make replacement Gate 0 design decisions without allowing pixels or `RunOutput` to become level config. The older objective/review material below remains relevant to the original build/runtime baseline but does not by itself open Stage 1.

### Corrected review order

1. [INTAKE.md](INTAKE.md) — review corrected acceptance records `REF-CONFIG-001`, `REF-ELEMENT-001`, `REF-LEVEL-001`, `REF-TARGET-001`, `REF-CONFLICT-001` and the reopened-gate decisions.
2. [base-layer/CONFIG-CENSUS.md](base-layer/CONFIG-CENSUS.md) and [source-config-census.json](base-layer/source-config-census.json) — confirm complete surface disposition, source hashes, **60 FPS**, and config authority precedence.
3. [base-layer/ELEMENT-CONFIG-MAP.md](base-layer/ELEMENT-CONFIG-MAP.md) — confirm every Base element maps to source/project config and target-only candidates are not mislabeled source behavior.
4. [base-layer/LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md), [source-layout-census.json](base-layer/source-layout-census.json), and representative [level-01.json](base-layer/source-layouts/level-01.json)/[level-08.json](base-layer/source-layouts/level-08.json) — confirm eight authored layouts, exact counts/transforms, repeat formula, ten-level delta, and minimum `LevelDefinition` settings.
5. [targets-20260720/manifest.json](evidence/targets-20260720/manifest.json) and [CONFLICTS.md](CONFLICTS.md) — confirm 15 artifacts/13 unique hashes and approve/reject each timer/coin/rotation/lock/phase/tray/result/map difference.
6. Review the original runtime/mechanic/asset evidence in the existing order below, then [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md) for the corrected conclusion.

### Replacement Gate 0 decisions

1. For target levels 1–5, select source fidelity, intended target replacement, or a documented hybrid per level.
2. Approve typed behavior/data for every retained target-only mechanic; visual appearance is not a rule specification.
3. Require explicit project configs for levels 9 and 10 or deliberately approve repetition; never rely on an accidental missing-entry fallback.
4. Treat ~30 minutes as a measured first-clear content budget unless a separate countdown rule is approved.
5. Keep Base `RunOutput` factual; economy/progression/results are interpreted after the run by their owners.

## Objective and expected end state

Confirm that the supplied compiled screw-puzzle build is fully bounded, every package/runtime artifact is traceable, visible behavior is reconciled without overclaim, and the reference slice is suitable for explicit developer Gate 0 approval.

Expected end state: the reviewer can approve `exact-observable-clone`, the constraint register and proposed presentation modes while knowing precisely which facts remain static-only or constrained-unobservable. Approval opens only the next project gate after all project-owned Gate 0 checks pass.

## Critical decisions and risks

1. Accept observable parity, not unavailable hidden/source identity, as the fidelity contract.
2. Accept audio mix, index-51/storage injection, simultaneous reservation race, plate physics timing and some portal/modal variants as downstream test obligations rather than observed reference facts.
3. Keep portal auth/ranking/ads/wallet behavior outside the standalone baseline.
4. Require reuse of all mapped supplied production assets; do not generate replacements.
5. Treat relative browser samples as reference windows, not formal timing tolerances.

## Review order

1. [INTAKE.md](INTAKE.md) — approve identity, rights, authority, acceptance records, gap dispositions and presentation-mode recommendation.
2. [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md) and [product/RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md) — confirm each `REF-RT` claim boundary and the constraint register.
3. [evidence/runtime/capture-manifest.json](evidence/runtime/capture-manifest.json) plus representative `REF-RT-001`, `003`, `008`, `010`, `011` artifacts — confirm provenance/integrity and that screenshots support only the stated visual claims.
4. [base-layer/MECHANICS.md](base-layer/MECHANICS.md), [base-layer/BALANCING.md](base-layer/BALANCING.md) and [base-layer/BEHAVIOR.md](base-layer/BEHAVIOR.md) — confirm private run state, typed boundary candidates, formulas, capacities and runtime reconciliation.
5. [gearbox/PREPARATION.md](gearbox/PREPARATION.md), [gearbox/POST.md](gearbox/POST.md) and [retention/level-progression/BEHAVIOR.md](retention/level-progression/BEHAVIOR.md) — confirm ownership, first-clear/replay/failure distinctions and scalar persistence semantics.
6. [base-layer/ASSET-AUDIT.md](base-layer/ASSET-AUDIT.md), [base-layer/VISUAL-AUDIT.md](base-layer/VISUAL-AUDIT.md) and [retention/level-progression/VISUAL-AUDIT.md](retention/level-progression/VISUAL-AUDIT.md) — confirm production-media reuse and unobserved font/audio/cadence limits.
7. [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md), [CONFLICTS.md](CONFLICTS.md) and [PORTING.md](PORTING.md) — approve the conclusion and downstream risk treatment.

## Verification

Run every command from the independent game Git root `D:\workspace\cocos-games\giai-do-vit`. The commands below use only the pinned tools and skills copied into this game snapshot; they must not depend on any adjacent or external framework checkout.

Correction checks before the original baseline checks:

1. `node tools\validate-reference-package.mjs --package inputs\game-reference-supplement-20260720 --json`
   - Expect `valid-with-gaps`, 0 errors; missing supplemental source/user-flow/product-link are declared gaps.
2. Parse `base-layer/source-config-census.json`, `base-layer/source-layout-census.json`, every `base-layer/source-layouts/level-*.json`, and `evidence/targets-20260720/manifest.json` as JSON.
   - Expect eight layouts, 104 plates, 393 holes, all plate Z rotations 0°, target manifest 15 files/13 unique SHA-256 values, and source `frameRate` 60.
3. Re-hash each target path listed in the target manifest.
   - Expect 15/15 byte counts/dimensions/SHA-256 values to match; targets 12–14 are the only declared duplicate group.
4. Inspect the level loading contract in [LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md).
   - Expect missing/invalid config to fail before gameplay; no screenshot, previous output, modulo fallback, or generated board may silently construct a project level.

1. `node tools\validate-reference-package.mjs --package inputs\game-reference --json`
   - Expect `valid-with-gaps`, 0 errors, 0 warnings.
2. `node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .`
   - Expect `Layered documentation validation passed`; any project-owned failure must be routed to its stable writer.
3. `node tools\agent-workspace.mjs validate --project . --full --json`
   - Expect 0 errors and 0 warnings.
4. Run the three `reference-tree-v1` commands and eight-layout extraction command in [product/EXTRACTION-NOTES.md](product/EXTRACTION-NOTES.md).
   - Expect the three documented hashes and level rows `4/15`, `6/24`, `15/57`, `13/48`, `11/39`, `13/48`, `18/69`, `24/93` for plates/holes.
5. Validate [product/file-census.json](product/file-census.json).
   - Expect 102 unique package rows, valid SHA-256 values, no `OTHER` class and counts matching [product/FILE-CENSUS.md](product/FILE-CENSUS.md).
6. Validate [evidence/runtime/source-artifact-inventory.json](evidence/runtime/source-artifact-inventory.json) against the canonical payload and source-copy hashes recorded in [evidence/runtime/capture-manifest.json](evidence/runtime/capture-manifest.json).
   - Expect 66/66 source inventory entries valid; 62 canonical JPEGs after two documented duplicate omissions; 12 parseable checkpoint `capture.json` files.
7. `node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0`
   - Expect the project-owned report to contain a valid Gate 0 checkpoint; if absent, route it to `project-agent` rather than editing it here.

Framework-learning handoff: cross-layer request `ref-runtime-learning-20260717` (reference → project) cites the runtime report, normalized manifest and final analysis. Its completion is project-owned and never authorizes shared-framework mutation.

Manual scenarios to compare during later Cocos QC: selector bounds/lock; clean levels 1/2; matching and covered screws; tray drain; box lifecycle; first/replay win; sequential full-tray failure; exit cancel/confirm; optional portal-service failure isolation.

## Known limitations and exclusions

- No original source/GD/user-flow/product URL exists.
- Chrome version, user agent, locale and formal reference tolerances are unavailable.
- Audio was not audibly captured; no font file is declared.
- `localStorage` was not inspected or changed; reload persistence and parser edge cases remain implementation tests.
- True sub-frame concurrency and modal pause/input blocking were not probed.
- Generated/vendor engine files and unclassified portal mirror files do not need deep review.
- Runtime JPEGs are evidence, not production assets.

Stage commit: pending orchestrator commit.  
Next unopened gate: Stage 1 project constraints, only after explicit Gate 0 approval and all project-owned Gate 0 validators pass.
