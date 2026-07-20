# Giai Do Vit - Stage 1 contract and delivery plan

## Objective and current boundary

Freeze independent run, orchestration, progression and platform boundaries before gameplay implementation. Gate 0 was approved from commit `9792254`; Stage 1 changes contracts and plans only. It does not implement or visually approve a Cocos gameplay slice.

Current status: `OWNER_EVIDENCE_COMPLETE / READY_FOR_DEVELOPER_REVIEW / GATE_1_NOT_APPROVED`. Stage 2 remains unopened.

## Frozen decisions

- Base `RunInput` contains only `levelIndex` and uint32 `randomSeed`; Base derives display/layout.
- `mulberry32-v1` is the deterministic algorithm contract; production seeds come from an injected source and tests use fixed seeds.
- Normal Base output is factual `passed`/`failed`; confirmed exit is `BaseRunError.cancelled`, skips Post and returns through Preparation/top-level routing.
- There is no normal gameplay timeout.
- Dedicated `retention-level-progression` owns versioned state, one-time exact-parser legacy migration and idempotent `recordPassedLevel(runId, levelIndex)`.
- Proposed Gate 1 policy: negative legacy parsed values report invalid state and deliberately fall back to zero; numeric-prefix and index51 behavior are preserved. This constrained-edge policy remains pending developer Gate 1 approval.
- Passed-run ordering is progression command, successful save, then optional noncritical first-clear handoff carrying opaque value `2`.

## Stage 1 owner work and requests

| Order | Owner | Request/current lifecycle | Canonical evidence |
| --- | --- | --- | --- |
| 1 | `neutral-contracts-agent` | `stage1-freeze-neutral-contracts-20260717` completed; original task invalidated by `S1-NC-RUN-004-REMOVED-ACCOUNTING`; corrective `stage1-correct-neutral-output-accounting` completed. | Corrected run/progression/handoff contracts, 11 focused tests and corrective receipt. |
| 2 | `base-layer-agent` | `stage1-freeze-base-run-contract-20260717` completed; `stage1-revalidate-base-after-neutral-accounting` completed with no remaining revalidation flag. | `BL-CON-001..010`, delivery receipt and revalidation receipt. |
| 3 | `retention-level-progression-agent` | `stage1-freeze-level-progression-contract-20260717` completed; `stage1-revalidate-progression-after-neutral-accounting` completed with no document change required. | `RET-CON-001`, delivery receipt and unchanged-hash revalidation receipt. |
| 4 | `gearbox-agent` | `stage1-freeze-gearbox-contract-20260717` completed after the corrected upstream evidence was hydrated. | `PRE-CON-001..002`, `POST-CON-001..004` and Gearbox receipt. |

Completion of the project task records reviewed evidence and lets the orchestrator repin canonical packs; task completion does not approve Gate 1 or open Stage 2. The project-agent did not edit target-owned output.

## Corrective contract decision

The invalidated neutral delivery accepted an impossible failure payload. The corrected canonical lower bound is:

```text
removedScrewCount >= completedTargetBoxCount * 3 + temporaryTrayCommittedCount
```

The equation is a lower bound because partially filled target boxes may hold additional removed screws. Under-accounted output returns `removed-accounting`, cannot form a completed envelope and causes zero Post effects. The historical output, corrective receipt, Base/progression revalidations and late Gearbox receipt preserve the complete lifecycle rather than rewriting history.

## Ordered implementation after Gate 1

1. **Stage 2 - Base Layer.** Implement one reference flow slice at a time through the production API and BaseLayerLab using fixed seeds. Keep retention absent. Prepare QC target/resource evidence before every visible slice; require Chrome `PASS`; commit the verified Base Layer.
2. **Stage 3 - Gearbox.** Implement exactly Preparation and Post with mock progression, storage and handoff capabilities. Prove unchanged input/output envelopes, cancellation skip, failure flow and command/save failure traces; require visible QC and commit.
3. **Stage 4 - level progression.** Implement the dedicated retention feature independently with v1 persistence, migration fixtures, idempotency and a feature lab. Integrate only through neutral capabilities; require visible QC for lock/unlock/replay states and commit.
4. **Stage 5 - integration.** Replace mocks at the composition root, add standalone storage/seed adapters and optional null/noncritical handoff, verify save/reload and duplicate-run handling, run end-to-end Chrome QC and commit.
5. **Final handoff after Gate 5.** Produce only `deliverables/cocos-project/` and `deliverables/web-standalone.zip`, checksum them and smoke-test the approved flow in Google Chrome.

Portal auth, ranking, ads, analytics and wallet/economy remain unopened scope. Any later addition requires a separately owned task and approval.

## Verification for Gate 1

Run from the game Git root after owner receipts exist:

```powershell
node tools/agent-workspace.mjs validate --project . --full
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/project-framework-learning.mjs validate --project . --checkpoint gate-1
node tools/run-typescript.mjs --test test/contracts/stage1-contracts.test.ts
npm.cmd run example
```

Expected: workspace and layered docs pass; the Gate 1 learning checkpoint validates; the focused runner reports 11 passing tests and zero failures; the pinned example completes. These checks make the package ready for developer review. They do not approve the negative legacy-state policy or Gate 1.

## Gate 1 Review Guide

### Objective, scope and expected end state

Review the frozen Stage 1 contracts and their complete corrective history without treating specifications as gameplay implementation. The expected end state is one executable neutral boundary, aligned Base/Gearbox/progression owner documents, passing headless checks and an explicit developer decision on the negative legacy parser edge. Gate 1 remains unapproved until that decision and explicit Gate 1 approval are given.

### Critical decisions and risks

- Base input is exactly `levelIndex` plus uint32 `randomSeed`; display/layout are Base-derived and `mulberry32-v1` is the named deterministic stream.
- Normal output is factual settled pass/fail. Confirmed exit is `BaseRunError.cancelled`, creates no envelope and skips Post; there is no normal timeout.
- Corrected terminal accounting is a lower bound, not equality. The invalidated neutral history and `removed-accounting` regression must remain visible.
- Progression owns versioned state and durable idempotency. Post orders command, required save, optional advanced-only handoff and result presentation.
- Opaque value `2` is not currency. Optional handoff failure is noncritical and cannot roll back saved progression.
- Negative parsed legacy `C_Screw` -> `invalid-legacy-state` diagnostic plus fallback `0` is only a proposed safe policy. The developer must approve or replace it at Gate 1.

### Ordered review path

1. [ACCEPTANCE.md](ACCEPTANCE.md): confirm project IDs, exact lifecycle ledger, corrected invariant and pending developer decisions.
2. [ARCHITECTURE.md](ARCHITECTURE.md): confirm ownership, two-field input, factual output/error boundaries, persistence and command/save/handoff order.
3. [neutral contracts](../contracts/STAGE-1-CONTRACTS.md): confirm executable shapes and all `NC-*` invariants, especially `removed-accounting`.
4. [Base input/output](../base-layer/INPUT-OUTPUT.md) and [Base acceptance](../base-layer/ACCEPTANCE.md): confirm Base derives layout and all `BL-CON-001..010` remain implementation-independent.
5. [Gearbox flow](../gearbox/FLOW.md) and [Gearbox acceptance](../gearbox/ACCEPTANCE.md): confirm exactly two phases, cancellation/error skip, transaction order and no-effect regression.
6. [progression data](../retention/level-progression/DATA.md) and [progression acceptance](../retention/level-progression/ACCEPTANCE.md): confirm v1 ownership, exact parser-first migration and pending negative-value policy.
7. [failure evidence](../../.agent-work/failures/stage1-neutral-run-output-removed-accounting.md), corrective and owner receipts indexed by [ACCEPTANCE.md](ACCEPTANCE.md): confirm invalidation, correction and selective revalidation rather than rewritten history.
8. [FRAMEWORK-IMPROVEMENTS.yaml](FRAMEWORK-IMPROVEMENTS.yaml): confirm the Gate 1 checkpoint records a reusable keep-good process lesson only and grants no framework authority.

### Verification

Run the commands in the preceding section from the game Git root. Also run `git diff --check`. Expected results are 11/11 focused tests, completed example, layered-doc PASS for one retention folder, full workspace `valid: true` with zero errors, valid `gate-1` learning checkpoint and no whitespace error. A project-document link/status audit must find no missing local targets, no obsolete package-level test command, no claim that Gate 1 is approved and explicit pending-negative-policy text.

### Known limitations and unopened scope

Stage 1 contains no Base/Gearbox/progression runtime implementation, Cocos scene, development Lab, player-visible QC or standalone build. Audio mix, sub-frame input, physics/easing and the other Stage 0 constrained observations remain later test/QC obligations. Portal auth, ranking, ads, analytics, wallet/economy and all generated/vendor/cache output remain outside review. The original neutral receipt hashes are historical and intentionally superseded by the corrective receipt; generated context-pack metadata does not need deep review.

### Commit and next gate

Stage 1 commit: none in this project-agent task; the orchestrator owns the verified stage commit after task review and the developer Gate 1 decision. Next unopened gate: Gate 2 / Base Layer implementation. Do not activate it before explicit Gate 1 approval.
