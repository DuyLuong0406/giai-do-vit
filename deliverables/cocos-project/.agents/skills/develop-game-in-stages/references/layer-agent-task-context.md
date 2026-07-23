# Layer-agent task and context execution

Use this protocol for every Stage 0 analysis task and every implementation, integration or corrective task when `.agent-work/workspace.json` exists.

## Preflight and resume

The orchestrator performs these steps before assigning a worker:

1. Run `node tools/agent-workspace.mjs validate --project <project-root>`.
2. Confirm the target layer has one stable writer agent, no other active task and no overlapping write scope.
3. Create or select one task manifest under `.agent-work/layers/<layer-id>/tasks` with explicit acceptance IDs, planned write paths, pack IDs, dependencies, quality mode and a hard token budget.
4. For `player-visible`, resolve the separate evidence mode. In `chrome-visual`, QC prepares Target Output and Resource Report. In `logic-only`, QC first verifies project-owner approval, then prepares the objective verification plan and execution preflight. Record `quality-preflight`; do not activate while the quality check is missing or blocked.
5. Refresh only stale packs through `node tools/agent-workspace.mjs refresh --project <project-root> --pack <pack-id>`. Worker agents must not repin canonical packs themselves.
6. Run `node tools/agent-workspace.mjs hydrate --project <project-root> --task <task-id> --json`.
7. Give the hydration result to the stable layer agent. The agent must read every file in `readOrder`, in order, before acting.
8. Activate through `node tools/agent-workspace.mjs activate --project <project-root> --task <task-id>` only after hydration succeeds.

Repeat hydration after context compaction, agent restart, handoff or a task switch. An unchanged hash proves only that validation can reuse a cache result; it does not restore the file to model context.

If hydration exceeds the task budget, split the task or an atomic pack and hydrate again. Never omit, summarize away or silently truncate a required entry.

## Agent assignment

- One layer or retention feature has one stable writer identity across all of its tasks.
- At most one task is active for that layer, even when its queue contains many ready tasks.
- When multiple agent runtimes are available, the orchestrator must create or restart exactly the target layer agent. It must never start a second concurrent writer for the same layer.
- If the stable runtime is missing, recreate it from the same layer directory and hydrate the current task. Do not assign a different layer agent or let the orchestrator write the layer as a shortcut.
- Create one retention-feature layer and agent per feature. Do not make one retention writer own all feature folders.

## Context ownership

The worker may update:

- paths listed by its layer `writeScopes` and current task `plannedWritePaths`;
- its private `.agent-work/layers/<layer-id>/memory.md`, task status notes, scratch files and receipts.

The worker may not update:

- `inputs/game-reference`;
- `.agent-work/workspace.json`;
- `.agent-work/generated/context-packs`;
- another layer's source, docs, task, memory or receipts;
- central cross-layer request state except through the request tool/protocol.
- QC-owned `docs/quality` or `.agent-work/quality` artifacts unless it is the quality-control agent.
- any path outside the current game Git root, including an adjacent or otherwise accessible `cocos-framework` checkout.

Canonical decisions remain in owning project docs and code. Private memory stores concise durable working notes, not a second specification. Shared/project-core context is referenced by pack ID; never copy it into every layer directory.

## Framework gaps

Do not treat the framework repository as another game layer. When a reusable framework change is needed:

1. Save reproduction and impact evidence in the game.
2. Create a project-local framework-change request with status `proposed`.
3. Stop and obtain explicit developer approval; the game agent cannot approve itself.
4. Hand approved work to a framework-scoped task in the independent framework repository.
5. Require a dedicated `codex/*` branch, tests, commit, push and merge request into `main` before marking framework delivery complete.
6. Keep the game task blocked or use only an approved game-local workaround until a merged/versioned snapshot is available.

Read and follow `change-cocos-framework-safely`; never cross the repository boundary through direct edits.

## Cross-layer work

When the active task needs another owner to change behavior or a contract:

1. Stop before editing that owner's path.
2. Create a draft request with `node tools/agent-workspace.mjs request` and include the originating task, target layer, requested behavior, target-owned paths, acceptance criteria and evidence.
3. The orchestrator validates and routes the request. If the target agent is missing, create or restart that stable target agent.
4. The target agent accepts the request through a target-owned task, implements it and produces a receipt with changed paths and verification evidence.
5. Mark the request completed only after the receipt exists. The original task depends on the request ID and consumes the result after rehydration.

Specify behavior and acceptance in a request. Do not dictate another layer's internal implementation or transfer file ownership temporarily.

## Completion

Before completing a task:

1. Run the owning flow-slice/layer verification and produce the required Review Guide and evidence.
2. For player-visible work, submit selected-mode evidence to the quality-control agent. `chrome-visual` uses current Cocos Browser Preview/Google Chrome evidence; `logic-only` uses distinct logic/runtime/build evidence and no screenshot or subjective visual claim. QC records `FIX_REQUIRED` or `PASS`; only `PASS` may continue.
3. Check that actual changed paths stay inside the declared plan and layer scopes.
4. Resolve every required cross-layer request and receipt.
5. Run `node tools/agent-workspace.mjs complete --project <project-root> --task <task-id> --evidence <comma-separated-paths>`.

The completion command repins packs affected by the layer output, preserves task history and releases the layer writer. Run workspace validation again before opening the next task or gate.

## Completed work that later fails

Do not reopen or rewrite a completed task.

1. Save a stable failure report with reproduction steps, expected/actual output and text/visual/trace evidence.
2. If the cause is another layer or faulty reference extraction, create and resolve that cross-layer request first or add it as a dependency.
3. Run `node tools/agent-workspace.mjs invalidate` with the old task, a new corrective task ID, failure ID, evidence path, summary and title.
4. The tool marks the old task `invalidated`, creates a pinned failure-evidence pack, creates a linked `corrective` task and flags completed downstream dependents with `needsRevalidation`.
5. Restart the same stable layer agent, hydrate the new corrective task and execute it as new work.
6. Create explicit `revalidation` tasks for affected downstream outputs; do not clear `needsRevalidation` from inspection alone.

This preserves the audit trail and prevents new evidence from being hidden inside rewritten completion records.

## Incremental validation

Use three validation tiers:

1. Always: schemas, path ownership, one-active-task and context hash/budget checks.
2. Active task: only affected source census leaves, mechanic/contract dependencies, tests and flow evidence.
3. Gate/full: run the complete stage validator with `--full` when a gate closes, dependency graph changes or cached hashes are invalid.

Hash or Merkle-style caches reduce repeated parsing. They do not permit skipping hydration or evidence that the active task explicitly depends on.
