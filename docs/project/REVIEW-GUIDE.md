# Giai Do Vit - Stage 3 logic-only QC adoption Review Guide

## Objective and expected end state

Confirm this independent game can represent the developer-selected logic-only
QC mode without waiting for framework merge, while retaining strict owner,
repository and evidence boundaries. Expected state: one Project-owned approval
file is hash-pinnable in workspace; player-visible tasks stay player-visible;
QC independently requires logic/runtime/build artifacts; snapshots/manual
visual review stay separate; no screenshot or subjective automated claim is
made; Gate 3 and Stage 4 remain closed.

## Critical decisions and risks

- Current machine authority is the exact adoption file, not the unchanged
  historical 2026-07-22 intent record.
- The adopted patch is exact control-plane commit
  `bdb23b08d9fc25eccdbc37d69c488814e46061e0` from approved branch
  `codex/logic-only-qc-mode` targeting `main`. It is not claimed merged,
  released or versioned.
- The narrow use-before-merge exception creates no symlink/live dependency,
  changes no `GAME_KIT_VERSION` and authorizes no other framework mutation.
- The Project layer does not edit workspace, checks or `docs/quality`. Root pins
  the approval hash; QC owns verification plan, preflight, rounds and verdict.
- A logic-only PASS requires three distinct hashed objective artifacts: logic,
  runtime and build. Missing screenshots/subjective judgments are unassessed,
  never implied PASS.
- Developer manual visual review and exact-commit snapshots are Project-owned
  and cannot mutate QC/task/gate/release state by themselves.
- Cocos Skills REST, objective in-app Browser only, no screenshots, no
  subjective judgment and Computer Use-disabled remain durable rules.
- Existing Stage 2 quality state is not hand-edited by this task. Any untouched
  legacy preflight transition uses the official reconfiguration command.

## Ordered review path

1. [`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md)
   - confirm exact authorities, commit, approval fields, selected contract and
   non-merge/non-release boundary.
2. [`QUALITY-POLICY.md`](QUALITY-POLICY.md) and
   [`SNAPSHOT-POLICY.md`](SNAPSHOT-POLICY.md) - confirm the three evidence
   buckets and strict manual-review/snapshot separation.
3. [`FRAMEWORK-BOUNDARY.md`](FRAMEWORK-BOUNDARY.md) and
   [`COCOS-TOOL-OPERATING-DECISION-20260722.md`](COCOS-TOOL-OPERATING-DECISION-20260722.md)
   - confirm the temporary local-copy exception does not weaken repository or
   tool isolation.
4. [`STAGE-3-PLAN.md`](STAGE-3-PLAN.md) and [`ACCEPTANCE.md`](ACCEPTANCE.md) -
   confirm QC preflight precedes selector/Lab activation, all six adoption IDs
   occur exactly once, and Gate 3/Stage 4 stay closed.
5. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml) and this
   task's Project receipt - confirm the checkpoint updates `FW-CAP-006`, binds
   exact hashes and creates no duplicate action/request/framework authority.
6. QC-owned Stage 3 evidence after orchestrator handoff - confirm it is created
   by `quality-control-agent`, not Project or Gearbox, and uses three distinct
   non-image buckets.

## Verification

Run from `D:\workspace\cocos-games\giai-do-vit`:

```powershell
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/project-framework-learning.mjs validate --project . --checkpoint stage3-logic-only-qc-adoption-20260723
node tools/agent-workspace.mjs validate --project . --full --json
git -c core.safecrlf=false diff --check -- docs/README.md docs/project/QUALITY-POLICY.md docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md docs/project/SNAPSHOT-POLICY.md docs/project/COCOS-TOOL-OPERATING-DECISION-20260722.md docs/project/FRAMEWORK-BOUNDARY.md docs/project/STAGE-3-PLAN.md docs/project/ACCEPTANCE.md docs/project/REVIEW-GUIDE.md docs/project/FRAMEWORK-IMPROVEMENTS.yaml
```

Expected: layered docs and learning checkpoint pass; workspace is valid with
zero errors; each of the six new Project acceptance IDs occurs exactly once in
`ACCEPTANCE.md`; old decision bytes remain unchanged; scoped diff has no
whitespace errors.

The separate approved framework worktree has already passed
`test:agent-workspace` (15 total: 14 pass, one Windows symlink skip, zero fail),
`validate-skills` 17/17, create-game smoke and generated-game full validation
with zero errors/warnings. Those verify the exact control-plane commit only;
they are not Stage 3 QC evidence.

## Limitations and handoff

This Project task does not edit workspace/check/QC artifacts, complete a
producer, build/boot Stage 3, perform manual visual review, create a commit or
snapshot, merge/release the framework, or change game-kit runtime/version. The
orchestrator owns the workspace hash insertion and official check transition;
the stable QC owner then creates Stage 3 plan/preflight. Current Stage 3 core
commit is `ceb054bffbe43686de68e5c54c5742fbc5ab151b`; this adoption has no
separate commit yet. Next unopened gate: **Gate 3**. Next unopened stage:
**Stage 4**.
