# Giai Do Vit - Replacement Gate 0 Review Guide

## Objective and expected end state

Review the recorded replacement Gate 0 approval and the resulting Stage 1
activation as a config-driven ten-level contract baseline, not as a playable
implementation. The expected end state is confirmation that the verbatim
developer decision is bound to the approved full commit, replacement Gate 0 is
approved, Stage 1 contract revalidation is active, and Gate 1, Stage 2 and
runtime implementation remain closed.

Passing the documented validators proves the approval/state record is coherent.
It does not approve Gate 1 or claim Cocos/Chrome quality.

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
- The exact approval sentence is bound to full commit
  `e5a2543e94b8f0280d21ae821a60a69c37292784`; `recordedAt` is the local
  persistence time, not an invented message-send timestamp.
- Stage 1 opens only ordered contract revalidation. Gate 1, Stage 2 and runtime
  implementation stay closed.
- Economy, energy, shop, wallet/coin rewards, hard badges, result/map mechanics
  and negative legacy `C_Screw` policy remain decision-pending and are not
  authorized by replacement Gate 0 approval.

## Ordered review path

Review order follows gate evidence, contracts/data ownership, behavior,
tests/evidence, then the next-stage plan.

1. [`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md)
   - Why: this is the decision/state-transition authority.
   - Confirm: exact Vietnamese sentence, actual `+07:00` recording-time meaning,
     full approved commit, Stage 1-only activation and explicit
     non-authorizations.
2. [`GATE-0-CORRECTIVE.md`](GATE-0-CORRECTIVE.md)
   - Why: this is the replacement gate evidence and supersession record.
   - Confirm: provider archive identity, eight-versus-ten distinction, exact
     load path, duration target, acceptance trace and `APPROVED` state.
3. [`SCOPE.md`](SCOPE.md)
   - Why: this separates exact source facts from target-first proposals.
   - Confirm: Cocos/web target, rights, ten-level/30-minute scope, Base boundary,
     target meta-feature decisions and unopened implementation.
4. [`ARCHITECTURE.md`](ARCHITECTURE.md)
   - Why: this fixes data ownership and cross-layer communication before code.
   - Confirm: injected catalog, exact lookup, immutable snapshot, unlock AND
     catalog condition, factual output, two-phase Gearbox and no external root.
5. [`../base-layer/LEVEL-CONFIG.md`](../base-layer/LEVEL-CONFIG.md),
   [`../base-layer/config/level-config.schema.json`](../base-layer/config/level-config.schema.json)
   and
   [`../base-layer/config/level-catalog.proposed.json`](../base-layer/config/level-catalog.proposed.json)
   - Why: these are the decision-bearing candidate data contract and data.
   - Confirm: ten complete entries, 13 phases, exact references, explicit
     Level 9/10 entries, packaged-runtime rule and no fallback pattern.
6. [`../base-layer/ELEMENTS.md`](../base-layer/ELEMENTS.md),
   [`../base-layer/MECHANICS.md`](../base-layer/MECHANICS.md),
   [`../base-layer/BALANCING.md`](../base-layer/BALANCING.md) and
   [`../base-layer/INPUT-OUTPUT.md`](../base-layer/INPUT-OUTPUT.md)
   - Why: these map config to Base objects, behavior, duration and run boundary.
   - Confirm: every element has an owner/config source, per-phase shuffle fix,
     nonterminal timer and later solver/cohort obligations.
7. [`ACCEPTANCE.md`](ACCEPTANCE.md)
   - Why: this is the cross-owner acceptance and historical-disposition index.
   - Confirm: all 11 current project acceptance rows are present: six approved
     replacement Gate 0 baseline IDs plus five approval/activation IDs; also
     confirm the deferred evidence table and historical Stage 1 IDs remain
     superseded/needs revalidation rather than current PASS.
8. [`../quality/stage0-level-config-baseline/TARGET-OUTPUT.md`](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md),
   [`../quality/stage0-level-config-baseline/RESOURCE-REPORT.md`](../quality/stage0-level-config-baseline/RESOURCE-REPORT.md)
   and
   [`../quality/stage0-level-config-baseline/TARGET-MANIFEST.json`](../quality/stage0-level-config-baseline/TARGET-MANIFEST.json)
   - Why: these independently inventory target coverage and QC blockers.
   - Confirm: 15 files/13 hashes, duplicate and coverage gaps, screenshots as
     metadata only, and future resource preflight still BLOCKED/not started.
9. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml)
   - Why: Gate checkpoints must record reusable learning without changing the
     shared framework.
   - Confirm: corrective checkpoint `gate-0-corrective-20260720`, approval
     checkpoint `gate-0-corrective-approved-20260720`, historical entries
     preserved and no new framework learning/mutation authority.
10. [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md)
   - Why: this controls the contract work now allowed.
   - Confirm: Stage 1 is active, owner order is Base/config -> neutral if needed
     -> Gearbox -> progression -> meta owner/defer, and Gate 1/Stage 2/runtime
     implementation stay closed.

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
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0-corrective-approved-20260720
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0
node tools\agent-workspace.mjs validate --project . --full --json
git diff --check -- docs/project docs/README.md .agent-work/layers/project
```

Expected: layered-doc PASS; approval, corrective and historical canonical Gate
0 learning checkpoints validate; full workspace output has `valid: true` and
zero errors; whitespace check is empty. While this enabling task remains active,
workspace validation may report only lifecycle/canonical-pack warnings caused
by its planned outputs. The orchestrator must clear them later rather than
hiding them in this guide.

### Approval, baseline, status and link audit

```powershell
$approval = [IO.File]::ReadAllText('docs\project\GATE-0-APPROVAL-20260720.md')
if (-not $approval.Contains('Phê duyệt replacement Gate 0, bắt đầu Stage 1')) { throw 'approval message mismatch' }
if (-not $approval.Contains('e5a2543e94b8f0280d21ae821a60a69c37292784')) { throw 'approved commit mismatch' }
git rev-parse HEAD
rg -n "REPLACEMENT_GATE_0_APPROVED|STAGE_1_ACTIVE|ACTIVE FOR CONTRACT REVALIDATION|Gate 1.*CLOSED|Stage 2.*CLOSED" docs/project docs/README.md
```

Expected: exact message and full-commit checks do not throw; `git rev-parse
HEAD` equals the approved baseline before these uncommitted approval-record
changes; status matches occur in the approval, gate, scope, acceptance, plan and
index documents. Run the project-local Markdown link audit used by the receipt;
expect zero missing local links.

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

- Active task: `stage1-activate-approved-replacement-gate0`.
- Project-owned task file:
  `.agent-work/layers/project/tasks/stage1-activate-approved-replacement-gate0.json`.
- Hydrated pack order is `project-core`, `framework-learning`,
  `stage1-gate0-approval-evidence`.
- Hydration estimate/budget is `26,446 / 40,000`, with every returned read-order
  entry read before editing.

## Known limitations and out-of-scope review

There is no replacement runtime implementation, Cocos scene, standalone build,
solver proof, production resource mapping, Chrome evidence, game-feel PASS or
balance cohort. Economy, energy, shop, wallet/coin rewards, hard badges,
result/map mechanics, negative legacy `C_Screw` policy, ads, analytics, ranking
and portal services are decision-pending or unopened unless separately
approved. Generated context packs, vendor output, Cocos caches and immutable raw
input files do not need deep code review and must not be edited.

## Commit and next gate

- Historical Gate 0 commit: `9792254` (superseded).
- Historical Stage 1 proposal commit: `203bda5` (preserved, invalidated as
  current authority).
- Approved replacement Gate 0 baseline commit:
  `e5a2543e94b8f0280d21ae821a60a69c37292784`.
- Approval/state-record changes: uncommitted; staging and commit remain outside
  this enabling task.
- Active stage: Stage 1 contract revalidation.
- Next unopened gate: Gate 1.
- Stage 2 and runtime implementation remain closed until Gate 1 approval.
