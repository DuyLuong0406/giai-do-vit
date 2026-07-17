# Giải Đố Vít — Framework boundary

## Repository identity

This game is an independent directory, workspace and Git repository outside `cocos-framework`. It owns a versioned snapshot of framework skills, schemas, tooling and game-kit files. It must not use symlinks, live imports, context-pack paths or runtime dependencies back to a framework checkout.

## Write policy

Game agents may read only the copied framework snapshot inside this repository. Filesystem access to another checkout does not authorize writes. A game task must never edit `cocos-framework` by absolute path, shell side effect, junction, worktree trick or direct cross-repository patch.

When a reusable framework gap is found:

1. Keep evidence in this game and record the learning in `docs/project/FRAMEWORK-IMPROVEMENTS.yaml`.
2. Create `.agent-work/framework-requests/<request-id>.json` with status `proposed` and link it from the accepted action when applicable.
3. Stop and request explicit developer approval.
4. After approval, hand the request to a separate framework-scoped task/workspace.

Accepting a learning entry is a review decision, not authorization to edit the shared framework. Only the separate request approval grants narrow framework-write authority.

## Approved framework delivery

An approved change is implemented only in the independent framework repository:

```text
current origin/main
→ dedicated codex/<request-slug> branch
→ approved framework edits and tests
→ commit
→ push branch
→ merge request targeting main
```

Never work directly on or push directly to `main`. The developer/reviewer controls merge. The game remains on its pinned snapshot until the MR is merged and the framework change is released/versioned; then upgrade only through the approved sync/snapshot tool and commit the game-side upgrade separately.
