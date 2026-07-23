# Repository operating rules

These rules ship in both the reusable Cocos Creator 3.8.8 framework and every generated game snapshot. Identify the current Git root before acting:

- The framework repository contains `packages/game-kit`, `templates/cocos-game` and `tools/create-game.mjs` and is the shared source of truth.
- A generated game contains `.game-kit-version.json`, `GAME_KIT_VERSION` and game-owned `assets/game-kit`; it is an independent directory, workspace and Git repository outside the framework.

Filesystem visibility across those roots is not write authorization.

## Repository isolation and framework change control

- A generated game uses only its copied, versioned framework snapshot. Do not create symlinks, junctions, live imports, context-pack entries or runtime paths back to a framework checkout.
- A game task and its agent may write only inside the game Git root. Never edit `cocos-framework` through an absolute path, adjacent workspace root, shell side effect or cross-repository patch.
- When a game exposes a reusable framework gap, preserve evidence in the game, create a `proposed` manifest under `.agent-work/framework-requests`, then stop and ask the developer for explicit framework-change approval.
- Only the developer may approve framework mutation. Record the approver, approval evidence and allowed framework-relative paths; an agent cannot approve its own request.
- After approval, hand off to a separate framework-scoped task/workspace. Start from current `origin/main`, create a dedicated `codex/<request-slug>` branch, implement only approved scope, verify it, commit it, push the branch and create a merge request targeting `main`.
- Never work on or push directly to `main`. MR creation does not authorize merging; the developer/reviewer controls merge.
- Keep the game on its pinned snapshot until the MR is merged and released/versioned. Apply the later game upgrade through the approved snapshot/sync workflow and verify it separately.
- Follow `.agents/skills/change-cocos-framework-safely/SKILL.md` for the complete request, approval, branch, push and MR protocol.

## Read before changing architecture

1. `docs/architecture/overview.md`
2. `docs/architecture/data-and-communication.md`
3. `docs/architecture/gearbox.md`
4. `docs/architecture/layer-agent-context-model.md`
5. The relevant project skill under `.agents/skills/`

## Mandatory staged game workflow

- Before analyzing a reference game, planning a game, or implementing gameplay, Gearbox, retention, integration, or platform features, read and follow `.agents/skills/develop-game-in-stages/SKILL.md`.
- When `inputs/game-reference` exists or a provider supplies a reference package, use `.agents/skills/intake-game-reference-package/SKILL.md`, run its validator before reading artifacts, and never edit the raw package.
- Stage 0 docs must follow `.agents/skills/develop-game-in-stages/references/layered-doc-structure.md`; flattened root design/data/tech docs fail Gate 0.
- Run the layered-doc validator named by the skill before asking for Stage 0 approval.
- Audit the current stage before editing. Resume from the first gate without passing evidence.
- Do not begin a later stage until the active stage's acceptance gate passes.
- Run every player-visible slice through independent QC in the project-approved evidence mode. The backward-compatible default is Target Output, Resource Report, Cocos Browser Preview, Google Chrome evidence and comparison; an explicitly approved `logic-only` mode uses objective logic/runtime/build evidence and no visual claim.
- Baseline development ends after Gate 5. Final handoff is exactly `deliverables/cocos-project/` and `deliverables/web-standalone.zip`; do not invent a default Stage 6.
- Keep a development lab that exercises the same typed production APIs for Base Layer inputs/outputs, Gearbox traces, retention mock states, persistence, and events.
- Commit each verified stage separately so one developer can hand it to another without transferring hidden context.
- Every generated Cocos game must carry the pinned project extension `extensions/skills-for-cocos`; verify `/health` reports the intended project before REST mutations and never commit its access token.

## Layer-agent work control

- Treat each layer or retention feature as having one stable writer agent and at most one active task. Multiple concurrent writers for the same layer are a framework failure.
- Before a layer task starts or resumes after compaction/restart, validate the agent workspace and hydrate the task's explicitly selected context packs. Hash/cache validity never replaces rereading the hydration plan.
- Worker agents may write only their declared layer scopes and private `.agent-work/layers/<layer-id>` directory. Generated context packs are orchestrator-owned and read-only to workers.
- Never edit another layer directly. Create a cross-layer request; the orchestrator routes it to the target layer agent and starts/restarts that agent when necessary.
- The main/orchestrator agent routes, validates and restores agents. It must not become an unassigned layer writer as a fallback.
- If completed work later fails, preserve and invalidate the historical task, create a linked corrective task, refresh failure context and restart the same stable layer agent. Mark affected downstream work for revalidation.
- Follow `docs/architecture/layer-agent-context-model.md` and `.agents/skills/develop-game-in-stages/references/layer-agent-task-context.md` for the complete contract.

## Independent quality control

- Assign `docs/quality` to one stable `quality-control-agent`. It owns the selected mode's plans, evidence, review reports and findings; it never edits producer-owned output.
- Store the project default at `.agent-work/workspace.json#qualityControl.defaultCreativeFreedomPercent` and in `docs/project/QUALITY-POLICY.md`. The default is 20%. It is presentation freedom, not acceptance tolerance, and cannot change mechanics, contracts, user flow or balancing.
- A player-visible task always declares `quality.mode: player-visible` and a quality-check ID. `quality.evidenceMode` changes only how QC verifies it; it never makes visible gameplay headless.
- Missing evidence-mode fields mean legacy `chrome-visual`. That mode requires Target Output, Resource Report, Cocos Browser Preview in Google Chrome, screenshots and visual/game-feel/balancing comparison.
- `logic-only` requires a durable, SHA-256-pinned project-owner approval in workspace policy before preflight. It requires independent logic, runtime and build evidence; it forbids interactive visual browser inspection, browser/viewport claims, screenshots and visual, game-feel or balancing judgments. Automated headless browser execution is allowed only to produce objective boot/runtime logs or machine-readable traces, never images. Omitted dimensions are unassessed, never implicitly passed.
- Manual visual review in `logic-only` belongs to the named project owner/developer and remains separate. An exact-commit project snapshot may support that review, and any manual decision is recorded in a project-owned receipt outside `docs/quality`; neither the snapshot nor receipt changes QC, task, gate or release state by itself.
- `FIX_REQUIRED` goes back to the same active producer layer until every finding is resolved; only a current independent `PASS` in the selected evidence mode allows task completion.
- If a previously completed output later fails, preserve history, invalidate it and route a corrective task to the same stable producer agent.
- Follow `.agents/skills/verify-game-output-quality/SKILL.md` for the complete QC procedure.

## Completion Review Guide

- After every gate/stage or coherent major deliverable that changes behavior, contracts, data, persistence, integration or platform boundaries, add a Review Guide to the gate evidence (or the closest owning evidence/handoff document when no gate exists) and include it in the completion report.
- Do not require a Review Guide for typo fixes, formatting, generated metadata or purely mechanical refactors with no changed behavior/contract.
- Lead with the phase objective and testable expected end state, then list critical decisions/risks.
- Give an ordered review path of decision-bearing files; for each file, state why it matters and what the reviewer should confirm.
- Separate review/read order from implementation order. Default review order is: gate evidence → contracts/data ownership → behavior/implementation → tests/evidence → next-stage plan.
- List exact verification commands/manual scenarios and their expected results.
- State known limitations, out-of-scope work, generated/vendor files that do not need deep review, the stage commit and the next unopened gate.
- Keep the guide concise and avoid duplicating full specifications; link to their owning documents instead.

## Mandatory project-to-framework learning

- Every generated game owns `docs/project/FRAMEWORK-IMPROVEMENTS.yaml`; absence or invalid structure fails project validation and final handoff.
- The stable `project-agent` is the only writer. Other layer agents submit evidence-backed cross-layer requests instead of editing the report directly.
- Update the report at project start, every gate, every coherent major deliverable that needs a Completion Review Guide, and every material regression/corrective finding.
- Record good practices to preserve, defects to fix, process to remove, missing capabilities to add, new/expanded skills and new/expanded layer templates when evidence supports them.
- At project end, review every open entry against a named framework baseline. Record `accepted`, `partially-accepted`, `rejected`, `deferred`, `duplicate` or `not-framework-scope` plus an exact rationale in the same file, then produce the linked action checklist.
- A report disposition never authorizes framework mutation. Accepted shared changes still require a proposed framework-change request, explicit developer approval, a dedicated `codex/*` branch, verification, push and merge request.
- Follow `.agents/skills/develop-game-in-stages/references/project-framework-learning.md` and run the project-learning validator at checkpoints and in final mode before handoff.

## Non-negotiable rules

- Keep the Base Layer executable without retention features.
- Keep every retention feature executable and testable without a concrete Base Layer.
- A feature owns and mutates only its private state.
- Put cross-feature interfaces and tokens in a neutral `contracts` location.
- Use typed capability interfaces for commands and queries.
- Use `EventHub` only for post-commit notifications. Never wait for an event to complete a critical command.
- Use `CapabilityToken<T>` and `EventToken<T>` constants. Do not use raw strings for runtime lookup.
- Use stable string IDs only where serialization/configuration requires them, and wrap them in typed factories or exported constants.
- Resolve capabilities in the composition root, inject them into constructors, then seal the registry.
- Do not turn `FeatureRegistry` into a global service locator.
- Keep Gearbox to exactly two phases: Preparation and Post.
- Preparation gathers/checks input, handles optional UI choices and starts the Base Layer run.
- Post interprets run output, invokes typed retention commands, saves, and handles optional result UI.
- A claim is a command returning `Promise<Result>`. Mark claimed only after an idempotent grant succeeds.
- Ads services execute platform requests; game design owns placement and timing.
- Prefer direct, readable TypeScript over reflection, decorators, code generation, generic buses or enterprise abstractions.

## Module layout

Each feature should contain its domain logic, private state, config and optional presentation. Shared contracts belong outside both caller and callee. A feature specification must cover GD, data ownership, commands, queries, emitted events, UI/UX and acceptance tests.

## Verification

- Run `npm test` after changing the game kit.
- Run `npm run example` after changing Gearbox, rewards or cross-feature contracts.
- Run `npm run validate-skills` after changing project skills.
- Test `create-game.mjs` in a temporary directory after changing templates or tooling.
- Never edit generated Cocos cache folders (`library`, `temp`, `local`) as source.

## Versioning

- In the framework repository, update `packages/game-kit/VERSION` for game-kit changes intended for distribution.
- Generated games record the snapshot in `GAME_KIT_VERSION` and `.game-kit-version.json`.
- Upgrade a game only through the framework-side `tools/sync-game-kit.mjs`; inspect conflicts before `--apply`.
