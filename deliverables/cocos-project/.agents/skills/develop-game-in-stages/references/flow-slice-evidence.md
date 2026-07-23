# Flow-sliced layer delivery and evidence

Use this standard whenever implementing Base Layer, Gearbox, retention or integration behavior.

## Choose slices from the flow

1. Extract the ordered player/system flow from the owning GD, user-flow, acceptance and reference evidence.
2. Define each slice as one contiguous transition from a known entry state through an action to an observable result.
3. Start a slice from the verified output of the previous slice. Do not group work merely because files, classes or subsystems are similar.
4. Record each slice before coding with a stable ID, entry state, action, expected output, owning acceptance IDs and required evidence.
5. Treat invisible config/contracts/tooling as enabling work, not as a completed player-flow checkpoint. Keep it bounded and identify the first observable slice that consumes it.
6. For a player-visible slice, link a QC-owned quality-check ID before activation.

Do not describe the target as "minimal" or "maximal". The target is the complete documented flow, delivered and verified in order.

## Required output per slice

Every completed slice must provide:

- a runnable output through the owning production API and Lab;
- automated tests for deterministic rules, errors and changed invariants;
- structured evidence such as immutable input, output, state snapshot, trace or replay checksum;
- text evidence describing exact commands/scenarios, results, acceptance IDs, limitations and the next unopened flow step;
- actual implementation screenshots for entry/result/action/error states when evidence mode is `chrome-visual`; logic-only QC records no screenshots;
- independent reference checkpoints for clone work, captured from the supplied source/build rather than generated from clone constants;
- a separate commit whose scope matches the slice.
- a passing independent quality check for every player-visible output.

Store the evidence under `docs/evidence/<layer-id>/<slice-id>/` using:

```text
REVIEW.md
input.json or input-digest.txt
output.json, state-snapshot.json or trace.json
test-output.txt
screenshots/                   # chrome-visual only
|-- 01-entry.png
|-- 02-action.png
|-- 03-result.png
`-- 04-error.png               # when the slice owns an error path
```

Omit `screenshots/` entirely in logic-only mode. Its independent objective evidence belongs in the QC-owned folder described below.

QC-owned Chrome comparison artifacts or logic/runtime/build verification artifacts live separately under `docs/quality/<task-id>/`; do not let the producer overwrite them.

## Selected-mode preflight

Before player-visible implementation, resolve the evidence mode while keeping `quality.mode: player-visible`.

In `chrome-visual`, QC writes a Target Output Pack and audits all intended images, sprites, fonts, audio, VFX, animation frames, atlases and data-driven presentation resources. The Resource Report records authority, exact runtime path, format/dimensions, alpha/pivot/slicing/import constraints, intended checkpoint and readiness.

Missing, unusable, unapproved or incompatible required resources make the quality check `preflight-blocked`. Placeholder use must be explicit in the approved presentation mode.

In `logic-only`, require workspace project-owner approval, a deterministic verification plan and an execution preflight for tests, the production API/Lab route, runtime boot and web build. Resource/art readiness and visual suitability are outside automated QC and remain separate project-owner review concerns.

Use only files that materially help review. Large immutable catalogs may be linked by version and digest instead of copied.

## Evidence-mode rules

- `chrome-visual`: capture acceptance screenshots from the owning Lab through Cocos Browser Preview in Google Chrome using the same production API and presentation adapter. Record the actual URL, Chrome, viewport/orientation, scenario, seed/config and checkpoint; never presume a port. Editor captures may supplement but never replace Chrome evidence.
- `logic-only`: record distinct, non-image logic, runtime and build evidence. Do not perform interactive visual browser inspection, capture screenshots, record a viewport or score visual/game-feel/balancing dimensions. Headless browser automation may produce objective boot/runtime logs or machine-readable traces only. Subjective dimensions remain unassessed.
- Never use a mockup, generated image, reference screenshot or clone constant as evidence that the implementation works.
- Enabling work without observable runtime output remains `enabling-only`. Logic-only does not convert enabling or headless work into a completed player-visible flow.
- Keep reference and implementation evidence separate. A clone screenshot, trace or constant cannot be reused as its own oracle.
- Exact-commit project snapshots may support separate developer review but do not change QC, task, gate or release state.

## Movement slice evidence

For any moving gameplay/UI element, objective evidence must show more than start and end coordinates. Record:

- source-backed movement state and ordered route or waypoints;
- axis/turn constraints and coordinate space transforms;
- speed or duration, interpolation/easing and collision response;
- sprite frame, rotation, facing, scale and pivot behavior for every route leg;
- reference and implementation checkpoints at the same normalized times or states.

In exact-clone mode, stop the slice when these details are absent or inferred. Return to reference extraction instead of inventing a diagonal route, tween, rotation or sprite swap.

## Slice gate

Before opening the next slice, require:

1. The runnable output matches the documented transition.
2. Automated tests and invariant checks pass.
3. Text and structured evidence are current; Chrome visual evidence is also current when `chrome-visual` is selected. Link the selected-mode evidence from the slice Review Guide.
4. Known gaps are confined to later flow steps rather than hidden inside the completed transition.
5. Player-observable behavior has project-owner review when the project workflow requires it.
6. Independent QC has persisted selected-mode `PASS` with every finding resolved. Logic-only PASS covers logic/runtime/build only and makes no visual, game-feel or balancing claim.

After the final slice, replay the full ordered flow without test-only state mutation, collect end-to-end evidence, and apply the owning layer gate. Passing individual slices never replaces the final layer gate.
