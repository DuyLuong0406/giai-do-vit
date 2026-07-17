---
name: generate-game-art-batch
description: Validate, schedule, resume, and report mixed game-art jobs across style, character, sprite, background, UI, animation, and VFX workflows without losing traceability. Use for reskin inventories, large asset sets, provider mixing, retries, or overnight generation.
---

# Generate Game Art Batch

Batching coordinates existing workflow skills; it does not weaken their gates.

## Workflow

1. Require an approved style contract and an inventory. Give every item a stable job ID, kind, priority, dependencies, provider preference, output contract, and owning Cocos Lab.
2. Validate every request before scheduling. Reject duplicate IDs, stale style hashes, dependency cycles, missing rights, and credentials in manifests.
3. Group compatible work by provider/model/dimensions, but keep one result manifest per item. Limit concurrency explicitly; default to four only when provider and machine limits allow it.
4. Persist queue state under `.game-art/batches/<batch-id>` after every transition. A resume must skip succeeded jobs with matching content/style hashes and retry only retryable failures.
5. Never auto-promote generated art into production. Technical success moves an item to visual review; explicit approval moves it to Cocos runtime verification.
6. Produce summary counts, elapsed time, provider timing, retry/failure reasons, output links, and the next actionable review batch.
7. Run each owning Lab and real scene/prefab test before marking the batch complete.

## Acceptance

- Resume is idempotent and does not regenerate approved matching assets.
- Mixed providers retain identical style/request prompt inputs where comparison is intended.
- Failures are isolated and traceable; no key/token appears in state.
- Completion means all three gates pass per asset, not merely API success.

## Test

```powershell
node .agents/skills/generate-game-art-batch/scripts/smoke.mjs
```
