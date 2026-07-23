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

## Narrow Stage 3 logic-only control-plane adoption

The developer separately approved framework request `logic-only-qc-mode-v1`
for branch `codex/logic-only-qc-mode` targeting `main`, then explicitly
directed this project to use logic-only QC temporarily without waiting for the
framework merge. The durable game-owned authority is
[`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md).

That authority permits one exception to the release wait: the orchestrator may
copy the exact control-plane patch at commit
`bdb23b08d9fc25eccdbc37d69c488814e46061e0` into this independent game
snapshot so its local schemas, validator and QC skills can represent the
approved evidence split. It does **not** create a live framework dependency or
general cross-repository write authority.

The exception is bounded as follows:

- no symlink, junction, live import, runtime path or context-pack path points to
  a framework checkout;
- the game uses copied local files only;
- `GAME_KIT_VERSION`, `.game-kit-version.json` and runtime game-kit code remain
  unchanged;
- no merge to `main`, release, version publication or framework-wide
  availability is claimed; and
- every later framework upgrade still uses the normal approved released
  snapshot/sync workflow.

No other framework request, branch or commit may be consumed through this
exception. The shared framework repository remains separately controlled.
