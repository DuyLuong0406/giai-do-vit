# Quality artifact contract

Use one QC-owned folder per player-visible producer task. The task remains `quality.mode: player-visible`; `quality.evidenceMode` selects the evidence contract. Missing evidence-mode fields mean legacy `chrome-visual`.

Store the machine-readable check at `.agent-work/quality/<quality-check-id>.json`. The quality-control agent owns this manifest and `docs/quality`; the producer may read but never edit or self-approve them.

## Chrome visual artifacts

```text
docs/quality/<task-id>/
|-- TARGET-OUTPUT.md
|-- RESOURCE-REPORT.md
|-- rounds/
|   `-- 01/
|       |-- COMPARISON.md
|       `-- chrome/
|           |-- 01-entry.png
|           |-- 02-action.png
|           `-- 03-result.png
`-- FINAL-QUALITY-REPORT.md
```

`TARGET-OUTPUT.md` records the producer task/layer, acceptance and reference IDs, entry/action/result/error checkpoints, viewport/orientation, deterministic scenario, required visual/movement states, game-feel expectations, balancing outcomes and effective creative freedom.

`RESOURCE-REPORT.md` lists every intended resource, authority, source/runtime path, format/dimensions, alpha/pivot/slicing/atlas/import constraints, checkpoint, decision and readiness. Required missing, unusable, unapproved or incompatible resources block preflight.

Each comparison round records the actual preview URL, Google Chrome session, viewport/orientation, scenario/seed/config, target/reference links, screenshot paths and visual/game-feel/balancing results.

## Logic-only artifacts

Logic-only is valid only with durable project-owner approval in workspace policy. The approval record contains `approvedBy`, `approvedAt`, `approvalEvidencePath`, `approvalEvidenceSha256` and `manualVisualReviewOwner`; the recorded hash must match before a check is created or reconfigured. It never means the task is headless.

```text
docs/quality/<task-id>/
|-- VERIFICATION-PLAN.md
|-- EXECUTION-PREFLIGHT.md
|-- MODE-TRANSITION.md          # only when replacing an untouched preflight
|-- rounds/
|   `-- 01/
|       |-- VERIFICATION.md
|       |-- logic/
|       |   `-- test-output.txt
|       |-- runtime/
|       |   `-- runtime-trace.json
|       `-- build/
|           `-- build-and-boot.txt
`-- FINAL-QUALITY-REPORT.md
```

`VERIFICATION-PLAN.md` records acceptance IDs, deterministic scenarios, commands, expected typed facts/traces and failure criteria. `EXECUTION-PREFLIGHT.md` confirms the test runner, production API/Lab route, runtime boot path and web build path are ready.

Every review round has three mandatory, distinct non-image evidence buckets:

- `logic`: deterministic rules, invariants, typed inputs/outputs, state or replay traces;
- `runtime`: production API/Cocos execution and objective boot/runtime traces;
- `build`: build result plus standalone boot or equivalent objective artifact verification.

The approval, verification plan, execution preflight, mode-transition report, round verification report and every bucket artifact are pinned by SHA-256 in the machine-readable check. Changing any pinned file invalidates validation. Finding evidence must reference a hashed artifact in the failed check's same round and bucket; it cannot introduce a mutable side file.

Each check is exactly `pass` or `fail`. Logic-only records no interactive browser session, viewport, screenshot, resource/art verdict, visual, game-feel or balancing dimension. Automated headless browser execution may produce objective boot/runtime logs or machine-readable traces, but never screenshots or a visual claim. Omitted dimensions are unassessed and cannot be inferred from QC `PASS`.

An exact-commit project snapshot may be handed to the named project owner for separate manual review. If a decision is made, have the project layer store its receipt outside QC at `docs/project/manual-visual-reviews/<snapshot-id>.md` with:

- snapshot ID, source commit and artifact path plus SHA-256;
- reviewer identity and review timestamp;
- outcome: `accepted`, `changes-requested` or `not-reviewed`;
- reviewed scenarios/checkpoints and concise notes;
- linked corrective task IDs when changes are requested.

The receipt is not written by QC and cannot mutate the quality check, producer task, gate or release state. `changes-requested` routes a new or linked corrective task to the same stable producer; it never rewrites a logic-only QC verdict.

## Verdict semantics

- `preflight-blocked`: the selected mode's required preflight cannot support implementation.
- `ready-for-implementation`: the selected mode's preflight passes.
- `fix-required`: the latest review has failed checks and open producer-owned findings.
- `passed`: the latest review passes every check required by the selected mode and has no open finding.

Chrome creative freedom remains presentation freedom, never acceptance tolerance. Logic-only has no creative-freedom verdict because it does not evaluate presentation.
