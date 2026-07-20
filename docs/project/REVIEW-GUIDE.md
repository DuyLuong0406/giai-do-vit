# Giai Do Vit - Stage 1 meta-decision Review Guide

## Objective and expected end state

Verify that the Gate 1 candidate scope is contract-only: exact catalog `0..9`
plus Base, Neutral, Gearbox and finite `level-progression`. Meta-features remain
deferred with future owners, unsafe legacy input fails closed, and Gate 1,
Stage 2, runtime and Cocos scenes remain closed.

## Decisions and risks

- Public progression is only playable index `0..9` plus campaign status; raw
  `progressionCursor` remains private version-1 compatibility state.
- Safe raw cursors `10/12/16/51` are preserved and publicly project to
  `9/catalog-completed`; no level `10` is manufactured.
- Negative, unsafe or non-finite truthy parsed legacy values return
  `legacy-policy-deferred` with no install/write/delete/ready capability.
- Economy/`+50`/wallet, energy, shop, badge, result, map and first-clear handoff
  are deferred fidelity obligations, not placeholder behavior.
- `first-clear-handoff.ts` is dormant provenance and is not injected or called.
- Slot version remains `1`; version `2` would invent a migration history.

## Ordered review path

1. [`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md)
   - Why: project decision authority. Confirm the finite public/private
     boundary, legacy matrix, future owners and non-authorization boundary.
2. [`ACCEPTANCE.md`](ACCEPTANCE.md)
   - Why: cross-project oracle index. Confirm `PRJ-S1-META-DECISION-001`,
     `PRJ-S1-META-DEFER-001`, `PRJ-S1-NEGATIVE-LEGACY-DEFER-001` and
     `PRJ-FL-S1-META-001`.
3. [`ARCHITECTURE.md`](ARCHITECTURE.md) and [`SCOPE.md`](SCOPE.md)
   - Why: ownership and product boundary. Confirm exact `0..9` playability and
     every deferred concern remains outside the current baseline.
4. [`../retention/level-progression/ACCEPTANCE.md`](../retention/level-progression/ACCEPTANCE.md)
   - Why: producer-side executable oracle. Confirm finite projection,
     completion, v1 slot and zero-effect legacy behavior; the project receipt
     is a dependency, not runtime approval.
5. [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md)
   - Why: remaining work order. Confirm the still-closed Gate 1/Stage 2/runtime
     boundary.
6. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml)
   - Why: reusable-learning ledger. Confirm checkpoint
     `stage1-meta-feature-deferrals-20260720`, evidence and no framework
     request/mutation authority.

## Exact verification

Run from `D:\workspace\cocos-games\giai-do-vit`:

```powershell
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\finite-progression-contract.test.ts
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\project-framework-learning.mjs validate --project . --checkpoint stage1-meta-feature-deferrals-20260720
node tools\agent-workspace.mjs validate --project . --full --json
git diff --check -- docs/project .agent-work/layers/project
```

Expected: `13/13`, `10/10` and `20/20` focused tests pass; layered docs and the
non-final learning checkpoint pass; workspace is valid with zero errors and at
most active-output repin warnings; whitespace check is empty.

Manual document audit: verify each deferred concern has a future owner and
opening condition, all required legacy zero-side-effect prohibitions are
present, and no text claims Gate 1/runtime/QC approval.

## Limits, commit and next gate

No runtime persistence, migration, feature integration, Cocos scene, solver,
Resource Report, Browser Preview or QC PASS is produced. Generated context
packs, vendor files and historical receipts do not need deep review.

- Stage commit: **pending until orchestrator commit**.
- Active stage: Stage 1 contract revalidation.
- Next unopened gate: **Gate 1**.
- Stage 2 and runtime remain closed until explicit Gate 1 approval.
