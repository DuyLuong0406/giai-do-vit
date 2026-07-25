# QC integrity archival recovery adoption — 2026-07-25

## Developer authority

The project developer directed Codex to continue with automatic approval using
the exact message:

> tự động approve

This authority is applied only to the bounded recovery described below. It does
not authorize merging framework changes, rewriting missing evidence, claiming a
framework release, or changing gameplay outside a properly opened layer task.

## Why a project-local recovery is required

The active workspace contains two historical QC manifests whose referenced
evidence cannot be authenticated:

- Stage 2 round 01 has one missing build artifact and one runtime artifact whose
  current SHA-256 does not match the recorded SHA-256.
- Stage 3 round 01 has one missing build artifact. The same absent path is also
  referenced by a resolved finding and a proposed framework request.

The original missing bytes are not present in Git history, the supplied
reference package or any discovered backup. Recreating the files under their
old identities or changing the recorded hashes would fabricate history.

Reusable framework request `qc-integrity-recovery-v1` was approved for a
separate framework branch, but `code.vng.vn` could not be resolved from this
environment even after network escalation. An offline general recovery patch
failed independent safety review and was not applied to this game.

## Bounded archival transition

1. Copy every active record that will be normalized byte-for-byte into
   `.agent-work/integrity-archive/qc-integrity-20260725/originals/`.
2. Record the archived file hashes in the archive manifest.
3. Remove the two corrupt QC manifests from the active `.agent-work/quality`
   index. Their original bytes remain in the archive.
4. Change their already-invalidated producer tasks from `player-visible` to
   `enabling-only`; this prevents an archived QC PASS from satisfying any
   current or future completion.
5. Redirect historical task/context-pack references to the immutable archive
   copies where a file-presence invariant still applies.
6. Invalidate the completed Stage 2 QC execution task and remove only its
   missing build path from the active completion-evidence list. The original
   task record remains in the archive.
7. Replace the missing Stage 3 path in the still-proposed builder framework
   request with this incident/adoption evidence. The original request remains
   in the archive.
8. Keep the missing evidence absent and keep the mismatched runtime bytes
   unchanged.
9. Require `agent-workspace validate --full` to pass before opening any new
   gameplay task.

This is a one-time bootstrap migration for the independent game snapshot. It is
not a reusable framework capability and does not close the approved framework
request.
