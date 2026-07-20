# Giai Do Vit documentation

Gate 0 reference analysis was approved on 2026-07-17 and frozen at commit `9792254`. Stage 1 owner delivery, corrective and revalidation evidence is complete and ready for developer review. Gate 1 is not approved, the proposed negative legacy `C_Screw` policy still needs a developer decision, and Stage 2 remains unopened.

Start with:

1. [project/SCOPE.md](project/SCOPE.md) for fidelity, rights, platform and exclusions.
2. [project/ARCHITECTURE.md](project/ARCHITECTURE.md) for the frozen run, Gearbox, persistence and platform boundaries.
3. [project/ACCEPTANCE.md](project/ACCEPTANCE.md) for the cross-layer Gate 1 acceptance and exact request/task/corrective/revalidation ledger.
4. [project/STAGE-1-PLAN.md](project/STAGE-1-PLAN.md) for the final ready-for-review guide and the Base -> Gearbox -> progression -> integration order.
5. [reference/REFERENCE-ANALYSIS.md](reference/REFERENCE-ANALYSIS.md) for the supplied-evidence reading map.

Layer-owned details remain under `base-layer`, `gearbox`, `contracts` and `retention/level-progression`; project docs index but do not replace them. AI task ownership and deterministic hydration live under `.agent-work`. Independent player-visible targets, resource reports, Chrome captures and findings live under `quality`; producers cannot self-approve.

The preserved Stage 1 correction is [S1-NC-RUN-004-REMOVED-ACCOUNTING](../.agent-work/failures/stage1-neutral-run-output-removed-accounting.md): canonical terminal facts require `removedScrewCount >= completedTargetBoxCount * 3 + temporaryTrayCommittedCount`. The invalidated neutral history, corrective receipt and downstream revalidations are indexed in [project/ACCEPTANCE.md](project/ACCEPTANCE.md).

Reusable project-to-framework lessons live in `project/FRAMEWORK-IMPROVEMENTS.yaml`. This game is an independent repository using only its pinned local framework snapshot; see [project/FRAMEWORK-BOUNDARY.md](project/FRAMEWORK-BOUNDARY.md).
