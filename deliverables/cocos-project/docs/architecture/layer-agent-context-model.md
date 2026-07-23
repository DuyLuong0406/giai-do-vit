# Layer Agent, Task and Context Model

This model makes long-running and multi-agent game development reproducible after context compaction, agent restart and later regression discovery. It is a control-plane architecture for AI work; it does not change the runtime separation between Base Layer, Gearbox, retention and platform services.

## Invariants

1. One stable writer agent owns one layer or retention feature.
2. At most one task is `active` for a layer at a time, regardless of how many tasks are queued.
3. A worker may write only inside its declared layer scopes and private agent directory.
4. Canonical context packs are generated and pinned by the orchestrator. Worker agents read them but do not rewrite them.
5. A cross-layer change is a request, not a direct edit. The target layer agent accepts, implements and returns a receipt.
6. The main/orchestrator agent routes work and restores missing layer agents. It does not become an emergency writer for a layer.
7. Completed history is immutable. If later evidence disproves a completed task, invalidate it and create a linked corrective task.
8. A content hash cache accelerates validation; it never substitutes for loading the task's required context after compaction or restart.
9. Player-visible tasks require an independent quality-check manifest; the producer cannot write QC evidence or self-approve.
10. A generated game's control plane is project-local. It cannot select context or write paths from an external framework checkout.

Breaking writer exclusivity or path ownership is a framework defect, not a normal merge conflict.

## Roles and ownership

```mermaid
flowchart LR
    O["Main/orchestrator"] -->|"assign or restart"| A["Stable layer agent"]
    O -->|"pin"| C["Canonical context packs"]
    C -->|"hydrate selected packs"| A
    A -->|"write"| L["Owned layer paths"]
    A -->|"cross-layer request"| R["Target layer inbox"]
    R --> B["Target layer agent"]
    B -->|"receipt and evidence"| A
    Q["Quality-control agent"] -->|"target + resource preflight"| A
    A -->|"runnable output"| Q
    Q -->|"FIX_REQUIRED or PASS"| A
```

A layer identity is stable even when its runtime agent process or conversation is replaced. For example, `base-layer-agent` remains the owner of the Base Layer across tasks and restarts. Retention uses one identity per feature, such as `retention-ranking-agent`, rather than one shared writer for every retention feature.

The workspace manifest declares:

- the stable layer ID and writer agent ID;
- non-overlapping source and documentation write scopes;
- the private directory used for memory, tasks, requests and receipts;
- generated context-pack paths that only the orchestrator may update.

Shared contracts are a separate neutral layer. A Base Layer or retention agent that needs a shared contract change must request it from the neutral-contracts agent.

## Workspace layout

Generated games use this control-plane layout:

```text
.agent-work/
|-- workspace.json
|-- generated/
|   `-- context-packs/
|       |-- project-core.json
|       |-- framework-learning.json
|       |-- reference.json
|       |-- base-layer.json
|       `-- <other-atomic-pack>.json
|-- quality/
|   `-- <quality-check-id>.json
|-- framework-requests/
|   `-- <request-id>.json
`-- layers/
    `-- <layer-id>/
        |-- agent.json
        |-- memory.md
        |-- tasks/
        |-- requests/
        |   |-- inbox/
        |   `-- outbox/
        `-- receipts/
```

`generated/context-packs` is canonical, reproducible and read-only to worker agents. `layers/<layer-id>` is private writable state for that stable agent. Runtime source, owning docs and test evidence remain in their normal project paths; the private directory stores orchestration state, not shadow copies of the product.

## Atomic context packs

Do not create one repository-sized context file. Create small packs around a stable ownership boundary or evidence purpose, for example:

- `project-core`: repository rules, approved scope and architecture;
- `framework-learning`: the project-owned improvement ledger plus its checkpoint/review procedure; select it only for project-learning and final-review tasks;
- `reference`: approved intake, analysis map, conflicts and fidelity policy;
- `base-layer`: Base Layer contracts, mechanics, balancing, flow and acceptance;
- `gearbox`: Preparation/Post contracts and traces;
- one pack per retention feature;
- task-specific failure or cross-layer request evidence.
- `quality-control`: project quality policy, acceptance index and QC-owned review inputs.

Every pack records its ordered source files, SHA-256 hashes and conservative token estimates. A task explicitly selects the packs and dependencies it needs and declares a hard token budget. Hydration fails when:

- a selected file changed after the pack was pinned;
- a pack or dependency is missing;
- the total estimate exceeds the task budget;
- the task silently relies on an unselected directory.

The remedy is to refresh or split packs, or narrow the task. Never silently truncate a pack.

After context compaction, restart or handoff, the worker must run hydration again and read the returned ordered file list. An unchanged hash only proves that cached validation remains valid; it does not prove that the current model context contains the file.

When switching to a distant task, load only `project-core`, the target layer pack and the task's explicit dependency packs. For example, final learning review selects `project-core` plus `framework-learning`, not every implementation layer. Directory selection is therefore deterministic rather than based on conversational memory.

## Task lifecycle

```mermaid
stateDiagram-v2
    [*] --> proposed
    proposed --> ready
    ready --> active
    active --> completed
    active --> blocked
    blocked --> ready
    completed --> invalidated: later evidence fails
    invalidated --> [*]
```

A task contains its owner layer, kind, status, acceptance IDs, planned write paths, selected context packs, token budget and dependency task/request IDs. Only one task may be `active` for a layer.

Every task also declares `quality.mode`:

- `player-visible`: requires Target Output, Resource Report, Chrome evidence and QC `PASS`;
- `headless`: verified by structured/runtime evidence without a visual gate;
- `enabling-only`: may support a later slice but cannot be reported as a completed player-flow checkpoint.

The quality-check manifest is owned by the stable quality-control agent. Preflight must be `ready-for-implementation` before producer activation. A failing review keeps the producer task active and records owned findings; a passing latest round with no open findings permits completion.

Task kinds are:

- `delivery`: new scope;
- `corrective`: repairs a completed task invalidated by later evidence;
- `revalidation`: rechecks downstream work after an upstream contract or behavior changed.

When a completed task later fails:

1. preserve its output and evidence;
2. set it to `invalidated` with a stable failure evidence path;
3. create a new `corrective` task linked by `causedByTaskId`;
4. refresh the owning layer pack with the failure evidence;
5. restart the same stable layer agent and hydrate the corrective task;
6. mark affected downstream tasks `needsRevalidation` and create revalidation tasks when required.

Do not reopen or rewrite the historical completed task. If the root cause belongs to another layer or to reference extraction, route that request first; the corrective task waits for its receipt.

## Cross-layer request protocol

The requesting agent writes a request to its outbox with:

- source and target layer IDs;
- originating task and affected acceptance IDs;
- requested behavior/contract, not an implementation mandate;
- evidence, requested paths and completion criteria;
- status and target receipt when resolved.

The orchestrator validates and routes the request into the target inbox. The target layer agent may accept or reject it with a reason. Accepted work receives its own target-layer task. Completion requires a receipt containing the target task, changed paths, verification and any new context-pack hash.

The requester consumes the receipt; it never edits the target files itself.

## Framework repository boundary

The framework is not another layer in a generated game. Each game lives in an independent directory, workspace and Git repository and uses a pinned local snapshot. Context packs and task paths are normalized against the game root, so absolute and parent-traversing paths are invalid.

When a game discovers a reusable framework gap, the orchestrator records a project-local framework-change request and stops at `proposed`. Only explicit developer approval may add the approval record. Approved work is handed to a separate task whose workspace is the framework repository; it starts from current `origin/main`, uses a dedicated `codex/*` branch, runs framework verification, commits, pushes and opens a merge request targeting `main`.

The game never consumes an open branch directly. It remains pinned until the MR is merged and a released/versioned snapshot is applied through the explicit upgrade workflow.

## Migrating an existing generated game

Games created before this control plane existed must use the framework-side
`tools/migrate-game-control-plane.mjs`. The migration installs only project-local
rules, skills, schemas, policies, workspace state, validator tooling and the
mandatory project-to-framework learning ledger. It never changes
`GAME_KIT_VERSION`, `.game-kit-version.json` or `assets/game-kit`, and it never
leaves a symlink or absolute path back to the framework checkout.

The command distinguishes the game Git root from the Cocos project root:

```bash
node tools/migrate-game-control-plane.mjs \
  --project /absolute/path/to/game-git-root \
  --cocos-project FruitNinja \
  --mapping .agent-work/migration-inputs/control-plane-v1.json \
  --json
```

Omit `--cocos-project` only when the game-kit markers live directly at the Git
root. A nested Cocos project always requires the explicit Git-root-relative
path. Control-plane files are installed at the Git root, never inside that
nested Cocos folder.

The repo-local mapping is mandatory and has this contract:

- `schemaVersion: 1`, `projectId`, `qualityControlLayerId` and optional
  `orchestratorAgentId`/`defaultCreativeFreedomPercent`;
- `layers`: complete workspace layer records with unique `writerAgentId`, exact
  `.agent-work/layers/<id>` directories and non-overlapping Git-root-relative
  `writeScopes`. The canonical `project` layer keeps `project-agent` as its sole
  writer and owns `docs/project` so the learning ledger has one consistent
  owner;
- `contextPacks`: explicit unpinned context-pack records (`state: draft`, null
  entry hashes and zero token estimates); the migration does not infer ownership
  from a legacy execution plan. The project-owned `framework-learning` pack is
  mandatory, depends exactly on `project-core`, and marks both
  `docs/project/FRAMEWORK-IMPROVEMENTS.yaml` and the staged-workflow learning
  procedure as required entries;
- optional `preservedFiles`: exact hashes for already-compliant project policy
  files that must remain game-owned;
- optional `managedFileResolutions`: one exact target path and current SHA-256
  per approved decision; there is no blanket force mode. Customized `AGENTS.md`
  and skill files require `install-approved-merge`, a repo-local merged artifact
  that contains the complete new framework baseline plus every declared
  project-owned `preserveFragment`. Other managed conflicts may use a scoped
  `backup-and-replace`;
- optional `legacyFrameworkRequestConversions`: source path, current SHA-256 and
  a current-schema normalized request. The original bytes are archived before
  replacement so partial `.agent-work` history is not lost.

Dry-run is the default and is side-effect free. Its JSON includes Git status and
tree digests, game-kit identity, ordered actions, conflicts and a deterministic
`planDigest`. Apply requires that exact current digest:

```bash
node tools/migrate-game-control-plane.mjs \
  --project /absolute/path/to/game-git-root \
  --cocos-project FruitNinja \
  --mapping .agent-work/migration-inputs/control-plane-v1.json \
  --apply --confirm <planDigest>
```

Any changed input invalidates confirmation. Differing `AGENTS.md`, skills,
workspace or managed policy files are refused unless the mapping identifies the
exact current bytes and supplies the required resolution. A customized rules or
skill file cannot be discarded behind a backup: its approved merge must retain
both the new framework text and explicit game-owned fragments. `package.json`
is merged by key; an existing incompatible script/dependency is a semantic
conflict that the game must resolve explicitly. An existing valid
`FRAMEWORK-IMPROVEMENTS.yaml` is project state and is preserved; an invalid one
blocks instead of being overwritten. Apply snapshots every target and backup,
writes each path atomically and rolls the whole migration back if any operation
or the final game-kit identity check fails. Existing tasks, agent runtime state,
refreshed context packs, quality history and unrelated dirty work are preserved.
Git inspection disables optional locks so dry-run cannot refresh the index. A
second apply against the same version is a no-op and does not rewrite mtimes.

After apply, install declared npm dependencies if needed, then run the copied
game-local tools. The installed snapshot also includes
`tools/validate-final-handoff.mjs` and its `validate:handoff` package script so
the copied staged workflow remains locally executable through final delivery:

```bash
npm run refresh:context-packs
npm run validate:agent-workspace -- --full
npm run validate:framework-learning -- --checkpoint project-start
```

Hydrate the selected task again before resuming a writer. Migration does not
activate a task, approve QC, reopen a completed task or reinterpret an old
execution plan.

### Review Guide: existing-game control-plane migration

Objective: an old generated game can acquire the current layer-agent/QC control
plane without altering its pinned game-kit or hidden dirty work. The expected
end state is a project-local workspace that refreshes, validates, hydrates and
enforces independent QC, with an exact control-plane identity manifest.

Critical decisions and risks: Git root and Cocos root are separate identities;
ownership comes only from the explicit mapping; conflicts never receive blanket
overwrite authority; project adaptations require an approved merge rather than
replacement; legacy requests permit only field-preserving renames with exact
hashes and an immutable archive; the mandatory framework-learning pack and
project ledger must remain valid without erasing project observations; game-kit
identity must match before and after the transaction or every write is rolled
back.

Review in this order:

1. This section: confirm the dry-run/apply, ownership and compatibility contract.
2. `tools/migrate-game-control-plane.mjs`: confirm the CLI defaults to dry-run and
   requires the digest for apply.
3. `tools/lib/game-control-plane-migration.mjs`: confirm root/symlink guards,
   optional-lock-free Git inspection, conflict planning, approved merge checks,
   semantic package merge, canonical project/learning ownership, final-handoff
   validator installation, learning-ledger preservation, transaction rollback
   and identity checks.
4. `tools/test/game-control-plane-migration.test.mjs`: confirm the nested dirty
   fixture, thirteen unique layers, request/history/adaptation preservation,
   framework-learning validation, Git-index invariants, failure-injection
   rollback, hydration/QC smoke and idempotency assertions.

Verification: run `npm run test:control-plane-migration`, `npm test`,
`npm run validate-skills`, and create a temporary game with `create-game.mjs`,
then refresh and validate its workspace and run the project-start framework
learning checkpoint. Every command must pass. No live game repository is a test
target; use only disposable copies. This change does not merge its framework
branch, migrate Fruit Ninja, update game-kit, or open any later game stage. The
originating request is
`existing-game-control-plane-migration-v1`; delivery is the dedicated framework
commit and merge request, while the game remains pinned until merge/release.

## Reference fidelity and validation

Every clone task declares a fidelity mode. `exact-source-clone` and `exact-observable-clone` require source/playable coverage before implementation:

- inventory source modules, configs, assets, screens and runtime entry points;
- map each mechanic and balance table to stable evidence anchors;
- record movement as state, route/waypoints, coordinate space, collision, timing and sprite/orientation behavior;
- distinguish `exact-source`, measured, inferred and deliberate-change provenance;
- block exact-clone mechanics whose required behavior remains merely inferred;
- keep reference evidence independent from clone implementation constants.

Validation is incremental. Cache file hashes by path, size and modification time and recompute changed entries; dependency-aware source validators may use Merkle-style nodes. Always run cheap structural and ownership checks; run focused semantic/source checks for the active task; use `--full` to bypass the cache at stage gates, dependency changes or suspected cache invalidation.

## Enforcement

The framework enforces the model at four levels:

1. `AGENTS.md` and project skills define required worker behavior.
2. JSON schemas define workspace, context-pack, task, cross-layer request, framework-change request and quality-check contracts.
3. `tools/agent-workspace.mjs` validates ownership/lifecycle, pins packs, produces deterministic hydration plans and enforces QC preflight/review gates.
4. Stage gates require a valid workspace, current packs, traceable reference coverage and receipts for cross-layer dependencies.

Filesystem permissions may add a stronger outer sandbox later, but they are not required for the contracts to be useful. A validator failure stops activation or gate approval; it is never downgraded to a warning because an agent claims the work is correct.
