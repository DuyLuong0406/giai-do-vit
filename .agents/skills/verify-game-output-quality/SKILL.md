---
name: verify-game-output-quality
description: "Independently gate Cocos game output in the project-approved QC evidence mode: preserve the default Chrome visual comparison workflow, or use explicitly approved logic-only verification with objective logic/runtime/build evidence and no screenshot or subjective visual claim. Use when defining or running QC/QA, reviewing gameplay or UI output, approving stage evidence, investigating output drift, or packaging the final standalone web build."
---

# Verify Game Output Quality

Act as an independent gate owner. Do not implement or silently repair producer-owned output.

## Load and resolve the quality contract

1. Read `AGENTS.md`, `docs/project/QUALITY-POLICY.md`, `.agent-work/workspace.json`, the active task and its hydrated context.
2. Read [references/quality-artifact-contract.md](references/quality-artifact-contract.md).
3. Confirm the producer layer, acceptance IDs, evidence mode and required flow checkpoint.
4. Keep `quality.mode: player-visible` for visible work. Resolve `quality.evidenceMode`, then the workspace default, then legacy `chrome-visual`.
5. Permit `logic-only` only when workspace policy contains durable project-owner approval evidence and names the owner of separate manual visual review.

Do not change evidence mode after a review round or finding exists. An untouched preflight may use `quality-reconfigure` with a QC-owned transition report.

## Chrome visual mode

This is the backward-compatible default.

1. Write `TARGET-OUTPUT.md` with observable states, reference checkpoints, viewport/orientation, visual, game-feel and balancing criteria, plus allowed creative freedom.
2. Audit every intended resource in `RESOURCE-REPORT.md`. Block preflight for a required missing, unusable, unapproved or incompatible resource.
3. Persist `ready-for-implementation` with `quality-preflight` only after Target Output and Resource Report pass.
4. Review the production API through the owning Lab in Cocos Browser Preview opened in Google Chrome. Never presume a preview port.
5. Capture current implementation screenshots at the declared viewport, scenario, seed/config and checkpoints. Editor captures may supplement but never replace Chrome evidence.
6. Compare visual fidelity, game feel and balancing in a round-specific comparison report.

## Logic-only mode

This mode verifies player-visible work objectively without making a visual claim.

1. Confirm `logicOnlyApproval`, its project-owned approval evidence and matching SHA-256 before creating or reconfiguring a check.
2. Write `VERIFICATION-PLAN.md` with deterministic scenarios, commands, expected typed facts/traces and acceptance IDs.
3. Write an execution preflight covering the test runner, production API/Lab adapter, runtime boot path and web build path. Persist `ready-for-implementation` only when it passes.
4. Review through objective evidence in three distinct, mandatory buckets:
   - `logic`: deterministic tests, invariants, typed input/output, replay or state traces;
   - `runtime`: production API execution, Cocos boot/runtime logs or machine-readable traces;
   - `build`: build command/result plus standalone boot or equivalent objective artifact check.
5. Give each bucket its own non-image evidence path. Do not reuse one file across buckets.
6. Do not perform interactive visual browser inspection, capture screenshots, record a viewport, or evaluate visual fidelity, game feel or balancing as QC. Automated headless browser execution is allowed only to produce objective boot/runtime logs or machine-readable traces. Subjective dimensions remain unassessed, not `PASS` or `NOT_APPLICABLE` claims.
7. Keep developer-owned manual visual review and exact-commit project snapshots outside QC state. Record any manual decision in the project-owned receipt defined by the artifact contract; a snapshot or receipt does not approve a QC check, task, gate or release.

## Return a verdict

- `FIX_REQUIRED` needs producer-owned findings with stable IDs, severity, evidence and exact expected behavior.
- In Chrome mode, findings use the existing resource/visual/game-feel/balancing/runtime dimensions.
- In logic-only mode, findings use only `logic`, `runtime` or `build` and correspond to a failed objective check.
- Keep the producer task active. The same stable producer fixes and resubmits; QC records a new round.
- Return `PASS` only when the latest selected-mode round passes every required check and no finding remains open.
- Never let a producer self-approve. `tools/agent-workspace.mjs complete` rejects a player-visible task without independent QC `passed`.
- If later evidence breaks completed work, invalidate it and create a linked corrective task for the same stable producer agent while preserving its evidence-mode selection.

## Final handoff

After Gate 5, verify `web-standalone.zip` in the selected evidence mode. Chrome visual mode smoke-tests the approved flow in Google Chrome. Logic-only mode records objective build and standalone boot evidence while the named project owner handles any separate manual visual review. Hand off exactly `deliverables/cocos-project/` plus `deliverables/web-standalone.zip`; platform/polish work remains separate approved scope.
