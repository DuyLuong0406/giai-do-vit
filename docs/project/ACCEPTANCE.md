# Giai Do Vit - acceptance index

## Current decision state

| Boundary | State | Meaning |
| --- | --- | --- |
| Corrected Gate 0 | **APPROVED** | Exact developer sentence approves full commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`. |
| Stage 1 | **ACTIVE - ORDERED CONTRACT REFREEZE ONLY** | Base -> Neutral -> Gearbox -> finite progression; historical WIP is not current evidence. |
| Gate 1 | **CLOSED** | Requires current owner contracts, focused tests, independent coherence review and later explicit approval. |
| Stage 2 | **CLOSED** | No runtime work is authorized. |
| Runtime/gameplay implementation | **CLOSED** | Catalog reports `runtimeApproved=false`; Gate 0 approval does not override it. |

Project-level PASS below means the headless document/evidence condition was
met. Only the named approval record establishes corrected Gate 0 approval. No
PASS here means a current Stage 1 contract freeze, resource preflight, legal-
play proof, runtime authority or player-visible QC PASS.

## Corrected approval and activation acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-G0-CORRECTED-APPROVAL-001` | **PASS** | [`GATE-0-CORRECTED-APPROVAL-20260720.md`](GATE-0-CORRECTED-APPROVAL-20260720.md) preserves the exact developer sentence, actual local persistence time and full approved baseline commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`. |
| `PRJ-S1-CORRECTED-ACTIVATION-001` | **PASS** | Stage 1 is active only for Base -> Neutral -> Gearbox -> finite progression refreeze; Gate 1, Stage 2, runtime/player-visible work and parked WIP remain closed or non-current as applicable. |
| `PRJ-FL-G0-CORRECTED-APPROVAL-001` | **PASS** | Non-final checkpoint `gate-0-corrected-approved-20260720` records a decision-only transition, reuses existing learning, creates no new entry/request and authorizes no framework mutation. |

## Corrected Gate 0 acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-G0-REOPEN-001` | **PASS / HISTORICAL PRE-APPROVAL** | The source-aligned correction was coherently reopened and presented for decision; the current approval record now supersedes that decision state. |
| `PRJ-G0-CONFIG-001` | **PASS** | Candidate config version `2.0.0-gate0-candidate-source-aligned`, canonical digest `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`, exact lookup/fail-closed policy and `runtimeApproved=false` are consistent across Project and Base evidence. |
| `PRJ-G0-LEVELS-001` | **PASS** | Ten explicit complete boards map `C1..C8,C3,C4`; configured totals are 132 plates/498 holes/166 triples, separated from eight unique source layouts totaling 104/393/131. |
| `PRJ-G0-DURATION-001` | **PASS** | Per-level values `75,105,200,175,150,175,235,310,200,175` sum to 1,800 seconds and are explicitly provisional/unmeasured, never a countdown; later 27-33 minute acceptance requires at least five qualified players x three seeds with failures/retries/cancellations retained. |
| `PRJ-G0-TARGETS-001` | **PASS** | QC authority is exactly bounded to `REF-RT-001..011`, console-only `REF-RT-012` and `USER-PORTRAIT-001..011`; portrait gaps, viewport limits and blocked production preflight are explicit. |
| `PRJ-G0-REVIEW-001` | **PASS** | The Project Review Guide now leads with the approval/activation objective, risks, decision-order files, exact verification commands, limitations, baseline commit and next unopened Gate 1. |
| `PRJ-FL-G0-CORRECTIVE-001` | **PASS / HISTORICAL** | Withdrawal checkpoint `gate-0-reference-withdrawal-20260720` and `FW-PROC-006` remain unchanged evidence of the rollback; no history is rewritten. |
| `PRJ-FL-G0-REBASE-001` | **PASS / HISTORICAL PRE-APPROVAL** | Non-final checkpoint `gate-0-source-aligned-rebase-ready-20260720` records the completed pre-approval correction without duplicating a framework root cause, creating a framework request or authorizing mutation. |

Gate verdict: **APPROVED** against full commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`.

## Stage 1 work-control acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S1-SCOPE-001` | **PASS (scope control)** | Active Stage 1 scope is limited to ordered contract refreeze; no runtime or supplement-only feature work is opened. |
| `PRJ-S1-ARCH-001` | **PASS (scope control)** | Stable owner order and Base/Neutral/Gearbox/progression boundaries are explicit; historical WIP is parked and requires owner revalidation. |
| `PRJ-S1-ACCEPT-001` | **PASS (scope control)** | Gate 1 requires current owner receipts, focused tests and independent coherence review; no prior Stage 1 evidence is promoted. |
| `PRJ-S1-PLAN-001` | **PASS (historical activation prerequisite)** | The plan correctly held work until explicit corrected Gate 0 approval and now governs the active Base -> Neutral -> Gearbox -> progression sequence. |

These four results remain work-control constraints. **No current Stage 1
contract or implementation is accepted by activation alone.**

## Owning evidence index

### Reference

Receipt:
`.agent-work/layers/reference/receipts/stage0-rebase-reference-after-supplement-withdrawal-20260720.json`
(`ready-for-review`). It establishes:

- source totals 8 layouts / 104 plates / 393 holes / 131 triples;
- source-aligned tap, three-box, five-tray and queue behavior;
- original runtime `720 x 1280`, DPR 1, portrait, 60 FPS;
- bounded runtime IDs `REF-RT-001..012`;
- eleven unique portrait files with partial Levels 3-5 coverage;
- direct approximate ten-level/thirty-minute config-only intent;
- no exact project candidate approval.

Detailed Reference acceptance remains in
[`../reference/INTAKE.md`](../reference/INTAKE.md) and
[`../reference/REFERENCE-ANALYSIS.md`](../reference/REFERENCE-ANALYSIS.md).

### Quality control

Receipt:
`.agent-work/layers/quality-control/receipts/stage0-rebase-qc-targets-to-current-evidence-20260720.json`
(`FIX_READY`). It establishes:

- visual targets `REF-RT-001..011` and `USER-PORTRAIT-001..011`;
- `REF-RT-012` is console-only, `visualTarget=false`;
- portrait counts by Levels 1-10 are `0,0,5,4,2,0,0,0,0,0`;
- catalog evidence integrity PASS;
- production resource preflight `BLOCKED_NOT_STARTED`;
- no machine quality check and no player-visible PASS.

Detailed QC acceptance remains in
[`../quality/stage0-level-config-baseline/TARGET-OUTPUT.md`](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md)
and its Resource Report.

### Base Layer

Receipt:
`.agent-work/layers/base-layer/receipts/stage0-rebase-source-aligned-base-design-20260720.json`
(`FIX_READY`). It establishes the candidate catalog/mechanics and reports:

- strict schema/digest validation;
- 10 boards / 8 source layouts / configured 132/498/166;
- 30 seeded board checks and 30 seeded target-queue checks;
- five Base audio cues, four negative probes and 964 semantic assertions;
- private test `1 passed / 0 failed`;
- no runtime, solver, production resources, Chrome evidence or cohort;
- the receipt's then-current Stage 1 pause is historical; activation does not
  promote its proposed contract content.

Detailed Base acceptance remains in
[`../base-layer/ACCEPTANCE.md`](../base-layer/ACCEPTANCE.md).

## Required source-aligned boundary checks

The approved corrected baseline fails coherence review if any current Project
output:

- describes the withdrawn supplement or its targets as current authority;
- says the historical Gate 0 approval currently authorizes work;
- treats approval as authority beyond ordered Stage 1 contract refreeze;
- reports a catalog identity other than the version/digest above;
- replaces full boards with phases or reports old 122/462 totals;
- adds landscape, drag/rotation, seven-slot/two-lock rack, display timer,
  numeric lock or supplement-only result/meta mechanics;
- permits screenshot/OCR/scene/previous-output/source-formula/modulo/default
  runtime level construction;
- treats 1,800 seconds as measured, a countdown or proof of 27-33 minutes;
- calls evidence-integrity PASS a production resource or player-visible PASS;
- treats historical Neutral/Base/Gearbox/progression WIP as current contracts.

## Active refreeze and later-gate conditions

The corrected Gate 0 approval activates only the orchestrator-routed Base,
Neutral, Gearbox and finite-progression refreeze sequence. Gate 1 remains
closed until all current owner receipts, focused tests and an independent
cross-owner coherence audit are present and explicitly approved.

Stage 2 additionally requires approved runtime resources, solver/legal replay,
production APIs/Lab, task-specific QC preflight and later Gate 1 approval.

## Known open evidence

- no current TypeScript contract freeze;
- no legal-play solver/replay proof;
- no production scene/prefab/font/audio/import inventory;
- no Cocos Browser Preview or Google Chrome comparison;
- no measured five-player/three-seed duration cohort;
- no formal visual, motion, audio, physics, responsive or performance tolerance.

The next unopened gate is **Gate 1**. It is not approved or ready merely because
Stage 1 activation has been recorded.
