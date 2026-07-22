# Giai Do Vit - Stage 3 opening Review Guide

## Objective and expected end state

Confirm the exact developer direction opens only Stage 3 Gearbox, the completed
owner output remains an independently testable two-phase headless core, and all
current Project summaries agree on that authority. Expected state: Gearbox
core and pure Lab verified; Cocos UI inventory approval pending; Gate 3,
Stage 4, production retention and production persistence closed.

## Critical decisions and risks

- Exactly Preparation and Post; Base output stays factual and unchanged.
- Locked/stale/malformed selection makes zero Base calls; only canonical pass
  invokes one progression command.
- The injected save port is Lab/fake trace evidence only. It selects no
  production provider, slot, schema, durability, retry or recovery policy.
- `advanced`/`catalog-completed` commit before save. Save failure is terminal
  with `committed: true`, `persisted: false`, no success event/navigation and
  no automatic retry, rollback or recovery.
- `replay` calls the command again but skips save and progression-change
  events; it cannot repair a prior failed save. `runId` is correlation-only,
  with no processed-run/save-repair ledger or durable-idempotency claim.
- Headless Gearbox/Lab is unblocked. UI generation/layout/Cocos mutation waits
  for exhaustive element-report hash approval and exact path ownership.
- Logic/runtime checks and objective Browser smoke create no screenshot,
  subjective or machine player-visible PASS.
- The Base machine-check/task limitation remains unchanged; Stage 4 is closed.

## Ordered review path

1. [`STAGE-3-OPENING-20260722.md`](STAGE-3-OPENING-20260722.md) - authority
   and open/closed boundary.
2. [`ACCEPTANCE.md`](ACCEPTANCE.md), [`SCOPE.md`](SCOPE.md) and
   [`STAGE-2-PLAN.md`](STAGE-2-PLAN.md) - current opening authority versus
   explicitly historical Stage 2 closure wording.
3. [`STAGE-3-PLAN.md`](STAGE-3-PLAN.md) - phases, adapters, save-trace
   boundary, failures, Lab, UI prerequisite and Gate 3 blockers.
4. `docs/gearbox/FLOW.md`, `POST.md`, `DATA.md`, `LAB.md` and `ACCEPTANCE.md`
   - owner facts for command/save/event order, failure truth and replay.
5. `assets/app/contracts/base-run.ts`, `level-progression.ts`,
   `assets/app/gearbox` and `test/gearbox/stage3` - contract/implementation/
   test alignment; confirm no Base or retention ownership leak.
6. Gearbox task/receipt, then
   [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml) - owner
   verification and the unchanged non-final framework-learning checkpoint.

## Verification

```powershell
node tools/project-framework-learning.mjs validate --project . --checkpoint stage3-open-gearbox-20260722
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/run-typescript.mjs --test test/gearbox/stage3/*.test.ts
node tools/agent-workspace.mjs validate --project . --json
git -c core.safecrlf=false diff --check -- docs/project/ACCEPTANCE.md docs/project/STAGE-2-PLAN.md docs/project/STAGE-3-PLAN.md docs/project/SCOPE.md docs/project/REVIEW-GUIDE.md
```

Expected: learning/layered docs pass; workspace has zero errors (pack-repin
warnings may remain for the orchestrator); focused Gearbox is `16/16`; the
four corrective task IDs occur exactly once; scoped diff has no whitespace
errors.

## Limitations and handoff

This Project corrective implements no Gearbox, Cocos UI, retention or framework
change and creates no commit/snapshot. The existing stable-owner Gearbox core
and pure Lab are verified separately; Cocos UI is still blocked on inventory
approval and exact ownership. Orchestrator audits this receipt, refreshes
affected packs and owns task/Git lifecycle. Next unopened gate: **Gate 3**;
next unopened stage: **Stage 4**.
