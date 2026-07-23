# Framework change contract

## Repository identity

A generated game is an independent directory and Git repository outside `cocos-framework`. It owns copied skills, schemas, tooling and game-kit snapshots. It must have no live import, symlink, context-pack entry or runtime path back to the framework checkout.

Before framework mutation, verify the framework Git root contains at least:

```text
packages/game-kit/
templates/cocos-game/
tools/create-game.mjs
AGENTS.md
```

Verify `origin` is the developer-approved framework remote. Never infer authorization from a familiar local folder name.

## Request states

```text
proposed -> approved -> in-progress -> mr-open -> merged
         `-> rejected
```

- `proposed`: game evidence exists; no framework write is allowed.
- `approved`: explicit developer approval and allowed paths are recorded.
- `in-progress`: a dedicated `codex/*` framework branch exists.
- `mr-open`: the verified branch is pushed and an MR targets `main`.
- `merged`: record merge identity; the game may consume only a released/versioned snapshot.
- `rejected`: keep the reason; do not perform framework work.

Create the initial game-owned request with this minimum shape:

```json
{
  "schemaVersion": 1,
  "id": "framework-gap-id",
  "projectId": "game-project-id",
  "status": "proposed",
  "title": "Short reusable gap",
  "problem": "Reproduction and why game-local ownership is insufficient.",
  "requestedOutcome": "Framework behavior required without prescribing internals.",
  "acceptanceIds": ["ACC-001"],
  "evidencePaths": ["docs/evidence/project/framework-gap.md"],
  "createdAt": "ISO-8601 timestamp"
}
```

A project learning entry may be the evidence source for this request, but its framework disposition does not change the request state. Even an accepted learning entry begins here as `proposed` and requires explicit developer approval.

## Approval record

Record the developer identity, timestamp, durable approval evidence, allowed framework-relative paths, approved outcome and target branch. `targetBranch` must be `main`. Paths must be relative to the framework root and must not contain `..`.

Do not let an agent approve its own request. A user message such as “investigate this” does not authorize mutation unless it explicitly permits changing the framework.

## Git delivery

- Start from current `origin/main` in the framework repository.
- Use a dedicated branch matching `codex/<request-slug>`.
- Keep unrelated game or framework changes out of the commit.
- Push the branch; never push directly to `main`.
- Create a merge request with target `main`, verification results, compatibility/versioning notes and the originating request ID.
- Treat missing credentials, remote rejection or unavailable MR tooling as a blocker. Do not weaken the workflow.

The developer/reviewer controls merge. MR creation does not authorize the agent to merge it.
