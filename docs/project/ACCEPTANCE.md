# Giai Do Vit - acceptance index

## Current decision state

| Boundary | State | Meaning |
| --- | --- | --- |
| Corrected Gate 0 | **READY_FOR_DEVELOPER_APPROVAL** | Current Reference, QC, Base and Project evidence is coherent enough for a developer decision; it is not approved. |
| Stage 1 | **PAUSED** | Historical WIP is preserved but not current contract evidence. |
| Gate 1 | **CLOSED** | Requires a newly approved Gate 0 and refrozen owner contracts. |
| Stage 2 | **CLOSED** | No runtime work is authorized. |
| Runtime/gameplay implementation | **CLOSED** | Candidate reports `runtimeApproved=false`. |

Project-level PASS below means the headless document/evidence condition was
met. It never means developer Gate 0 approval, current Stage 1 contract freeze,
resource preflight, legal-play proof or player-visible QC PASS.

## Corrected Gate 0 acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-G0-REOPEN-001` | **PASS** | Gate 0 is reopened as a source-aligned correction and now marked `READY_FOR_DEVELOPER_APPROVAL`; Stage 1 remains paused and later gates/runtime closed. |
| `PRJ-G0-CONFIG-001` | **PASS** | Candidate config version `2.0.0-gate0-candidate-source-aligned`, canonical digest `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`, exact lookup/fail-closed policy and `runtimeApproved=false` are consistent across Project and Base evidence. |
| `PRJ-G0-LEVELS-001` | **PASS** | Ten explicit complete boards map `C1..C8,C3,C4`; configured totals are 132 plates/498 holes/166 triples, separated from eight unique source layouts totaling 104/393/131. |
| `PRJ-G0-DURATION-001` | **PASS** | Per-level values `75,105,200,175,150,175,235,310,200,175` sum to 1,800 seconds and are explicitly provisional/unmeasured, never a countdown; later 27-33 minute acceptance requires at least five qualified players x three seeds with failures/retries/cancellations retained. |
| `PRJ-G0-TARGETS-001` | **PASS** | QC authority is exactly bounded to `REF-RT-001..011`, console-only `REF-RT-012` and `USER-PORTRAIT-001..011`; portrait gaps, viewport limits and blocked production preflight are explicit. |
| `PRJ-G0-REVIEW-001` | **PASS** | The Project Review Guide leads with the candidate objective, risks, decision-order files, exact verification commands/results, limitations, pending stage commit and next developer decision. |
| `PRJ-FL-G0-CORRECTIVE-001` | **PASS / HISTORICAL** | Withdrawal checkpoint `gate-0-reference-withdrawal-20260720` and `FW-PROC-006` remain unchanged evidence of the rollback; no history is rewritten. |
| `PRJ-FL-G0-REBASE-001` | **PASS** | Non-final checkpoint `gate-0-source-aligned-rebase-ready-20260720` records this ready-for-review correction without duplicating a framework root cause, creating a framework request or authorizing mutation. |

Gate verdict: **PENDING EXPLICIT DEVELOPER DECISION**.

## Stage 1 work-control acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S1-SCOPE-001` | **PASS (pause/plan only)** | Stage 1 scope is limited to post-approval contract refreeze; no runtime or supplement-only feature work is opened. |
| `PRJ-S1-ARCH-001` | **PASS (pause/plan only)** | Stable owner order and Base/Neutral/Gearbox/progression boundaries are explicit; historical WIP is parked and requires revalidation. |
| `PRJ-S1-ACCEPT-001` | **PASS (pause/plan only)** | Gate 1 requires owner receipts, focused tests and independent coherence review after corrected Gate 0 approval; no prior Stage 1 evidence is promoted. |
| `PRJ-S1-PLAN-001` | **PASS (pause/plan only)** | Stage 1 remains paused until explicit developer approval, then Base and Neutral refreeze before Gearbox and progression. |

These four results validate the plan boundary only. **No current Stage 1
contract or implementation is accepted.**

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
- Stage 1 still paused.

Detailed Base acceptance remains in
[`../base-layer/ACCEPTANCE.md`](../base-layer/ACCEPTANCE.md).

## Required source-aligned boundary checks

The corrected candidate fails review if any current Project output:

- describes the withdrawn supplement or its targets as current authority;
- says the historical Gate 0 approval currently authorizes work;
- says Gate 0 is already approved or Stage 1 active;
- reports a catalog identity other than the version/digest above;
- replaces full boards with phases or reports old 122/462 totals;
- adds landscape, drag/rotation, seven-slot/two-lock rack, display timer,
  numeric lock or supplement-only result/meta mechanics;
- permits screenshot/OCR/scene/previous-output/source-formula/modulo/default
  runtime level construction;
- treats 1,800 seconds as measured, a countdown or proof of 27-33 minutes;
- calls evidence-integrity PASS a production resource or player-visible PASS;
- treats historical Neutral/Base/Gearbox/progression WIP as current contracts.

## Approval and later-gate conditions

Corrected Gate 0 changes from ready to approved only when the developer gives an
explicit decision against the reviewed current baseline. After approval, the
orchestrator refreshes context and stable owners refreeze Base and Neutral,
then Gearbox and finite progression. Gate 1 remains closed until all those
owner receipts, focused tests and an independent cross-owner coherence audit
are present and explicitly approved.

Stage 2 additionally requires approved runtime resources, solver/legal replay,
production APIs/Lab, task-specific QC preflight and later Gate 1 approval.

## Known open evidence

- no developer approval of this corrected candidate;
- no current TypeScript contract freeze;
- no legal-play solver/replay proof;
- no production scene/prefab/font/audio/import inventory;
- no Cocos Browser Preview or Google Chrome comparison;
- no measured five-player/three-seed duration cohort;
- no formal visual, motion, audio, physics, responsive or performance tolerance.

The next required decision is **developer approval or rejection of corrected
Gate 0**, not Gate 1.
