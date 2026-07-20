# Giai Do Vit - Replacement Gate 0 Review Guide

## Objective and expected end state

Review the reopened Gate 0 as a config-driven ten-level product baseline, not as
a playable implementation. The expected end state is an explicit developer
decision on a complete candidate catalog, a measured 30-minute design target,
clear Base/Gearbox/retention ownership and preserved later-stage evidence gaps.

Passing the documented validators means the package is ready for that decision.
It does not approve Gate 0, reopen Stage 1 or claim Cocos/Chrome quality.

## Critical decisions and risks

- The compiled source has eight authored layouts; the product proposal has ten
  explicit catalog entries. Levels 9/10 must remain explicit references, never
  modulo or generated output.
- The expected curve totals 1,800 seconds; final acceptance is a measured
  27-33 minute aggregate with per-level `+/-20%` medians, not a timer rule.
- The 15 supplied images are QC targets only. They cannot construct levels,
  establish viewport facts or fill missing Level 10 behavior.
- A run starts only when progression unlock and exact catalog existence are both
  true. A high legacy frontier cannot create an eleventh level.
- Base owns config and factual gameplay. Result celebration, map, wallet,
  energy and shop behavior require their named external owners or explicit
  defer decisions.
- Semantic validation proves per-phase triple-count compatibility, not legal
  solvability. Solver/replay, production resources, balance playtests and Cocos
  Browser Preview comparisons are unresolved later-stage obligations.
- Historical commits `9792254` and `203bda5` are preserved but cannot be treated
  as current approval/contracts after this correction.

## Ordered review path

Review order follows gate evidence, contracts/data ownership, behavior,
tests/evidence, then the next-stage plan.

1. [`GATE-0-CORRECTIVE.md`](GATE-0-CORRECTIVE.md)
   - Why: this is the replacement gate authority and supersession record.
   - Confirm: provider archive identity, eight-versus-ten distinction, exact
     load path, duration target, acceptance trace and `PENDING` state.
2. [`SCOPE.md`](SCOPE.md)
   - Why: this separates exact source facts from target-first proposals.
   - Confirm: Cocos/web target, rights, ten-level/30-minute scope, Base boundary,
     target meta-feature decisions and unopened implementation.
3. [`ARCHITECTURE.md`](ARCHITECTURE.md)
   - Why: this fixes data ownership and cross-layer communication before code.
   - Confirm: injected catalog, exact lookup, immutable snapshot, unlock AND
     catalog condition, factual output, two-phase Gearbox and no external root.
4. [`../base-layer/LEVEL-CONFIG.md`](../base-layer/LEVEL-CONFIG.md),
   [`../base-layer/config/level-config.schema.json`](../base-layer/config/level-config.schema.json)
   and
   [`../base-layer/config/level-catalog.proposed.json`](../base-layer/config/level-catalog.proposed.json)
   - Why: these are the decision-bearing candidate data contract and data.
   - Confirm: ten complete entries, 13 phases, exact references, explicit
     Level 9/10 entries, packaged-runtime rule and no fallback pattern.
5. [`../base-layer/ELEMENTS.md`](../base-layer/ELEMENTS.md),
   [`../base-layer/MECHANICS.md`](../base-layer/MECHANICS.md),
   [`../base-layer/BALANCING.md`](../base-layer/BALANCING.md) and
   [`../base-layer/INPUT-OUTPUT.md`](../base-layer/INPUT-OUTPUT.md)
   - Why: these map config to Base objects, behavior, duration and run boundary.
   - Confirm: every element has an owner/config source, per-phase shuffle fix,
     nonterminal timer and later solver/cohort obligations.
6. [`ACCEPTANCE.md`](ACCEPTANCE.md)
   - Why: this is the cross-owner acceptance and historical-disposition index.
   - Confirm: all six current IDs, deferred evidence table and historical Stage
     1 IDs marked superseded/needs revalidation rather than PASS.
7. [`../quality/stage0-level-config-baseline/TARGET-OUTPUT.md`](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md),
   [`../quality/stage0-level-config-baseline/RESOURCE-REPORT.md`](../quality/stage0-level-config-baseline/RESOURCE-REPORT.md)
   and
   [`../quality/stage0-level-config-baseline/TARGET-MANIFEST.json`](../quality/stage0-level-config-baseline/TARGET-MANIFEST.json)
   - Why: these independently inventory target coverage and QC blockers.
   - Confirm: 15 files/13 hashes, duplicate and coverage gaps, screenshots as
     metadata only, and future resource preflight still BLOCKED/not started.
8. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml)
   - Why: Gate checkpoints must record reusable learning without changing the
     shared framework.
   - Confirm: unique checkpoint `gate-0-corrective-20260720`, entry
     `FW-PROC-004`, historical entries preserved and all dispositions pending.
9. [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md)
   - Why: this controls the first work allowed after approval.
   - Confirm: Stage 1 is closed, owner order is Base/config -> neutral if needed
     -> Gearbox -> progression -> meta owner/defer, and Stage 2 stays closed.

## Exact verification

Run each command from:

```text
D:\workspace\cocos-games\giai-do-vit
```

### Candidate catalog

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
```

Expected: `valid: true`; AJV draft 2020-12 PASS; version
`1.0.1-gate0-proposed`; ten levels, 13 phases, eight source layouts, 1,800
seconds, three seeds, 39 phase-inventory checks and 1,518 semantic assertions.
The Level 3 seed-0 whole-level-shuffle regression remains reproduced/rejected.

### Reference and target baselines

```powershell
node tools\validate-reference-package.mjs --package inputs\game-reference --json
node tools\validate-reference-package.mjs --package inputs\game-reference-supplement-20260720 --json
node tools\validate-reference-package.mjs --package inputs\game-reference-archive-20260720 --json
```

Expected: all three packages return `valid-with-gaps`, zero errors and zero
warnings; only their declared completeness gaps remain. Then inspect the current
reference/provider/QC receipts for the recorded read-only audits: provider
archive equals the canonical source at 99/99 files with zero
unsafe/mismatch/extra paths; source baseline reports eight layouts, 104 plates
and 393 holes; target baseline reports 15 PNGs, 13 hashes, duplicate 12-14,
Levels 1-5 direct coverage, Levels 6-9 map-only coverage and no Level 10 image.

### Project structure and learning

```powershell
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0-corrective-20260720
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0
node tools\agent-workspace.mjs validate --project . --full --json
git diff --check -- docs/project docs/README.md .agent-work/layers/project
```

Expected after orchestrator completion/repinning: layered-doc PASS; both the new
corrective and historical canonical Gate 0 learning checkpoints validate; full
workspace output has `valid: true` and zero errors; whitespace check is empty.
While the active project task is still open, workspace validation may report
expected lifecycle/receipt/canonical-pack warnings. The orchestrator must clear
them before gate handoff rather than hiding them in this guide.

### Manual scenarios for later activation

These are required before Stage 2, not current Gate 0 PASS claims:

1. Select unlocked index 9 with exact entry present: Preparation may start
   `level-10`.
2. Select an unlocked index 10 or remove an entry: start fails before
   interaction with zero partial board and zero Post effect.
3. Resolve the same level, seed and catalog digest twice: snapshots and
   deterministic build traces match.
4. Prove all ten revisions by solver/legal replay.
5. Run the qualified-player duration cohort and record medians.
6. For each visible slice, complete Resource Report, Cocos Browser Preview in
   Google Chrome and independent target-versus-actual QC.

## Task and context provenance

- Active task: `stage0-reopen-project-baseline`.
- Project-owned task file:
  `.agent-work/layers/project/tasks/stage0-reopen-project-baseline.json`.
- Key hydrated packs include `project-core`, `framework-learning`,
  `stage0-reference-config-baseline`, `stage0-provider-archive-source`,
  `stage0-base-config-baseline`, `stage0-quality-target-baseline` and
  `corrective-stage0-reopen-project-baseline`.
- The project receipt must record all 17 hydrated packs, `readEveryEntry: true`,
  the accepted token estimate/budget and output hashes.

## Known limitations and out-of-scope review

There is no replacement runtime implementation, Cocos scene, standalone build,
solver proof, production resource mapping, Chrome evidence, game-feel PASS or
balance cohort. Economy, energy, shop, ads, analytics, ranking and portal
services are unopened unless separately approved. Generated context packs,
vendor output, Cocos caches and immutable raw input files do not need deep code
review and must not be edited.

## Commit and next gate

- Historical Gate 0 commit: `9792254` (superseded).
- Historical Stage 1 proposal commit: `203bda5` (preserved, invalidated as
  current authority).
- Replacement Gate 0 commit: pending root/orchestrator review and commit.
- Next unopened gate: replacement Gate 0 developer approval.
- Stage 1 and Stage 2 remain closed until their respective explicit approvals.
