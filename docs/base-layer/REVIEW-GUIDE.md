# Review Guide — Replacement Gate 0 Base design

## Objective and expected end state

Confirm that the reopened Base Layer baseline is an evidence-traceable,
configuration-only design for exactly ten levels and approximately thirty
minutes of first-clear play. The expected end state is:

- every executable Base element has an authoritative config mapping;
- every level is an explicit immutable catalog entry, including Levels 9/10;
- screenshots and runtime output have zero construction authority;
- source facts and target-first project proposals remain distinguishable;
- the 1,800-second curve has a measurable playtest protocol;
- Stage 1 contract revalidation and Stage 2 runtime/QC remain unopened.

This review does not approve a Cocos implementation or claim that the target
images already match a playable build.

## Critical decisions and risks

1. The source contains eight layouts; the product proposal contains ten
   explicit entries. Levels 9/10 reuse `Customs2`/`Customs3` deliberately and
   cannot depend on the source modulo formula.
2. The landscape unified rack, rotation, phases, locks, English tutorial copy
   and nonterminal display timer are target-first project proposals, not
   recovered source behavior.
3. `Epic!`, emoji, `+50`, coin totals, map, energy, shop and progression locks
   are outside Base even when their checkpoint IDs correlate to a level.
4. The 30-minute target is a first-clear measurement budget. It is not a
   countdown or terminal rule.
5. Content-addressed `docs/reference` paths are Stage 0 imports only. Shipping
   Cocos must package a complete project-owned snapshot and have no docs,
   inputs, agent-work or external-framework runtime dependency.
6. Catalog `1.0.1-gate0-proposed` corrects a confirmed P1: global color
   shuffling could split non-triple counts into an independently completed
   phase. Every revision-2 level now declares phase-local inventory/shuffle with
   one stream continued in configured phase order.
7. The validator closes safe-area/copy/tutorial/phase/QC references and checks
   13 phases × 3 seeds for triple-count compatibility. It does **not** prove
   legal action-order solvability, Cocos resource readiness, game feel, physics
   parity or visual fidelity.
8. The preserved Stage 1 neutral output still models source boxes/tray and
   modulo layouts. Its owner must revise/revalidate it after Gate 0 approval;
   this Base task does not edit cross-layer contracts.
9. The later provider ZIP is 99/99 byte-identical to the canonical extraction.
   It adds provenance and requires rehydration, not design invalidation.

## Ordered review path

Review decision-bearing evidence in this order, which intentionally differs
from implementation order:

1. [ACCEPTANCE.md](ACCEPTANCE.md) — confirm the phase objective, status
   vocabulary, every required `BL-*` ID and the separation between design pass
   and deferred runtime/QC proof.
2. [LEVEL-CONFIG.md](LEVEL-CONFIG.md) and
   [level-config.schema.json](config/level-config.schema.json) — confirm all
   settings needed to author one level, closed shapes, phase assignment scope,
   single-stream ordering, typed safe-area/copy registries, exact loading
   sequence, hard-fail behavior and forbidden data sources.
3. [LEVEL-CATALOG.md](LEVEL-CATALOG.md) and
   [level-catalog.proposed.json](config/level-catalog.proposed.json) — confirm
   version `1.0.1`, ten revision-2 entries, exact source selections/phase
   counts, explicit Levels 9/10, target coverage and exact 1,800-second sum.
4. [CONFIG-CENSUS.md](CONFIG-CENSUS.md), [ELEMENTS.md](ELEMENTS.md) and
   [DATA.md](DATA.md) — confirm configuration authority, element ownership,
   immutable resolved snapshots, runtime-only state and output exclusions.
5. [GD.md](GD.md), [MECHANICS.md](MECHANICS.md),
   [BALANCING.md](BALANCING.md), [INPUT-OUTPUT.md](INPUT-OUTPUT.md),
   [TECH.md](TECH.md), [UI-UX.md](UI-UX.md) and [LAB.md](LAB.md) — confirm
   player loop, transactions, duration protocol, contract-revalidation impact,
   shipping boundary, presentation conflicts and future production-API Lab.
6. [reference level evidence](../reference/base-layer/LEVEL-EVIDENCE.md),
   [reference config census](../reference/base-layer/CONFIG-CENSUS.md),
   [target manifest](../reference/evidence/targets-20260720/manifest.json) and
   [provider archive verification](../reference/evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md)
   — confirm source counts/hashes, target-only authority and no archive delta.
7. [QC target output](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md)
   and [QC resource report](../quality/stage0-level-config-baseline/RESOURCE-REPORT.md)
   — confirm all 15 images are offline targets and future player-visible
   resource preflight remains blocked.
8. The Base task receipt under `.agent-work/layers/base-layer/receipts/` —
   confirm changed-path ownership, hashes, validation results, limitations and
   that no worker lifecycle/gate/commit action is claimed.

## Verification

Run from the game Git root.

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
```

Expected: `valid: true`, `AJV draft 2020-12 PASS`, config
`1.0.1-gate0-proposed`, 10 levels, 13 phases, 8 source layouts, 1,800 expected
seconds, 3 seeds, 39 seeded phase-inventory checks and 1,518 semantic
assertions. The diagnostic reproduces legacy Level 3 seed-0 phase-1 counts
`yellow=2, green=4, pink=6, orange=5, brown=4`.

```powershell
node tools\validate-reference-package.mjs --package inputs\game-reference --json
node tools\validate-reference-package.mjs --package inputs\game-reference-supplement-20260720 --json
node tools\validate-reference-package.mjs --package inputs\game-reference-archive-20260720 --json
```

Expected: every package is non-invalid with zero errors; the original and both
later packages report only their declared evidence gaps.

```powershell
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --full --json
```

Expected after the orchestrator completes and repins the active task: layered
docs pass and the full workspace returns `valid: true` with zero errors.
While this worker task is active, the workspace validator may report expected
active-output/repin warnings; those are lifecycle evidence, not a design pass.

```powershell
git diff --check -- docs/base-layer .agent-work/layers/base-layer
```

Expected: no whitespace errors. Existing line-ending notices are informational.

Manual scenarios:

1. Inspect all ten catalog rows and confirm each resolves without a screenshot,
   prior output or modulo fallback.
2. Delete/corrupt a temporary copy of an entry/reference—including safe area,
   copy key, tutorial target or phase/QC target—and confirm the semantic
   validator fails rather than manufacturing a board or fallback label.
3. Confirm Levels 1–5 point to the intended Base checkpoints, Levels 6–9 are
   map-only for current target coverage and Level 10 has no supplied image.
4. Sum per-level targets and confirm 1,800 seconds; inspect timer config and
   confirm expiry is nonterminal.
5. Confirm every source plate/archetype/audio identity is traceable and every
   target-only resource remains explicitly blocked rather than silently faked.
6. Confirm every level declares `assignmentScope: per-phase` and
   `single-stream-configured-phase-order`; review the 39 phase/seed checks as
   triple-count evidence only, then confirm the Stage 2 solver/replay blocker is
   still present.

## Known limitations and out-of-scope work

- No Base runtime, Cocos scene, Lab implementation, solver/legal replay, gameplay
  test, Browser Preview capture, Chrome comparison or standalone build exists
  in this Stage 0 task.
- Target-only rack/HUD/lock/phase-dot assets, font/copy, actual landscape
  viewport and Levels 6–10 board targets remain unresolved future preflight.
- Cocos 2-to-3 physics, collision ordering, transfer easing, simultaneous input,
  audio mix and effective performance remain Stage 2 test/QC obligations.
- Result/economy/map/progression/energy/shop/platform behavior is owned outside
  Base and must not be reviewed as a hidden level setting.
- Raw reference packages, generated Cocos caches and vendor/engine bundles do
  not require deep implementation review and must remain unchanged.
- Private scratch validators are evidence helpers; production runtime must not
  import them.

## History, stage commit and next gate

The earlier Gate 0 commit `9792254` and unapproved Stage 1 proposal commit
`203bda5` remain historical evidence; this corrective work does not rewrite
them. The orchestrator records the replacement Stage 0 commit only after all
owners and validators pass.

Next unopened gate: **replacement Gate 0 developer approval**. After approval,
Stage 1 must revalidate/freeze neutral contracts against this catalog before
Stage 2 Base implementation may activate.
