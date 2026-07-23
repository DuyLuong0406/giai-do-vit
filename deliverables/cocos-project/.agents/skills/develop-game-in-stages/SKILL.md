---
name: develop-game-in-stages
description: "Build a Cocos game from a reference or approved design through mandatory, testable stages and layer-owned documentation: project constraints, reference evidence, independent Base Layer, two-phase Gearbox, independent retention features, integration, independent QC, and final Cocos/standalone-web handoff. Use when analyzing a game to reproduce its behaviour, creating game docs, starting or planning a game, implementing gameplay or retention, or resuming an unfinished Cocos game."
---

# Develop Game in Stages

Build one verified layer at a time. Do not combine gameplay, retention, final UI, art polish, ads, and platform integration into one unverified implementation pass.

## Start by auditing the current stage

1. Resolve the current Git root and identify it as the independent framework repository or one generated game repository. Never infer identity from the chat title or a familiar parent directory.
2. Read `AGENTS.md`, architecture docs, project docs, relevant skills, tests, and Git status.
3. Identify the last stage with passing evidence.
4. Preserve completed work and resume from the first incomplete gate.
5. State the active stage and its acceptance gate before editing.
6. Read [references/project-framework-learning.md](references/project-framework-learning.md), validate `docs/project/FRAMEWORK-IMPROVEMENTS.yaml`, and hydrate the dedicated `framework-learning` context pack when the active task owns project-level learning.

## Enforce the framework snapshot boundary

In a generated game, read `docs/project/FRAMEWORK-BOUNDARY.md` and use only game-local snapshots. Context packs, tasks, memory, reference inputs and evidence must remain inside the game root; never point them at or write into an external `cocos-framework` checkout.

When game work reveals a reusable framework gap, use `change-cocos-framework-safely`. Create a project-local proposal and stop until the developer explicitly approves framework mutation. Approved work moves to a separate framework workspace/task, dedicated `codex/*` branch, verified commit, pushed branch and merge request targeting `main`. The game does not consume the change until it is merged and released/versioned.

When an existing generated game predates `.agent-work`, independent QC or the
game-local workspace validator, do not copy template internals manually and do
not execute live tooling from an adjacent framework checkout. After the approved
framework release is available, use the released framework-side
`tools/migrate-game-control-plane.mjs` with an explicit repo-local layer/context
mapping. Require a side-effect-free dry run, resolve every reported conflict,
apply only with the current plan digest, then refresh and validate with the
installed game-local tool before hydrating or activating a writer.

## Control every task by layer ownership and explicit context

Before Stage 0 analysis or any layer implementation, read and obey [references/layer-agent-task-context.md](references/layer-agent-task-context.md). When `.agent-work/workspace.json` exists:

- validate the agent workspace, hydrate the selected task and read every returned context entry before acting;
- keep exactly one stable writer agent and at most one active task per layer or retention feature;
- write only the task's declared paths inside the owning layer scopes;
- use a cross-layer request and target-layer agent for every foreign-layer change;
- rehydrate after compaction, restart or task switch even when hashes are unchanged;
- invalidate completed history and create a linked corrective task when later evidence fails it.

The orchestrator may route, validate, pin context and create or restart the correct stable layer agent. It must not implement an unassigned layer as a fallback.

## Deliver every layer by verified flow slices

Before implementing a layer, read and obey [references/flow-slice-evidence.md](references/flow-slice-evidence.md). Derive the ordered player/system flow from the owning docs and reference evidence, then implement one contiguous flow slice at a time.

- Slice by observable flow, not by an arbitrary "minimum", "maximum", code-folder or subsystem target.
- End every slice with a runnable output through the owning Lab or production API.
- Persist text evidence plus structured input/output or trace evidence for every slice. Add actual Lab/Cocos screenshots only when the selected QC evidence mode is `chrome-visual`; logic-only QC forbids screenshot evidence.
- Do not start the next flow slice until the current slice passes its automated checks and its evidence pack is reviewable.
- Do not claim a layer complete until the slices compose into the full documented flow and the layer gate passes end to end.

## Gate player-visible work through independent QC

Before any player-visible slice activates, use the `verify-game-output-quality` skill. Keep `quality.mode: player-visible`; resolve the separate evidence mode from task/workspace policy, with missing fields meaning legacy `chrome-visual`. The producer must not self-approve or edit QC-owned evidence.

- `chrome-visual`: QC prepares Target Output and Resource Report, then reviews Cocos Browser Preview in Google Chrome with screenshots and visual/game-feel/balancing comparison.
- `logic-only`: require durable SHA-256-pinned project-owner approval, an objective verification plan and execution preflight. QC records distinct logic, runtime and build evidence without interactive visual browser inspection, screenshots or visual/game-feel/balancing judgments. Headless browser automation is allowed only for objective boot/runtime logs or machine-readable traces.

`FIX_REQUIRED` returns the active task to its stable producer agent; only a current selected-mode `PASS` permits task completion and the next slice. In logic-only mode, manual visual review belongs to the named project owner/developer and remains separate from QC and gate state.

Use `creative_freedom_percent: 20` for Chrome visual QC unless the project owner approves another value. It controls non-functional presentation freedom, not acceptance tolerance, mechanics, contracts or balance. It is not a logic-only verdict.

## Stage 0: Extract reference documents

Before analyzing, look for a versioned Game Reference Package at `inputs/game-reference`. When present, use the `intake-game-reference-package` skill, require its validator to be non-invalid, preserve the raw package, and normalize evidence by layer. When absent, record the user's brief as the only source and make missing reference/visual evidence explicit.

Analyze the reference game without copying proprietary source code or production assets. Read and obey [references/layered-doc-structure.md](references/layered-doc-structure.md). Treat its topology and ownership rules as mandatory, not illustrative.

Keep only project-wide constraints in `docs/project`. Give Base Layer, Gearbox and every retention feature their own documentation folders. Do not use root-level `GD.md`, `TECH.md`, `DATA.md`, `UI-UX.md`, `ELEMENTS.md` or one global acceptance file as substitutes for layer-owned documents.

Give important requirements stable acceptance IDs. Separate observed reference behaviour, inferred behaviour, and deliberate project changes.

Use `docs/reference/REFERENCE-ANALYSIS.md` as the developer/AI reading map. When source or a playable/build artifact is supplied, require reproducible mechanic and balancing extraction before turning observations into project-owned Base Layer or retention specifications.

### Gate 0

- Run `node tools/agent-workspace.mjs validate --project <game-project-root> --full` when the agent workspace exists and require it to pass. `--full` bypasses the incremental hash cache at the gate.
- Run `node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs <game-project-root>` and require it to pass.
- Run `node tools/project-framework-learning.mjs validate --project <game-project-root> --checkpoint gate-0` and require a project-start or Gate 0 checkpoint to pass.
- Required layered topology passes validation.
- Reference intake records package status or brief-only status, artifact authority/usage, gaps, conflicts and requirement traceability.
- The reference analysis report describes supplied data, Base Layer, end-to-end flow, feature catalog, mechanic/balance coverage and candidate framework examples for later stages.
- Base Layer defines semantic input, factual output, private runtime data, lab and acceptance.
- Base Layer mechanics and balancing are explicit, source-traceable or marked as approved deliberate changes.
- Gearbox defines Preparation, Post, flow data, lab and acceptance.
- Every in-scope retention layer defines private data, typed interaction semantics, mock states, independent acceptance and a reasoned `simple`, `complex` or `activity` classification.
- Every retention layer records its balancing inputs or explicitly states that it has no tunable balance surface.
- Project-level docs index cross-layer requirements without duplicating or taking ownership from layers.
- `docs/project/QUALITY-POLICY.md` declares the QC owner, default evidence mode, any logic-only project-owner approval, Chrome or objective preflight/evidence contract, separate manual visual-review owner and final handoff rules.
- `docs/project/FRAMEWORK-BOUNDARY.md` declares snapshot-only isolation and explicit developer approval plus branch/push/MR requirements for framework changes.
- Documents agree with each other.
- Unknowns and assumptions are explicit.
- Reference, project and planned layer work have non-overlapping writer ownership, explicit atomic context packs and no unresolved context-budget failure.
- Every player-facing layer has an approved `placeholder-approved`, `wireframe-approved` or `visual-approved` presentation mode; genuinely headless layers are marked `headless`. A `blocked` layer cannot enter implementation.
- The user approves the intended gameplay and scope before implementation planning.

## Stage 1: Freeze contracts and plan

Define before gameplay implementation:

- Immutable `RunInput`.
- Factual `RunOutput`.
- Run start, completion, cancellation, timeout, and failure boundaries.
- Queries that Preparation may need.
- Commands or notifications that Post may issue.
- GD acceptance scenarios mapped to tests.

Create an implementation plan ordered as Base Layer, Gearbox, one retention feature at a time, then integration and final handoff. Platform services or extra polish require separate approved scope. Keep contracts in a neutral location so future developers can work independently.

### Gate 1

- Run `node tools/project-framework-learning.mjs validate --project <game-project-root> --checkpoint gate-1` after the project-agent records the Gate 1 learning checkpoint.
- Every `RunInput` field has an owner and gameplay meaning.
- `RunOutput` contains facts, not rewards or retention decisions.
- Acceptance scenarios cover the core loop and important edge cases.
- No concrete retention implementation is required by the Base Layer.

## Stage 2: Implement and approve the Base Layer

Implement the gameplay as an independently executable typed module. Do not add retention logic. Build domain behavior, Lab controls and production presentation together in documented flow order so every completed slice can be evaluated; do not defer all presentation or playtesting until the layer is otherwise "complete".

Create a development-only `BaseLayerLab` or equivalent scenario runner that uses the same public production API. It must support:

- Editing all `RunInput` fields.
- Fixed or random seed selection.
- Start, pause, restart, and optional time scale.
- Inspecting live gameplay state when useful.
- Displaying and copying `RunOutput`.
- Saving and replaying named scenarios.

Test with fixed seeds and scripted actions. Prefer invariant tests for game relationships and exact tests for deterministic domain rules. Use manual playtesting for game feel.

### Gate 2

- Run `node tools/project-framework-learning.mjs validate --project <game-project-root> --checkpoint gate-2` after the project-agent records the Gate 2 learning checkpoint.
- Base Layer runs without Gearbox or retention.
- Automated GD acceptance tests pass.
- Invalid input, normal completion, cancellation, and failure cases are covered.
- The user reviews gameplay feel against `GD.md` when manual visual/game-feel review is part of the approved workflow; this review stays separate from logic-only QC.
- Every player-visible slice has a passing QC manifest in its selected evidence mode: resource preflight plus current Chrome evidence for `chrome-visual`, or approved logic/runtime/build evidence for `logic-only`.
- Commit the verified Base Layer before continuing.

## Stage 3: Implement the two-phase Gearbox

Keep exactly two phases:

- Preparation: query/check data, collect optional UI choices, create immutable `RunInput`, then start the Base Layer.
- Post: receive factual `RunOutput`, invoke typed commands, persist results, and optionally show result UI.

Use mock capability implementations until real retention features exist. Gearbox coordinates; it must not own reward, inventory, quest, or progression rules.

Create a development-only `GearboxLab` that can:

- Configure mock query results and optional UI choices.
- Run Preparation, Base Layer, and Post independently or together.
- Show the final `RunInput`, `RunOutput`, command results, save results, and event trace.
- Compare two scenarios to demonstrate how input data changes gameplay.

### Gate 3

- Run `node tools/project-framework-learning.mjs validate --project <game-project-root> --checkpoint gate-3` after the project-agent records the Gate 3 learning checkpoint.
- Input variation tests prove intended gameplay effects with controlled seeds.
- Output reaches Post unchanged.
- Busy, rejected input, Base Layer failure, command failure, duplicate run, and save failure are observable.
- Critical commands return `Promise<Result>`; events are post-commit notifications only.
- Every player-visible Preparation/Post slice has a passing QC manifest.
- Commit the verified Gearbox before continuing.

## Stage 4: Implement one retention feature at a time

For each feature, complete a vertical slice before starting the next:

1. Feature contract and config.
2. Private owned state.
3. Typed queries and commands.
4. Validation, atomic update, idempotency where required.
5. Save binding and migration.
6. Independent automated tests.
7. Development-only feature lab or scenario runner.
8. Optional feature UI.
9. Integration through neutral contracts.

Provide versioned typed fixtures for empty, normal, rich, boundary, and invalid states. Seed fixtures only through a validated debug adapter. After startup, exercise the feature through the same commands and queries used in production; never mutate private state from the lab.

Mock every external capability so the feature runs without a concrete Base Layer or other retention feature.

### Gate 4 for each feature

- After each feature review, update the Gate 4 entry/checkpoint evidence. Before leaving Stage 4, require `node tools/project-framework-learning.mjs validate --project <game-project-root> --checkpoint gate-4` to pass for the aggregate Gate 4 checkpoint.
- The feature runs and tests independently.
- It mutates only its own state.
- Success, rejection, duplicate, persistence, and migration paths are covered.
- Its lab demonstrates before/after state, command result, query result, and emitted events.
- Integrated tests pass before starting another feature.
- Player-facing work passes independent QC in the selected evidence mode. Logic-only PASS covers objective logic/runtime/build only and makes no UI, game-feel or balancing claim.
- Commit the verified feature separately.

## Stage 5: Integrate the game

Replace mocks with real capabilities one feature at a time. Run end-to-end scenarios only after independent gates pass.

Verify:

- Preparation queries produce the expected `RunInput`.
- Base Layer remains retention-free.
- Post commands update only their owning features.
- Save/reload preserves state.
- Duplicate run processing is idempotent.
- Feature absence has an explicit fallback or explicit failure, never silent corruption.

### Gate 5

- Run `node tools/project-framework-learning.mjs validate --project <game-project-root> --checkpoint gate-5` after the project-agent records the Gate 5 learning checkpoint.
- Contract, integration, Cocos runtime, and save/reload tests pass.
- The development labs still work with mock and real capabilities.
- The approved end-to-end flow passes independent QC in the selected evidence mode with no unresolved critical/high finding. Chrome is mandatory only for `chrome-visual`; logic-only requires objective logic/runtime/build evidence.
- Commit the integrated vertical slice.

## Final handoff after Gate 5

Do not open a default Stage 6. Freeze the accepted project, produce `deliverables/cocos-project/` and `deliverables/web-standalone.zip`, then verify the standalone build in the selected evidence mode against the approved end-to-end flow.

- The Cocos project opens with the pinned Creator version and excludes generated caches and secrets.
- The standalone build runs without Editor Preview and completes the approved flow. Chrome visual mode verifies this in Google Chrome; logic-only records objective build and standalone boot/runtime evidence.
- Final QC evidence links the exact artifacts and records checksums/build identity.
- The project-agent has reviewed every open framework-learning entry, recorded an explicit disposition and rationale in `docs/project/FRAMEWORK-IMPROVEMENTS.yaml`, and generated the final action checklist. An accepted entry still requires a separate approved framework-change request before any shared framework mutation.
- `node tools/project-framework-learning.mjs validate --project <game-project-root> --final` passes.
- `node tools/validate-final-handoff.mjs --project <game-project-root>` passes with no extra artifact or generated Cocos cache.

Audio, VFX, haptics, analytics, ads, target-platform adapters or extra polish not already approved in Stages 0–5 are separate future scope with their own owner, acceptance and gate.

## Development lab rules

- Read and obey [references/lab-standard.md](references/lab-standard.md) before creating or changing a lab.
- Give each layer or feature an independent project-owned editor panel and keep its adapter, fixtures and panel code in feature-owned folders.
- Do not use a central feature registry or shared form file that forces parallel developers to edit the same file.
- Keep individual lab adapters close to their owning modules and use a minimal composition root instead of full game bootstrap.
- Edit data before execution, then run an immutable request; do not mutate live private state.
- Launch interactive labs through the supported Cocos preview workflow and never hard-code a presumed preview-server port. Use Cocos Browser Preview in Google Chrome only for `chrome-visual` evidence; logic-only uses objective Lab/runtime/build traces and no screenshot evidence.
- Give editor-native labs an explicit Stop control; keep terminal output visible until the developer stops or starts another run.
- Use typed exported tokens and scenario IDs; never raw runtime lookup strings.
- Call production APIs; do not maintain a second implementation for debugging.
- Namespace Lab Profiles so test data cannot overwrite Production Profiles.
- Make scenario results reproducible and easy for a human developer to inspect.

## Reporting and stopping rules

After every flow slice and gate, report:

- What was implemented.
- Which acceptance IDs were verified.
- Exact automated, build, and manual tests run.
- Evidence and known limitations.
- Git commit created for the stage.
- The next stage, without starting it until the current gate passes.
- The owning layer task ID, context-pack IDs and any cross-layer request or receipt IDs.
- The framework-learning checkpoint ID plus recorded entry IDs, or the explicit `no-framework-learning` rationale for this checkpoint.

### Completion Review Guide

After every passed gate/stage, and after a coherent major deliverable that changes behavior, contracts, data, persistence, integration or platform boundaries, persist a concise Review Guide in the gate evidence (or the closest owning evidence/handoff document when no gate exists) and include it in the completion handoff. Skip it for typo/formatting/generated-metadata changes and mechanical refactors with no semantic impact.

Write the guide in this order:

1. State the phase objective, scope boundary and testable expected end state.
2. Call out the critical decisions, changed invariants and risks a reviewer must not miss.
3. Give an ordered path through decision-bearing files. For each file, explain why to read it and what to confirm.
4. Give exact automated/build/manual verification steps and the expected result of each.
5. State known limitations, intentionally unopened scope and files that do not need deep review, such as generated metadata or unchanged vendor snapshots.
6. Identify the stage commit and next unopened gate.

Distinguish review order from implementation order. Prefer this review order unless the deliverable needs a different one: gate evidence, contracts/data ownership, behavior/implementation, tests/evidence, then the next-stage plan. Do not enumerate every changed file or duplicate full specifications; link only the files that carry decisions.

If a gate fails, stop expansion, diagnose within the active stage, and do not compensate by adding later systems.
