# Giai Do Vit - logic-only automated QC decision

## Decision

| Field | Value |
| --- | --- |
| Authority | Developer-authored operational direction |
| Effective date | `2026-07-22` |
| Applies to | Codex-run automated QC from this date forward |
| Automated scope requested | Logic and runtime checks only |
| Automated scope excluded | Screenshot capture and judgments of visual fidelity, game feel or balancing |
| Manual review owner | Developer, using isolated milestone snapshots |

The approved operational intent is that Codex automation executes factual
logic/runtime verification only. Codex does not capture screenshots and does
not issue subjective visual-fidelity, game-feel or balancing judgments. The
developer performs those visual/manual evaluations against the isolated
snapshots defined in [`SNAPSHOT-POLICY.md`](SNAPSHOT-POLICY.md).

This record changes the requested operating model. It does not claim that the
current project snapshot or its validators already implement that model.

## Current framework and quality-state boundary

The pinned framework still defines every player-visible task through the
Chrome-evidence quality contract in
[`QUALITY-POLICY.md`](QUALITY-POLICY.md), `.agent-work/workspace.json`, the
player-visible task/check schemas and the existing machine quality record. In
that current contract, `passed` requires the latest Google Chrome review to
pass all applicable visual, game-feel and balancing dimensions with no open
findings.

Therefore, until a separately approved, released and project-synced framework
change adds a configurable logic-only/manual-review mode:

- logic/runtime checks may run and may produce factual test evidence, but they
  do not transition a player-visible quality check to `passed`;
- `qc-stage2-base-layer-ten-levels` remains
  `ready-for-implementation`, with no completed player-visible review round;
- no current task mode, machine quality manifest, workspace setting, canonical
  quality policy, schema, validator, skill or tool is reinterpreted or edited
  by this decision;
- Gate 2 remains open as unmet work and **CLOSED / NOT APPROVED** as a gate
  verdict; and
- no automated logic result or developer-review snapshot may be reported as a
  player-visible QC `PASS`, visual `PASS` or Gate 2 `PASS` under the current
  validator.

The project learning ledger records the reusable framework gap. The
orchestrator, not this Project task, owns any later proposed framework-change
request. A report entry or proposed request never authorizes mutation of the
independent `cocos-framework` repository.

## Intended future evidence split

Once the framework supports an explicitly configured mode, the intended split
is:

1. Codex runs deterministic tests, type/contract checks, runtime traces,
   Cocos boot/compile/build checks and other objective machine assertions
   selected by the owning task.
2. A coherent major feature, completed layer checkpoint or large task bundle
   is committed and exported into one isolated snapshot from that exact Git
   object.
3. The developer opens that snapshot and owns visual/manual evaluation.
4. The developer's decision is recorded separately from automated results.
   A failed review returns work to the same producer; an accepted review has
   only the meaning granted by the future approved schema/workflow.

No screenshot or subjective comparison obligation is silently converted into
a logic assertion. Visual acceptance remains explicitly manual, not
implicitly waived.

## Acceptance oracle

This decision record passes its Project acceptance only when reviewers can
confirm all of the following:

- the effective date and requested division of responsibilities are explicit;
- the current Chrome/player-visible validator contract is described as still
  active and unsupported for logic-only `PASS`;
- the existing Stage 2 quality check remains `ready-for-implementation`;
- Gate 2 is not approved;
- the snapshot policy is linked and explicitly non-QC; and
- no framework request, framework mutation, quality-manifest mutation or task
  lifecycle change is claimed by this record.
