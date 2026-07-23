# Stage 3 opening EOF-whitespace failure

## Status and ownership

- Status: **OPEN / FIX REQUIRED**
- Observed: `2026-07-22T17:10:11.5808107+07:00`
- Owning layer: `project`
- Source task: `stage3-record-opening-and-plan-gearbox`
- Affected output: `docs/project/STAGE-3-OPENING-20260722.md`

This report preserves a post-completion validation failure. It does not reopen
or rewrite the completed task, alter Stage 3 authority, edit Gearbox output,
refresh packs, stage files or create a commit.

## Exact reproduction

From `D:\workspace\cocos-games\giai-do-vit`:

```powershell
git diff --cached --check
```

The command exits non-zero and reports exactly:

```text
docs/project/STAGE-3-OPENING-20260722.md:74: new blank line at EOF.
```

Before correction the file is 3,742 bytes with SHA-256
`ebc3520f0abe80e3a03d85d47587689a7c4a6a1c4f756d6b9d41b426e024a555`.
The original receipt records those same bytes/hash and therefore also requires
a factual metadata correction after the file is fixed.

## Expected result

The Stage 3 opening document ends with exactly one line terminator after the
last content line. Both staged and scoped diff checks pass with no whitespace
finding, while all prose, authority and acceptance semantics remain unchanged.

## Actual result

The document has one additional empty line after the final content line. All
Stage 3 semantics are otherwise valid; this is a one-byte formatting defect in
the staged Project-owned output.

## Corrective acceptance

A linked Project corrective task passes only when it:

1. removes only the extra EOF newline from the affected document;
2. changes no textual content, Gearbox file or other layer-owned output;
3. updates the original Project receipt's opening-document bytes/hash and
   verification truth;
4. records a corrective receipt with before/after identity and commands; and
5. passes `git diff --cached --check`, scoped `git diff --check`, receipt JSON
   parsing, learning validation, layered-doc validation and workspace
   validation with zero errors.
