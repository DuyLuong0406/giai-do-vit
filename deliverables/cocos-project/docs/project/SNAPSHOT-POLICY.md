# Giai Do Vit - isolated milestone snapshot policy

## Purpose and non-authority

An isolated milestone snapshot gives the developer a stable Cocos project for
manual review without exposing the live, concurrently changing game worktree.
It is a filtered materialization of one exact committed Git object, stored
inside this game root at:

```text
.agent-work/cache/review-snapshots/<snapshot-id>/
|-- manifest.json
`-- project/
```

`.agent-work/cache/` is project-ignored. Snapshots are local review artifacts,
not source, releases, final deliverables, Git evidence, quality-control
artifacts or substitutes for the committed repository.

A snapshot never by itself means logic-only QC `PASS`, visual approval, stage
completion, gate approval, task completion, release or framework approval. The
selected logic-only contract is now machine-representable under
[`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md),
but only independent logic/runtime/build evidence may close its QC check. A
snapshot remains outside that state and cannot close a check or gate.

## Creation trigger

Create a snapshot only after all of these conditions hold:

1. a coherent major feature, whole layer checkpoint or large task bundle has a
   bounded Review Guide and named known limitations;
2. its required objective checks have been run and recorded;
3. the intended review state is committed; and
4. the exact commit and tree object have been resolved and verified.

Do not create a milestone snapshot for every small edit, unfinished producer
scratch, an uncommitted worktree, an untracked scene or a task whose owning
evidence still describes an incoherent bundle. A dirty live worktree may exist,
but none of its tracked modifications or untracked files may enter the
snapshot. If uncommitted work is intended for review, commit it through the
normal orchestrator-controlled lifecycle first.

Use an ID of the form
`YYYYMMDDTHHMMSSZ-<12-char-commit>-<bundle-slug>`. The destination must be a
new directory. Never overwrite or patch an earlier snapshot in place.

## Exact-object materialization

The snapshot creator must:

1. resolve the game Git root and an explicit full source commit;
2. resolve that commit's exact tree object and confirm both objects exist;
3. enumerate committed paths from that object and apply the exclusions below;
4. materialize only those selected committed blobs into the new `project/`
   directory, using `git archive` or an equivalently exact object-database
   operation rather than copying the working directory;
5. verify the resulting path/byte hashes against the selected commit blobs;
6. write `manifest.json` beside `project/`; and
7. recheck that the snapshot path is ignored and that `git status` does not
   expose snapshot content.

The manifest must call the output a **filtered projection of the exact commit**
when exclusions apply. It must never claim that the snapshot directory is the
commit's full tree or that its sibling manifest was part of the commit.

## Mandatory exclusions and secret preflight

Exclude all recursive snapshot/cache/build/dependency paths, including:

- `.git`, `.agent-work/cache`, `library`, `temp`, `local`, `build`,
  `node_modules`, editor logs and transient build caches;
- access-token, credential and private-key paths or files matching the
  project's deny rules, including `.env*`, `*access-token*`, `*credential*`,
  `*.pem`, `*.p12`, `*.pfx` and private `*.key` files; and
- any additional path the owning Review Guide marks sensitive, machine-local
  or irrelevant to manual review.

Before writing the snapshot, inspect the selected committed path list for
secrets. If a possibly sensitive committed file cannot be classified safely,
abort snapshot creation and escalate; do not export first and clean it later.
Never print or copy the pinned Cocos extension token. Exclusions must be listed
verbatim in the manifest.

## Required manifest

`manifest.json` must be UTF-8 and contain at least:

- `schemaVersion`, `snapshotId`, `createdAt` and `createdBy`;
- source game identity, exact full `sourceCommit`, exact `sourceTree`, commit
  time and commit subject;
- `cocosCreatorVersion` and the project evidence used to establish it, plus
  the pinned `GAME_KIT_VERSION` when present;
- milestone/bundle title, source layer IDs, task IDs, owning Review Guide and
  acceptance/evidence paths;
- materialization method, included committed-file count, explicit exclusion
  patterns/paths and a deterministic selected-path/hash inventory digest;
- the live worktree status observed at creation and the explicit fact that its
  dirty/untracked content was not included;
- every objective command run for the milestone, with working directory,
  start/end time, exit code and concise factual result;
- aggregate test/runtime/build results, Cocos boot/compile status when
  applicable, and any evidence paths that remain in the committed project;
- known limitations and excluded/unavailable review scenarios;
- `manualReviewStatus`, initially `pending-developer-review`;
- the current machine quality-check ID and state when applicable; and
- fixed booleans stating that the snapshot does not constitute automated QC
  PASS, player-visible PASS, gate approval, task completion or a release.

Large raw logs may be stored as ignored siblings and referenced by SHA-256;
secrets and access tokens must never enter either the manifest or logs.

## Developer review and immutability

The developer may open and run `project/` as an isolated Cocos project, then
record manual findings or approval in the owning source repository at
`docs/project/manual-visual-reviews/<snapshot-id>.md`. The receipt names the
snapshot/commit/artifact hashes, reviewer/time, outcome, reviewed scenarios and
any corrective task IDs. It remains Project-owned and outside `docs/quality`;
it cannot mutate the QC check, producer task, gate or release.

Do not edit snapshot source to fix a finding. Apply fixes through the stable
source owner, verify and commit them, then create a new snapshot with a new ID.

If any file under an existing snapshot is modified, its source/materialization
verification fails, or its manifest no longer matches the exact commit, mark
that snapshot invalid for review and replace it; never repair history in place.
Snapshot retention and deletion are cache management decisions and must not
erase the source commit, owning evidence or developer decision record.

## Acceptance oracle

The milestone-snapshot policy is satisfied only when a created snapshot is
inside the ignored path, derives from an exact committed object rather than the
working tree, excludes caches and secrets before export, has a complete
manifest, remains immutable, and is described solely as a developer manual
review aid. It is deliberately separate from the three mandatory logic-only QC
evidence buckets. This policy document does not create a snapshot or claim a
review outcome for the current task.
