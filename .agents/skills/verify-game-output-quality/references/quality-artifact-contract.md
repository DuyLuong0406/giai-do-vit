# Quality artifact contract

Use one QC-owned folder per player-visible producer task:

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

Store the machine-readable check at `.agent-work/quality/<quality-check-id>.json`. The task declares `quality.mode: player-visible` and links that ID.

## Target Output Pack minimum

- producer task/layer and acceptance IDs;
- reference artifact IDs and authority;
- entry, action, result and error checkpoints;
- viewport, orientation, scenario and deterministic seed/config where applicable;
- required visual states and animation/movement checkpoints;
- response/timing/feedback expectations for game feel;
- balancing formulas, values, curves and observable expected outcomes;
- effective `creative_freedom_percent` and explicit allowed/forbidden deviations.

## Resource Report minimum

List every resource before implementation: stable resource ID, source artifact/license authority, original and runtime paths, type/format, dimensions, alpha, pivot, slicing/atlas, compression/import settings, intended checkpoint, reuse/generate/replace decision and readiness. Conclude with `PASS` or `BLOCKED`; never hide missing resources behind placeholders unless placeholder use was explicitly approved.

## Comparison report minimum

Record runtime URL, Google Chrome version/session, viewport, orientation, scenario, seed/config, capture time, target/reference links and actual evidence paths. For visual, game feel and balancing, state PASS/FAIL/NOT_APPLICABLE with measurements or observable evidence. List findings and the exact retest path.

## Verdict semantics

- `preflight-blocked`: target exists but resources cannot support implementation.
- `ready-for-implementation`: target and resource report exist; resource preflight passes.
- `fix-required`: the latest Chrome review failed and contains open producer-owned findings.
- `passed`: the latest Chrome review passes all applicable dimensions and has no open findings.

Creative freedom is not a pixel/timing/balance tolerance. Any numeric tolerances must come from approved owning specifications.
