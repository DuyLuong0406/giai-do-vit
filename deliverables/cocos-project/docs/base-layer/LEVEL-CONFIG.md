# Giải Đố Vít — Level configuration contract

## One entry, one complete board

Every playable level is a complete object in the Base-owned catalog. The closed
draft 2020-12 schema is
[`config/level-config.schema.json`](config/level-config.schema.json); candidate
data is
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json).

The candidate identity is:

- version `2.0.0-gate0-candidate-source-aligned`;
- status `candidate-awaiting-gate0-approval`;
- runtime approval `false`;
- canonical digest
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`.

Corrected Gate 0 approves this exact candidate as Stage 1 refreeze input without
rewriting those factual fields. A later project-owned import/build step,
runtime validation and explicit later-gate authority must still produce a
separately validated runtime catalog before gameplay can load it.

## Required settings for one entry

| Group | Required settings | Invariant |
| --- | --- | --- |
| Identity | schema version, exact index, ID, display number, revision | Unique contiguous `0..9` / `level-01..level-10`; revision 3. |
| Provenance | candidate status, compiled-build authority, direct/explicit-repeat classification, reused level ID | Levels 9/10 explicitly reuse Levels 3/4; no runtime formula. |
| Source layout | source ID/display number, evidence path/hash, layer/plate/hole/triple counts | Must match one of eight content-addressed source records. |
| Full geometry | complete-layout mode, identical path/hash, include-all flags, order/transform preservation and expected counts | Exactly one complete source board; no subset or staged subdivision. |
| Core profiles | portrait view, tap input, whole-board color construction and plate lifecycle | Every ID resolves in a typed closed registry. |
| Destination | derived target-color queue plus source three-box-plus-five-tray profile | Queue initializes/replaces serialized boxes; reservation, completion, drain and failure are explicit. |
| Coverage | source higher-layer-contact profile | Covered tap cannot mutate puzzle facts. |
| Motion | source transfer/rejection/full-box profile | Full box is `[4,-8,4]` over `[.05,.1,.05]` s ×3, departure y 0→500/.3 s, wait .1 s, replacement y 500→0/.1 s, activation .1 s. |
| Progress | full-box-trigger profile and source formulas | Progress changes only after a completed box. |
| Terminal | source-aligned factual pass/failure/cancel profile | Result UI/reward/progression/navigation excluded. |
| Tutorial | source-root profile, exact root names, empty copy-key list | No new instruction copy or image-derived gesture. |
| Media | ten source asset IDs and exactly five ordered Base audio cue IDs | `background`, `booster-collect`, `fly-back`, `treasure-click`, `ban`; candidate runtime paths are null. |
| Balance | expected first-clear seconds, provisional status, no runtime time limit | Ten values sum to 1,800; measured approval pending. |

Quality checkpoint IDs are not settings. They live in Reference/QC-owned
mapping documents and are absent from the runtime schema/catalog.

## Shared source-aligned registries

The catalog contains:

- eight source layouts with exact hashes/counts;
- five source colors in enum order;
- one portrait/Vietnamese/60-FPS view profile;
- one tap-only input profile;
- one higher-layer coverage profile;
- one whole-board triple/Fisher–Yates/reverse-traversal profile;
- one target-color queue rule emitted at per-color occurrences 1, 4, 7…;
- one three-target-box plus five-slot-tray destination profile;
- one source plate lifecycle profile;
- one transfer/rejection/full-box motion profile;
- one full-box progress profile;
- one factual terminal profile;
- source tutorial and no-tutorial profiles;
- ten source asset identities and seven source audio identities.

## Resolution algorithm

```text
validate exact RunInput keys and scalar domains
  -> exact levels[levelIndex] lookup
  -> require an approved runtime catalog when activation is later authorized
  -> AJV closed-schema validation
  -> verify catalog canonical digest
  -> verify source-layout bytes, hash, identity and counts
  -> copy all layers, plates, transforms and holes in source order
  -> resolve every profile and media ID
  -> verify board hole count is positive and divisible by three
  -> detach/freeze the complete board
  -> build deterministic seeded colors and derived target queue
  -> shift the first three queue colors into serialized active boxes
  -> construct Cocos projections
  -> enable tap input
```

Any failure before the freeze returns a typed pre-interaction error and leaves
no partial scene.

## Semantic invariants

1. Exactly ten explicit unique entries exist.
2. Levels 1–8 use `Customs1..8`; Level 9 uses `Customs3`; Level 10 uses
   `Customs4`.
3. Configured totals are 132 plates, 498 holes and 166 triples; unique source
   totals remain 104 plates, 393 holes and 131 triples across eight layouts.
4. Every entry selects its entire source layout and preserves ordering and
   transforms.
5. Every profile, asset and audio reference resolves; candidate runtime paths
   remain null.
6. The five-color whole-board inventory is composed of complete triples and is
   deterministic for a fixed seed. Its target queue has `holeCount / 3`
   entries, correct per-color multiplicity, first three initial box colors and
   a serialized-order replacement remainder.
7. External target IDs and forbidden construction sources do not occur as
   runtime data.
8. Per-level duration status is provisional; values cannot end a run.
9. The catalog status is not runtime approved.

## Digest rule

Remove the `catalogDigest` member, recursively sort object keys, preserve array
order, serialize canonical JSON without whitespace, and SHA-256 the UTF-8
bytes. The catalog stores that digest beside the payload; no self-reference is
hashed.

## Validation

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node --test --test-isolation=none .agent-work\layers\base-layer\scratch\level-catalog.test.mjs
```

Expected: AJV PASS with closed-shape rejection probes; 10 levels/boards; eight
source layouts; 132/498/166 configured totals; 1,800 provisional seconds; 30
deterministic board/seed checks; 30 target-queue checks; five Base cues; four
semantic negative probes; 964 assertions; candidate status and runtime approval
false.

## Change policy

Any change to identity, mapping, geometry, mechanic profile, media, duration or
digest requires a new version, affected level revision, full validation and a
new Gate 0 review. Player-visible changes also require a new QC preflight and Chrome
comparison. Approval never turns a screenshot or earlier output into config.
