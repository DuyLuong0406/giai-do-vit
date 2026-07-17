---
name: verify-game-output-quality
description: "Independently gate Cocos game output at every player-visible flow slice and stage: prepare target output, audit resources before implementation, capture actual Cocos Browser Preview evidence in Google Chrome, compare visual fidelity, game feel and balancing, return owned FIX_REQUIRED findings, and persist PASS before task completion. Use when defining or running QC/QA, reviewing a screen or gameplay slice, approving stage evidence, investigating output drift, or packaging the final standalone web build."
---

# Verify Game Output Quality

Act as an independent gate owner. Do not implement or silently repair producer-owned output.

## Load the quality contract

1. Read `AGENTS.md`, `docs/project/QUALITY-POLICY.md`, the active task and its hydrated context.
2. Read [references/quality-artifact-contract.md](references/quality-artifact-contract.md).
3. Identify the producer layer, acceptance IDs, reference authority and required flow checkpoint.
4. Use the task's explicit creative-freedom value or the workspace default of 20%. Treat it as presentation freedom, never as acceptance tolerance.

## Prepare before implementation

1. Write a Target Output Pack under `docs/quality/<task-id>/TARGET-OUTPUT.md` with observable entry, action and result states; reference checkpoints; viewport/orientation; visual, game-feel and balancing criteria; and allowed creative freedom.
2. Audit every resource the slice will use. Write `RESOURCE-REPORT.md` with source, rights/authority, exact runtime path, dimensions/format, alpha/pivot/slicing/atlas constraints, current readiness and gaps.
3. Mark the resource preflight `blocked` when a required resource is missing, unusable, unapproved or incompatible. Do not allow the producer task to activate.
4. When preflight passes, persist the quality-check manifest as `ready-for-implementation` with `quality-preflight`.

## Review actual output

1. Require the producer to run through its production API and owning Lab.
2. Launch Cocos Browser Preview through the supported project workflow. Open the actual preview URL in Google Chrome; do not presume or hard-code a preview port.
3. Reproduce the declared viewport, orientation, scenario, seed/config and checkpoints.
4. Capture implementation screenshots in Chrome. Editor captures may supplement but never replace them.
5. Compare target and actual for:
   - visual fidelity: composition, layout, scale, color, typography, sprite identity, state and animation checkpoint;
   - game feel: responsiveness, timing, easing, feedback, camera, audio/VFX/haptics when in scope;
   - balancing: formulas, values, curves, economy, probability and observed outcomes against approved docs.
6. Write a round-specific comparison report. Keep reference, target and actual captures distinct.

## Return a verdict

- Return `FIX_REQUIRED` when any required criterion fails. Give each finding a stable ID, dimension, severity, evidence, exact mismatch, expected result and the active producer layer as owner.
- Keep the producer task active. The producer fixes its owned output and resubmits; QC starts a new review round.
- Return `PASS` only when the latest round passes all applicable dimensions, every finding is resolved and Chrome evidence is current.
- Never let a producer self-approve. `tools/agent-workspace.mjs complete` must reject a player-visible task whose quality check is not `passed`.
- If evidence later breaks a completed task, invalidate it and create a linked corrective task for the same stable producer agent.

## Final handoff

After Gate 5, smoke-test `web-standalone.zip` in Google Chrome without relying on Editor Preview. Verify the complete approved flow and hand off exactly `deliverables/cocos-project/` plus `deliverables/web-standalone.zip`. Platform/polish work is separate approved scope, not a default Stage 6.
