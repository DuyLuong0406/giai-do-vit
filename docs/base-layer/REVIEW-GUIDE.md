# Review Guide — source-aligned Base Gate 0 candidate

## Objective and expected end state

Review the corrected Base design as a candidate derived from current source and
portrait evidence. The expected end state is:

- ten exact complete-board entries and no missing-entry substitute;
- Levels 1–8 map to `Customs1..8`, Level 9 to `Customs3`, Level 10 to
  `Customs4`;
- source tap/coverage/three-box/five-tray/replacement/drain/progress/plate rules
  replace the withdrawn target-only mechanic set;
- portrait 720×1280, Vietnamese, source media identities and external-only
  quality mappings are explicit;
- the 1,800-second curve is provisional and cannot end gameplay;
- catalog status remains candidate, runtime approval remains false, Stage 1 is
  paused and later gates are closed;
- the worker handoff is `FIX_READY`, not lifecycle completion or gate approval.

## Critical decisions and risks

1. Ten catalog entries reuse eight authored layouts. Configured occurrences
   total 132 plates/498 holes/166 triples; unique source content remains
   104/393/131.
2. Each entry is one entire source board. Partial boards and staged board
   subdivisions are removed.
3. Exact lookup fails closed. Images, OCR, captured scene state, previous output,
   source runtime formula and generated defaults cannot construct a level.
4. Seed injection is a project normalization for determinism; production may
   generate a new uint32 seed before forming `RunInput`.
5. Deterministic complete triples do not prove a legal tap order under coverage,
   active box colors and five temporary slots.
6. Target colors are not independently randomized: reverse assigned traversal
   emits on each color occurrence 1, 4, 7…, the first three queue values
   initialize serialized boxes and the remainder drives replacements.
7. The exact Base cue set is background, booster-collect, fly-back,
   treasure-click and ban; win/lose remain Gearbox Post-owned. Full-box static
   motion constants are exact QC targets but not visual acceptance.
8. Candidate asset/audio runtime paths are null. A later approved import and
   resource preflight are required.
9. First-clear `X2`, result panels, rewards, progression, persistence and
   navigation are Post/retention concerns, never Base fields.
10. External portrait evidence is partial: Level 5 has no gameplay image and
   Levels 6–10 have no portrait gameplay targets.
11. Duration acceptance requires actual cohort evidence; an exact 1,800-second
   sum is not a playtest.

## Ordered review path

Review in decision order rather than implementation order:

1. [ACCEPTANCE.md](ACCEPTANCE.md) — verify `FIX_READY` scope, all `BL-*`
   conditions, machine evidence and deferred runtime/QC.
2. [LEVEL-CATALOG.md](LEVEL-CATALOG.md) and the
   [candidate JSON](config/level-catalog.proposed.json) — confirm exact ten
   mappings, counts, hashes, explicit repeats, status and duration values.
3. [level-config.schema.json](config/level-config.schema.json) and
   [LEVEL-CONFIG.md](LEVEL-CONFIG.md) — confirm every required field is closed,
   complete-board-only and fail-closed.
4. [GD.md](GD.md), [MECHANICS.md](MECHANICS.md) and
   [BALANCING.md](BALANCING.md) — confirm source mechanics and provisional
   tuning protocol.
5. [DATA.md](DATA.md), [INPUT-OUTPUT.md](INPUT-OUTPUT.md) and
   [TECH.md](TECH.md) — confirm data ownership, deterministic seed, factual
   output, shipping-resource boundary and paused Stage 1.
6. [ELEMENTS.md](ELEMENTS.md), [UI-UX.md](UI-UX.md) and [LAB.md](LAB.md) —
   confirm element/config ownership, portrait presentation, external QC mapping
   and future production-API scenarios.
7. Private validator, test and receipt under
   `.agent-work/layers/base-layer/` — confirm current hashes/results and no
   lifecycle, commit, gate or framework mutation.

Raw reference packages, generated Cocos caches, vendor bundles and superseded
Stage 1 implementation files do not need deep review and must remain unchanged.

## Verification commands

Run from the game Git root:

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node --test --test-isolation=none .agent-work\layers\base-layer\scratch\level-catalog.test.mjs
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --json
git diff --check -- docs/base-layer .agent-work/layers/base-layer
git diff --name-only -- docs/base-layer .agent-work/layers/base-layer
```

Expected:

- validator `valid=true`, strict AJV closed-shape PASS, candidate/runtime-false
  lifecycle, schema SHA `79c16dbbdfaecd91db5f918e1ece6d8823abed018c4d5009cb8de855307e3ab3`,
  catalog file SHA `3bab8442e93b2bdcbffa2e7c0e3388b7849ffec82051a5ee3bc422e6afd90050`,
  digest `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`,
  10 boards, 8 source layouts, 132/498/166 configured totals, 1,800 seconds,
  30 seeded board checks, 30 target-queue checks, five Base cues, four semantic
  negative probes and 964 semantic assertions;
- private test `1 passed / 0 failed`;
- layered docs PASS;
- workspace `valid=true`, zero errors; active-output context warnings may remain
  until the orchestrator refreshes generated packs;
- no whitespace errors;
- exactly the 16 planned Base outputs plus private Base validator/test/receipt
  changes from this worker, ignoring pre-existing orchestrator-owned task files.

Also verify local links in all Base Markdown and scan the 16 planned outputs for
retired catalog identity, withdrawn target namespaces, target-only mechanics,
old counts and non-null runtime paths. Expected: zero active stale matches.

## Manual review scenarios

1. Remove `level-09` and confirm index 8 fails rather than deriving a board.
2. Mutate one source geometry byte/count/hash and confirm pre-interaction
   integrity failure.
3. Add an unknown property at catalog, level and nested source-layout scope and
   confirm AJV rejection.
4. Run every entry twice for each declared seed and compare draw/swap/assignment
   traces, derived target queues, initial serialized box colors, replacement
   remainders and initial-state digests.
5. Inspect catalog keys and confirm external quality IDs, Post-owned result
   fields and unapproved runtime paths are absent.
6. Confirm the duration values appear only as provisional measurement targets
   and cannot produce a terminal state.
7. Mutate source display identity, asset identity, audio UUID and the five-cue
   set; confirm each candidate fails closed.
8. Confirm full-box shake `[4,-8,4]` uses `[.05,.1,.05]` s ×3, departure
   y 0→500/.3 s, .1 s wait, replacement y 500→0/.1 s and .1 s activation.

## Known limitations and out-of-scope work

- No Base runtime, Cocos scene, implemented Lab, solver/legal replay, Browser
  Preview capture or standalone build is produced.
- No production scene/prefab/resource/import inventory or runtime catalog exists.
- Cocos 2-to-3 contacts, plate physics, motion, simultaneous reservations,
  audio mix, performance and responsive behavior remain Stage 2 evidence work.
- No measured five-player/three-seed duration cohort exists.
- Portrait coverage is partial and cannot authorize missing geometry or assets.
- Existing Stage 1 neutral/Base contracts are superseded pending stable-owner
  revalidation after Gate 0 approval.

## Handoff and next gate

The worker creates no stage commit, does not mark the task complete and does not
approve a gate. The private receipt records current output hashes and
verification. The next unopened decision is corrected developer **Gate 0**;
Stage 1 may resume only after that approval and coordinated context refresh.
