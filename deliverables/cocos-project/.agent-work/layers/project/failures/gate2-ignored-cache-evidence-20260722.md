# Gate 2 exact-snapshot framework-learning failure

## Status and ownership

- Status: **OPEN / FIX REQUIRED**
- Observed: `2026-07-22T16:00:52.8765321+07:00`
- Owning layer: `project`
- Source task: `stage2-record-gate2-approval`
- Affected checkpoint: `gate-2`
- Affected entry: `FW-CAP-006`

This report preserves a post-completion validation failure only. It does not
apply the correction, edit the learning ledger, change task or agent state,
refresh context packs, or alter Gate 2 evidence.

## Exact reproduction

Working directory:

```text
D:\workspace\cocos-games\giai-do-vit\.agent-work\cache\review-snapshots\20260722T085811Z-a04b64f50c22-gate2\verification
```

Command:

```powershell
node tools/project-framework-learning.mjs validate --project . --checkpoint gate-2
```

The command exits `1`.

## Expected result

Gate 2 framework-learning validation passes in the clean exact-commit project
projection. Every evidence path used by checkpoint `gate-2` and entry
`FW-CAP-006` resolves from tracked project content included in a clone or exact
snapshot.

## Actual result

```text
Project framework learning validation failed for D:\workspace\cocos-games\giai-do-vit\.agent-work\cache\review-snapshots\20260722T085811Z-a04b64f50c22-gate2\verification.
{"checkpoints":28,"entries":16,"actions":0,"pendingEntries":16}
ERROR evidence-missing: Entry FW-CAP-006 evidence does not exist: .agent-work/cache/review-snapshots/20260722T081933Z-f52f7d334eb5-base-layer-stage2/MANIFEST.json.
```

## Root cause

`docs/project/FRAMEWORK-IMPROVEMENTS.yaml` lists the ignored cache artifact
`.agent-work/cache/review-snapshots/20260722T081933Z-f52f7d334eb5-base-layer-stage2/MANIFEST.json`
as evidence for `FW-CAP-006`. `.agent-work/cache` is intentionally excluded
from Git clones and exact-commit snapshot projections. The path exists only in
the live local cache, so worktree validation can pass while clean-project
validation fails with `evidence-missing`.

## Corrective acceptance

A later Project-owned corrective task passes only when it:

1. removes the ignored cache-manifest path from `FW-CAP-006` evidence;
2. retains tracked Gate approval, Base receipt and snapshot-policy evidence for
   the same root cause and does not weaken the Gate 2 logic/QC truth boundary;
3. runs
   `node tools/project-framework-learning.mjs validate --project . --checkpoint gate-2`
   successfully in the game repository; and
4. runs that same command successfully in a newly materialized exact isolated
   project projection where `.agent-work/cache` is absent.

The correction must not rewrite historical approval, fabricate visual QC,
duplicate `FW-CAP-006`, or open Stage 3.
