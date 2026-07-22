# Stage 3 opening failure-evidence EOF-whitespace failure

## Status and ownership

- Status: **OPEN / FIX REQUIRED**
- Observed: `2026-07-22T17:25:23.5993311+07:00`
- Owning layer: `project`
- Source task: `stage3-correct-opening-eof-whitespace`
- Affected output: `.agent-work/layers/project/failures/stage3-opening-eof-whitespace-20260722.md`

This report preserves a second post-completion validation failure. It does not
rewrite the completed corrective task, change the corrected Stage 3 opening,
edit Gearbox, stage files or create a commit.

## Exact reproduction

From `D:\workspace\cocos-games\giai-do-vit`:

```powershell
git diff --cached --check
```

The command exits non-zero and reports exactly:

```text
.agent-work/layers/project/failures/stage3-opening-eof-whitespace-20260722.md:58: new blank line at EOF.
```

Before correction the affected evidence file is 2,039 bytes with SHA-256
`8488b517c4e4f648df6bb7814936e490d1fd07f43d8cb4ef84c9cc09900f4299`
and ends in `0a0a`.

## Expected and actual result

Expected: the evidence ends with exactly one line terminator after its last
content line. Actual: one additional empty line follows that terminator. Its
meaning and every non-EOF byte are otherwise correct.

## Corrective acceptance

A linked ultra-scoped Project corrective task passes only when it:

1. removes only the second trailing `0a` from the affected evidence file;
2. changes no opening-document semantic, Gearbox path or other layer output;
3. updates the completed first corrective receipt's bound evidence bytes/hash;
4. records exact before/after proof in a second corrective receipt; and
5. passes scoped whitespace, JSON, learning, layered-doc and workspace checks,
   with cached verification delegated to the orchestrator restage.
