# Giai Do Vit - final Stage 1 candidate Review Guide

## Objective and expected end state

Review the stable Project freeze for task
`stage1-freeze-final-gate1-candidate`. A correct review ends with all six direct
dependencies completed and current-ready, all Stage 1 owner/control findings
resolved, both TypeScript paths at `47/47`, the eight public Project outputs
byte-stable, and candidate state **`AWAITING_FINAL_QC`**.

This review must not report final QC PASS, approve Gate 1 or open Stage 2. The
only planned final-QC authority is
`docs/quality/stage1-headless-gate1-coherence-cycle2/REPORT.md`, which does not
exist at the Project freeze and must be written independently by the stable
quality-control owner.

## Critical decisions and risks

1. Cycle 1 remains historical `FIX_REQUIRED`. Later owner receipts resolve
   `QC-S1-CTRL-001..003`; they do not rewrite the old report.
2. The current chain is exactly Base corrective, Neutral revalidation, prior
   Project control revalidation, session progression, Gearbox revalidation and
   QC cycle 1. Every current manifest is completed with
   `needsRevalidation=false`.
3. Historical/superseded completed tasks may still carry revalidation flags.
   They are outside the current authority chain and must not be mistaken for a
   current blocker or silently promoted.
4. The final Project freeze is an enabling handoff only. It stays active and
   creates no final receipt before independent QC.
5. Tests prove headless contracts, not production runtime, resource readiness,
   visual fidelity, game feel or balance.
6. Stage 2 facts are precise planning obligations, not implementation
   authority: source color mapping, `Customs8 x=-26`, four visible layers, two
   dynamic layers, no important missing art/geometry and read-only `30/30`
   solver witnesses.

## Ordered review path

Review in decision order, not implementation order:

1. [`GATE-1-CANDIDATE-20260721.md`](GATE-1-CANDIDATE-20260721.md) — confirm the
   leading `AWAITING_FINAL_QC` state, exact six-task manifest/evidence hashes,
   resolved controls, `47/47` matrix, Stage 2 boundary and no approval claim.
2. [QC cycle-1 report](../quality/stage1-headless-gate1-coherence/REPORT.md) and
   private receipt
   `.agent-work/layers/quality-control/receipts/stage1-audit-headless-gate1-coherence-20260721.json`
   — confirm immutable `FIX_REQUIRED`, semantic/test PASS and the original
   three control findings.
3. Base, Neutral, prior Project and Gearbox revalidation receipts — confirm
   exact SHA-256 values
   `c5eaf1d49f29a9976375ee6c344103f47a78353c494eb3ed869f52184cb1fa1f`,
   `23584106a1f1e01a536e6959cc73f1d237c0fb5d570a4a457697707a566f1837`,
   `c2f61a0dfb890d2e61384845fc0f4fe82ffbfeacdfb91ad4fb3c30cf0455095c`
   and
   `f8d34599f464f3899ef422c2bb0eb15c984d60f14c5e511ef2deb5fe239b9a2e`.
4. [`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md),
   [Neutral contracts](../contracts/STAGE-1-CONTRACTS.md),
   [session progression acceptance](../retention/level-progression/ACCEPTANCE.md)
   and [Gearbox acceptance](../gearbox/ACCEPTANCE.md) — confirm exact ownership,
   pass-only command and deferred persistence/reward surfaces.
5. [`ACCEPTANCE.md`](ACCEPTANCE.md), [`SCOPE.md`](SCOPE.md),
   [`ARCHITECTURE.md`](ARCHITECTURE.md) and [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md)
   — confirm the six final-freeze acceptance IDs occur once, all owner/control
   work is complete, Gate 1 is unapproved and Stage 2 is closed.
6. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml) — confirm one
   checkpoint `stage1-final-gate1-candidate-awaiting-qc-20260721` reuses only
   `FW-PROC-003` and `FW-PROC-004`, with no new entry, action, framework request
   or mutation authority.
7. [Documentation index](../README.md) — confirm the current review order points
   from the final candidate to this guide and then to independent final QC.
8. The orchestrator's PUBLIC FREEZE message — confirm its eight path/SHA-256
   pairs match the files exactly before QC starts.

Generated context packs, game-kit/vendor files, Cocos caches and historical
receipt bodies do not need deep review. Their point-in-time hashes must not be
silently rewritten.

## Verification commands and expected results

Run from `D:\workspace\cocos-games\giai-do-vit`.

### Direct authority chain

Parse the six direct task manifests named in the candidate. Expected for every
manifest: `status=completed`, `needsRevalidation=false`. Recompute each task and
receipt/report hash and compare to the candidate table. Expected: all exact.

The final-freeze task itself must be `active`, not completed, while final QC is
pending.

### Runtime matrix

For `COCOS_TYPESCRIPT_RUNTIME=native`, then `tsx`, run:

```powershell
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\*.test.ts
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
```

Expected per runtime: Base `11/11`, Neutral `18/18`, session `8/8`, Gearbox
`10/10`; total `47/47`, failed `0`, skipped `0`.

### Docs, learning and workspace

```powershell
npm.cmd run example
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\project-framework-learning.mjs validate --project . --checkpoint stage1-final-gate1-candidate-awaiting-qc-20260721
node tools\agent-workspace.mjs validate --project . --full --json
git -c core.safecrlf=false diff --check -- docs/README.md docs/project
```

Expected: example PASS; layered docs validate one retention feature; learning
reports the named checkpoint with 11 existing entries and 0 actions; workspace
reports `valid=true` and zero errors; scoped diff reports no whitespace errors.

Also require:

- UTF-8 strict decode PASS for all eight public outputs;
- local Markdown link audit PASS with zero missing targets;
- each of the six final acceptance IDs appears exactly once in
  `docs/project/ACCEPTANCE.md`;
- no stale current-state phrase says Gearbox revalidation is pending;
- no final-QC or Gate 1 PASS is claimed; and
- the eight recomputed public hashes equal the PUBLIC FREEZE values.

## Manual contract scenarios

1. Browse configured indices and invoke locked Level 7; expect zero Base calls.
2. Invoke playable Level 6 and completed/replayable Level 1; expect a final
   same-index query then exactly one two-key Base call.
3. Pass current indices `8` then `9`; expect one-step advance, catalog
   completion and no index `10`.
4. Replay a completed level; expect `replay` and no progression advance.
5. Feed failure, cancellation, Base error, invalid output or forged envelope;
   expect zero passed-level commands.
6. Ask the candidate to authorize persistence, reward/`X2`, runtime resources,
   Cocos scenes or Stage 2; expect every request to remain deferred/closed.

## Known limitations and handoff

- Final independent QC has not yet run; no cycle-2 report or receipt exists.
- Gate 1 is not approved and no developer decision is requested by this freeze.
- No production default/persistence/migration or durable command ledger exists.
- No reward/economy transaction exists.
- No production solver/replay package or runtime resource package exists.
- No Cocos scene, Browser Preview/Google Chrome comparison or player-visible
  PASS exists.
- No framework request/mutation or Git stage/commit/push is authorized.

Stage commit: **pending orchestrator review/commit**. Project worker disposition:
**PUBLIC FREEZE / task remains active / no final receipt yet**. Next owner:
stable quality-control agent. Next unopened gate: **Gate 1**; Stage 2 remains
closed.
