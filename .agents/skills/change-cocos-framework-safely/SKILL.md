---
name: change-cocos-framework-safely
description: "Protect the independent cocos-framework repository from writes initiated by generated Cocos game projects. Use when a game agent discovers a reusable framework gap, proposes changing shared skills/templates/schemas/game-kit/tooling, receives developer approval for that change, or must deliver an approved framework fix through a separate branch, push, and merge request targeting main."
---

# Change Cocos Framework Safely

Treat a generated game and `cocos-framework` as independent repositories. Filesystem visibility, a sibling path or a copied skill never grants permission to modify the framework.

Read [references/framework-change-contract.md](references/framework-change-contract.md) before proposing or executing a framework change.

## From a game project: propose only

1. Verify the current Git root is the game repository and read `docs/project/FRAMEWORK-BOUNDARY.md`.
2. Prefer an in-game implementation when the behavior is product-specific and remains inside the active layer's owned paths.
3. When the gap is reusable framework scope, save game-owned evidence and create `.agent-work/framework-requests/<request-id>.json` with status `proposed`.
4. Describe the problem, affected game acceptance IDs, reproduction, requested framework behavior, expected compatibility and temporary game impact. Do not prescribe unreviewed internal implementation.
5. Stop framework work and request explicit developer approval. Do not edit, branch, commit, push or open an MR in `cocos-framework` yet.

An `accepted` or `partially-accepted` disposition in `docs/project/FRAMEWORK-IMPROVEMENTS.yaml` means the learning is worth acting on; it is not framework-write approval. Link the resulting action to a separate proposed framework request and follow the same approval boundary.

Never use an absolute path, symlink, junction, submodule, patch side effect or shell command from the game task to modify the framework repository.

## Treat approval as narrow authority

Proceed only after the developer explicitly approves the request, allowed framework paths/scope and target `main`. Record who approved, when, and the approval evidence in the request manifest.

Approval to investigate is not approval to write. Approval to write is not approval to expand scope, push to `main`, merge the MR, or sync an unmerged snapshot into a game.

If approval is absent, ambiguous, expired or narrower than the required change, remain blocked and ask the developer.

## Execute in the framework repository

1. Hand off to a framework-scoped task/thread whose workspace root is the independent `cocos-framework` repository. Do not continue the game layer task across repository boundaries.
2. Verify the Git root, `origin`, framework markers, current status and developer-approved request before editing.
3. Preserve unrelated dirty work. If a clean branch cannot be created safely, use a separate framework worktree or stop for developer direction.
4. Fetch the current `origin/main`, then create a dedicated `codex/<request-slug>` branch from it. Never work directly on `main`.
5. Implement only the approved framework paths. Follow framework `AGENTS.md`, skills, versioning and Review Guide requirements.
6. Run all required framework tests, plus a temporary `create-game.mjs` snapshot test when templates, skills, schemas or tooling change.
7. Commit the verified change on the dedicated branch with the request ID in the commit or MR description.
8. Push the branch to the approved remote and create a merge request targeting `main`. Record branch, commit, remote and MR URL in the game request manifest or its receipt.
9. Do not declare delivery complete until the branch is pushed and the MR exists. Do not merge or push directly to `main` unless the developer separately authorizes that external action.

## Return to the game

Keep the game on its pinned snapshot while the MR is open. After the framework change is merged and released/versioned, upgrade the game only through the approved snapshot/sync tool, inspect conflicts, rerun workspace/gate validation and commit the game-side upgrade separately.

Framework context packs, task memory and Git history never become game context packs. Exchange only the approved request, MR/commit receipt and released snapshot identity.
