# Stage 0 reference completion review guide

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
