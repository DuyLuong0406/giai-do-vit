# Giai Do Vit - Project acceptance index

This file indexes cross-project Gate 1 requirements. Detailed scenarios and tests remain in the owning layer documents; this index does not transfer ownership.

## Gate 1 project acceptance

| Project ID | Requirement | Owning acceptance IDs / document | Gate 1 evidence |
| --- | --- | --- | --- |
| `PRJ-S1-SCOPE-001` | Gate 0 approval is reflected as an exact-observable standalone Cocos clone with fixed exclusions and unchanged supplied media. | Project: [SCOPE.md](SCOPE.md) | Approval message dated 2026-07-17; Stage 0 commit `9792254`. |
| `PRJ-S1-ARCH-001` | Layer ownership and run/persistence/platform boundaries are explicit and non-overlapping. | Neutral `NC-RUN-001..006`, `NC-PROG-001..004`; [ARCHITECTURE.md](ARCHITECTURE.md) | Neutral corrective and downstream revalidation chain below; canonical contract tests. |
| `PRJ-S1-ACCEPT-001` | Core loop and important edge cases map to owner tests without retention dependency in Base. | Base `BL-CON-001..010`; Gearbox `PRE-CON-001..002`, `POST-CON-001..004`; retention `RET-CON-001`; neutral contract IDs | Completed owner tasks and receipts in the lifecycle ledger below. |
| `PRJ-S1-PLAN-001` | Delivery order is Base Layer, Gearbox, level progression, integration/QC and final handoff. | Project: [STAGE-1-PLAN.md](STAGE-1-PLAN.md) | Reconciled owner ledger and final ready-for-review Review Guide. |
| `PRJ-FL-G1-001` | Gate 1 records a valid project-to-framework learning checkpoint without authorizing shared framework mutation. | Project: [FRAMEWORK-IMPROVEMENTS.yaml](FRAMEWORK-IMPROVEMENTS.yaml) | `gate-1` checkpoint and `FW-PROC-003`; `node tools/project-framework-learning.mjs validate --project . --checkpoint gate-1` recorded PASS. |

## Base Layer owner scenarios

| IDs | Required behavior |
| --- | --- |
| `BL-CON-001` | Accept immutable `{ levelIndex, randomSeed }` only; validate a non-negative integer index and uint32 seed. |
| `BL-CON-002` | Derive display/layout inside Base from `levelIndex`; no duplicate layout/display input. |
| `BL-CON-003` | Same input under `mulberry32-v1` produces the same color assignment and shuffle trace. |
| `BL-CON-004` | Normal all-cleared terminal returns factual `passed` only. |
| `BL-CON-005` | Committed five-slot terminal with no reservation returns factual `failed` only. |
| `BL-CON-006` | Covered screw remains rejected; accepted destination/reservation behavior matches reference evidence. |
| `BL-CON-007` | Exit-modal cancel resumes the same run without output. |
| `BL-CON-008` | Confirmed exit returns `BaseRunError.cancelled` with no `RunOutput`. |
| `BL-CON-009` | Invalid input and unexpected errors are typed errors; no normal timeout exists. |
| `BL-CON-010` | Base runs/tests with no Gearbox, retention, storage or platform implementation. |

## Gearbox owner scenarios

| IDs | Required behavior |
| --- | --- |
| `PRE-CON-001` | Preparation queries unlock state, selects only an allowed level, creates `runId`, obtains injected uint32 seed and passes exactly the frozen input to Base. |
| `PRE-CON-002` | Overlap, rejected preparation, invalid Base input, Base error and confirmed cancellation are explicit; cancellation/error skip Post and top-level routes to selector. |
| `POST-CON-001` | `failed` presents failure/return flow without progression command or first-clear handoff. |
| `POST-CON-002` | `passed` calls idempotent progression and saves before optional first-clear handoff/result presentation. |
| `POST-CON-003` | Replay does not advance or emit first-clear handoff; first advancement uses opaque value `2` without currency semantics. |
| `POST-CON-004` | Save failure is critical/explicit; optional handoff failure is noncritical and never rolls back committed progression. |

## Neutral-contract and progression scenarios

| IDs | Required behavior |
| --- | --- |
| `NC-RUN-001..006` | Freeze two-field immutable RunInput, factual terminal output, typed errors, run envelope, uint32 seed source and `mulberry32-v1` identity. |
| `NC-PROG-001..004` | Freeze typed progression query/command/result, save binding and optional handoff contract with exported typed tokens. |
| `RET-CON-001` | Versioned slot and one-time `C_Screw` migration preserve missing/invalid-to-zero, numeric prefix and index51; the proposed negative-state policy reports an issue and falls back to zero pending developer Gate 1 approval; duplicate command behavior is idempotent. |

## Owner lifecycle and receipt ledger

| Owner/request | Current lifecycle | Canonical Gate 1 evidence |
| --- | --- | --- |
| Neutral `stage1-freeze-neutral-contracts-20260717` | Request `completed`; original delivery task `stage1-freeze-neutral-contracts` is preserved as `invalidated` after `S1-NC-RUN-004-REMOVED-ACCOUNTING`; corrective task `stage1-correct-neutral-output-accounting` is `completed`. | [failure](../../.agent-work/failures/stage1-neutral-run-output-removed-accounting.md), [corrective receipt](../../.agent-work/layers/neutral-contracts/receipts/stage1-correct-neutral-output-accounting-20260717.json), [canonical contracts](../contracts/STAGE-1-CONTRACTS.md) |
| Base `stage1-freeze-base-run-contract-20260717` | Request and delivery task `completed`; corrective impact task `stage1-revalidate-base-after-neutral-accounting` is `completed`, `needsRevalidation: false`. | [delivery receipt](../../.agent-work/layers/base-layer/receipts/stage1-freeze-base-run-contract-20260717.json), [revalidation receipt](../../.agent-work/layers/base-layer/receipts/stage1-revalidate-base-after-neutral-accounting-20260717.json) |
| Progression `stage1-freeze-level-progression-contract-20260717` | Request and delivery task `completed`; corrective impact task `stage1-revalidate-progression-after-neutral-accounting` is `completed`, `needsRevalidation: false`. | [delivery receipt](../../.agent-work/layers/retention-level-progression/receipts/stage1-freeze-level-progression-contract-20260717.json), [revalidation receipt](../../.agent-work/layers/retention-level-progression/receipts/stage1-revalidate-progression-after-neutral-accounting-20260717.json) |
| Gearbox `stage1-freeze-gearbox-contract-20260717` | Request and delivery task `completed` after hydrating the corrected neutral/Base/progression evidence; `needsRevalidation: false`. | [Gearbox receipt](../../.agent-work/layers/gearbox/receipts/stage1-freeze-gearbox-contract-20260717.json) |

The completed neutral request still points to its historical delivery receipt because completed history is immutable. Gate 1 authority is the corrected current output plus the corrective and downstream revalidation receipts, not the invalidated output hashes.

## Corrected removed-screw accounting

Failure `S1-NC-RUN-004-REMOVED-ACCOUNTING` proved that an impossible terminal payload could under-report screws already committed to completed boxes and the tray. The canonical invariant is now:

```text
removedScrewCount >= completedTargetBoxCount * 3 + temporaryTrayCommittedCount
```

`NC-RUN-004`, `BL-CON-005` and `PRE-CON-002` all consume the correction. The exact historical payload must return `invalid-run-output` / `removed-accounting`; Preparation and Post must perform zero downstream effects. The focused Stage 1 contract runner is the executable evidence.

## Gate 1 review status

- Owner delivery, corrective and revalidation work above is complete and reconciled.
- Neutral contracts and owner docs agree with [ARCHITECTURE.md](ARCHITECTURE.md), including the corrected accounting lower bound.
- Recorded Gate 1 checks are green, including the focused contract runner, example, layered docs, full workspace validation and the `gate-1` framework-learning checkpoint; they must remain green through orchestrator completion and canonical-pack repinning.
- The developer must explicitly approve or replace the proposed negative legacy-state diagnostic plus fallback-to-zero policy.
- The developer must explicitly approve Gate 1. This document and its receipts do not approve it.
- Stage 2 and every player-visible implementation task remain unopened; later visible slices require independent QC preflight.
