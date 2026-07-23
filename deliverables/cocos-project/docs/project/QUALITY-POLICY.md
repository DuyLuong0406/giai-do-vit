# Giai Do Vit - quality policy

## Quality owner and selected mode

`quality-control-agent` is the independent reviewer. It owns the selected
mode's plans, preflight, evidence, rounds, reports and findings under
`docs/quality`; it never edits producer-owned output and a producer never
self-approves.

### Producer visual responsibility

`logic-only` changes only the QC evidence contract. It does **not** remove the
producer's responsibility to implement, inspect and correct player-visible
visuals. The producer must use the approved reference evidence and supplied art
resources to make layout, asset mapping, state presentation and visual/runtime
consistency as accurate as possible. The developer's final visual confirmation
is an additional approval layer; it does not replace implementation or the
producer's own visual correctness checks.

The project-selected evidence mode is **`logic-only`** under the durable,
SHA-256-pinned Project approval in
[`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md).
The historical
[`QC-LOGIC-ONLY-DECISION-20260722.md`](QC-LOGIC-ONLY-DECISION-20260722.md)
remains unchanged as the predecessor that recorded intent before machine
support existed.

Workspace activation requires the exact adoption-file hash and these values:

- `approvedBy: project developer`;
- `manualVisualReviewOwner: developer`; and
- `snapshotPolicyPath: docs/project/SNAPSHOT-POLICY.md`.

The orchestrator owns that workspace transition and any official
`quality-reconfigure` operation for an untouched legacy preflight. Neither this
policy nor a producer hand-edits `.agent-work/workspace.json`, a quality check
or QC-owned evidence.

## Player-visible task identity

Visible gameplay/UI work remains `quality.mode: player-visible` and declares a
quality-check ID. `quality.evidenceMode: logic-only` changes the objective
evidence contract only; it does not make the work headless, alter mechanics,
contracts, flow, balancing or art authority, or imply a visual claim.

The legacy `chrome-visual` mode remains supported by the copied control plane
as the backward-compatible default when no evidence mode is selected. It is
not selected for this project. Do not mix the two modes in one check or change
mode after any review round or finding exists.

## Mandatory logic-only loop

1. QC verifies the project-owner approval path and matching SHA-256.
2. QC writes `VERIFICATION-PLAN.md` with acceptance IDs, deterministic
   scenarios, commands, expected typed facts/traces and failure criteria.
3. QC writes `EXECUTION-PREFLIGHT.md` covering the test runner, production
   API/Lab adapter, objective Cocos runtime path and web build path.
4. QC may persist `ready-for-implementation` only after that preflight passes.
5. The producer implements through the owning production API and Lab.
6. QC records one independent review round with three distinct non-image
   evidence buckets and hashes:
   - `logic`: deterministic tests, invariants, typed inputs/outputs and replay
     or state traces;
   - `runtime`: production API/Cocos execution, boot/runtime logs or
     machine-readable traces; and
   - `build`: build result plus standalone boot or an equivalent objective
     artifact check.
7. `FIX_REQUIRED` returns an objective logic/runtime/build finding to the same
   stable producer. `PASS` is permitted only when the latest round passes every
   selected-mode check and no finding remains open.
8. A player-visible producer task cannot complete without the current
   independent quality check at `passed`.

Each bucket must use its own artifact path; one file cannot satisfy several
buckets. Findings must cite a hashed artifact from the same failed round.

## Prohibited automated claims

QC does not require interactive visual browser inspection, capture QC
screenshots, record viewport evidence, or use subjective visual/game-feel/
balancing judgments as acceptance evidence. This does not waive producer-owned
visual implementation and verification: the producer still checks reference
alignment, resource mapping, state visibility and layout invariants while
building the feature. Automated browser execution remains limited to objective
boot/runtime logs or machine-readable traces for QC. Logic-only `PASS` covers
logic/runtime/build acceptance only and never implies visual approval.

## Developer manual review and snapshots

The developer is the separate manual visual-review owner. Exact-commit project
snapshots follow [`SNAPSHOT-POLICY.md`](SNAPSHOT-POLICY.md). Any manual decision
is Project-owned under
`docs/project/manual-visual-reviews/<snapshot-id>.md`, not QC-owned.

A snapshot or manual-review receipt never changes a QC check, task, gate or
release by itself. `changes-requested` routes a linked corrective task to the
same stable producer without rewriting the logic-only QC verdict.

## Creative freedom

`creative_freedom_percent: 20`

This value remains presentation guidance for any separate developer review; it
is not logic-only acceptance tolerance. It cannot alter approved mechanics,
user flow, timing, economy, balancing, hitboxes, contracts or required
reference identity.

## Developer tool operating boundary

The durable rule in
[`COCOS-TOOL-OPERATING-DECISION-20260722.md`](COCOS-TOOL-OPERATING-DECISION-20260722.md)
continues unchanged:

- use project-pinned Cocos Skills REST for scene, node, component, asset,
  console and build work after exact `/health` project verification;
- use the Codex in-app Browser only for objective web boot/input/route/runtime
  checks and machine-readable traces;
- capture no screenshot QC and make no subjective visual/game-feel/balance
  judgment;
- keep Computer Use disabled unless the developer explicitly re-enables one
  named action; and
- compose supported Cocos Skills REST operations when the REST surface lacks a
  convenient single operation (for example, asset creation plus scene/node/
  component wiring); the developer only confirms the final result and does not
  execute editor work. A manual action is an exceptional, explicitly approved
  fallback, never the default.

## Final baseline handoff

The baseline ends after Gate 5. Final handoff contains exactly:

```text
deliverables/
|-- cocos-project/
`-- web-standalone.zip
```

Logic-only final QC requires objective build and standalone-boot evidence. Any
separate visual/manual review remains owned by the named developer and does not
enter QC state.
