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
- actual screenshots from the implementation for the entry/result states and important action/error states;
- independent reference checkpoints for clone work, captured from the supplied source/build rather than generated from clone constants;
- a separate commit whose scope matches the slice.
- a passing independent quality check for every player-visible output.

Store the evidence under `docs/evidence/<layer-id>/<slice-id>/` using:

```text
REVIEW.md
input.json or input-digest.txt
output.json, state-snapshot.json or trace.json
test-output.txt
screenshots/01-entry.png
screenshots/02-action.png
screenshots/03-result.png
screenshots/04-error.png       # when the slice owns an error path
```

QC-owned target, resource and Chrome comparison evidence lives separately under `docs/quality/<task-id>/`; do not let the producer overwrite it.

## Resource preflight

Before player-visible implementation, QC must write a Target Output Pack and audit all intended images, sprites, fonts, audio, VFX, animation frames, atlases and data-driven presentation resources. The Resource Report records authority, exact runtime path, format/dimensions, alpha/pivot/slicing/import constraints, intended checkpoint and readiness.

Missing, unusable, unapproved or incompatible required resources make the quality check `preflight-blocked`. Placeholder use must be explicit in the approved presentation mode.

Use only files that materially help review. Large immutable catalogs may be linked by version and digest instead of copied.

## Visual evidence rules

- Capture acceptance screenshots from the real owning Lab through Cocos Browser Preview opened in Google Chrome, using the same production API and presentation adapter.
- Record the actual preview URL, Chrome, viewport/orientation, scenario ID, seed/config version and checkpoint. Never presume a server port.
- Editor screenshots may supplement but never replace Chrome evidence.
- Never use a mockup, generated image or reference-game screenshot as evidence that the implementation works.
- A player-visible slice cannot pass without implementation screenshots.
- If enabling work has no meaningful runtime image, mark it `enabling-only` and do not present it as a playable flow checkpoint. Its first consuming slice must supply the missing visual evidence.
- Capture fixed viewport, scenario ID, seed/config version and action checkpoint so evidence is reproducible.
- Keep reference and implementation captures as separate evidence. A clone screenshot, trace or constant cannot be reused as its own reference oracle.

## Movement slice evidence

For any moving gameplay/UI element, evidence must show more than start and end coordinates. Record:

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
3. Text, structured and visual evidence are current and linked from the slice Review Guide.
4. Known gaps are confined to later flow steps rather than hidden inside the completed transition.
5. Player-observable behavior has project-owner review when the project workflow requires it.
6. Independent QC has persisted `PASS` for visual fidelity, game feel and balancing, with every finding resolved.

After the final slice, replay the full ordered flow without test-only state mutation, collect end-to-end evidence, and apply the owning layer gate. Passing individual slices never replaces the final layer gate.
