# Giải Đố Vít — Base Layer data ownership

## Authoritative chain

```text
immutable RunInput { levelIndex, randomSeed }
  -> injected Base-owned catalog repository
  -> exact index lookup
  -> closed-schema, digest, hash, count and reference validation
  -> detached immutable full-board snapshot
  -> seeded whole-board color assignment
  -> Base-owned runtime state
  -> factual terminal output only
```

The candidate catalog remains the only level-construction authority. Stage 2
packages its exact catalog bytes and eight exact source-layout files under
`assets/app/gameplay/config`, where the Base-owned repository validates and
loads them without reading `docs`, `.agent-work`, `inputs`, target images or an
external framework checkout. The candidate still has `runtimeApproved=false`:
it is usable only through an explicit verification fixture unless a separate
production activation manifest is supplied and validated.

Gate 1 approved this chain as the Stage 2 Base authority, not as production
resource approval. The frozen Base-owned TypeScript boundary is
[`assets/app/gameplay/contracts/level-catalog.ts`](../../assets/app/gameplay/contracts/level-catalog.ts);
it does not import the parked Neutral definitions.

## Stage 2 runtime package and activation boundary

- [`assets/app/gameplay/config/level-catalog.v2.json`](../../assets/app/gameplay/config/level-catalog.v2.json)
  is an exact project-owned copy of the approved candidate bytes.
- `assets/app/gameplay/config/source-layouts/level-01.json` through
  `level-08.json` are the eight exact project-owned source-layout copies.
- `RuntimeLevelRepository.create` is the production constructor. It requires a
  separate `RuntimeCatalogActivation`; no production activation manifest
  currently exists.
- `RuntimeLevelRepository.createVerificationFixture` is deliberately named and
  restricted to headless verification of the candidate. It is not production
  acceptance.
- An activation must bind the canonical catalog digest, approval identity and
  exactly 15 Base resource IDs to unique project-owned
  `db://assets/app/gameplay/` paths with lowercase SHA-256 values. Validation of
  that shape does not prove Cocos imports, visual authenticity or QC approval.

## Read-only configuration model

| Object | Owned content | Validation boundary |
| --- | --- | --- |
| Catalog identity | schema/version/status, `runtimeApproved`, canonical digest | Candidate facts and semantic payload must match under the declared canonicalization rule; source-layout hashes separately bind exact evidence bytes. |
| Authority policy | exact lookup, fail-closed rules, forbidden construction sources, seed injection policy | No missing-entry substitute or output/image-derived repair. |
| Source summary | 8 layouts, 104 plates, 393 holes, 131 triples | Must match immutable source census. |
| Configured summary | 10 boards, 132 plates, 498 holes, 166 triples | Must equal the sum of the ten entries. |
| Source-layout registry | ID, evidence path/hash and layer/plate/hole/triple counts | Eight files exist, hashes and decoded counts match. |
| Level identity | index, ID, display number, revision and provenance | Exactly indices 0–9 and IDs `level-01..level-10`; candidate status only. |
| Full geometry reference | source ID, path/hash, all-layer/all-plate flags, ordering and expected counts | Complete layout only; every serialized transform is finite. |
| Profile references | portrait view, tap input, whole-board colors, plate lifecycle, destination, coverage, motion, progress and terminal | Every ID resolves exactly once in a typed registry. |
| Tutorial | source root names, profile ID, empty copy-key list | `GodFinger` only where the selected source layout contains it; no added instruction copy. |
| Media | source asset IDs and Base audio cue IDs | Every ID resolves; candidate runtime paths remain null. |
| Balance | per-level expected first-clear seconds, provisional status, runtime-limit prohibition | Values sum to 1,800 and remain unmeasured. |

The concrete closed schema is
[`config/level-config.schema.json`](config/level-config.schema.json). The
candidate data is
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json).

## Catalog and snapshot integrity

The catalog carries a lowercase SHA-256 over canonical JSON after removing the
`catalogDigest` member. Object keys are sorted recursively; array order is
preserved. The current candidate digest is
`757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`.

Each entry also carries the immutable SHA-256 of its complete normalized source
layout. Resolution verifies the file before parsing, checks identity/counts,
copies all layers/plates/transforms and then freezes the resulting board.
Changing catalog or source bytes requires a new version/digest and new review.
An active run retains the identity it started with.

## Run-local authoritative state

| State | Contents | Not configuration |
| --- | --- | --- |
| Lifecycle | running, passed, failed or cancelled; plate lifecycle is separately `secured`, `released`, `falling` or `removed` | Terminal winner, cleanup state and physical-settlement readiness. |
| Identity | input, catalog version/digest, level ID/revision, source-layout hash | Cannot be caller-enriched after start. |
| Random stream | seed, state, `tripleCount + holeCount` draws, one triple choice per triple, `holeCount` shuffle swaps including terminal `0 <-> 0`, reverse assignments and derived target-color queue | No clock, storage or portal input; box colors use no second random source, and no construction randomness follows the terminal no-op. |
| Board | layers, full plate transforms (`x`, `y`, rotation and scale), dynamic/local-y state, holes, live coverage contacts and screw presence/color | Scene nodes are projections; coverage is recomputed from current transforms. |
| Target boxes | first three derived queue colors in serialized order, slots, reservations, commits and remaining replacement queue | Occupancy is never authored level data. |
| Temporary tray | five slot reservations/commits and drain scan cursor | Never persisted as catalog content. |
| Transfers | source/destination, motion state, commit or rollback, pending replacement/drain actions and active replacement/drain counters | Late callbacks must verify lifecycle and run identity. |
| Progress | total/remaining counts, completed boxes, bar/label projection | Updates from committed full boxes only. |
| Terminal facts | pass/fail accounting and checksum after transfers, replacements, drains and plates settle | No result UI, reward, progression or route. |

## Core invariants

1. Validation and snapshot freezing finish before scene mutation or input.
2. Lookup is exact; every index has one explicit entry and no runtime formula.
3. Every entry includes its entire selected source layout exactly once.
4. Source hash, identity, layers, plate count, hole count and triple count agree.
5. Whole-board color generation creates complete triples for all holes and is
   deterministic for a fixed seed; the shuffle consumes one draw/swap for each
   hole including the final `index=0`, `swapIndex=0` no-op, and its assigned
   traversal emits one target queue value on each color occurrence 1, 4, 7 and
   so on.
6. One accepted screw owns one exclusive destination reservation and commits or
   rolls back once.
7. A box completes at exactly three committed screws; replacement and temporary
   drain settle deterministically, with initialization/replacement owned by
   serialized box order.
8. Pass/failure/cancel settles at most once with zero outstanding transfer,
   reservation, replacement, drain or plate-settlement work.
9. Normal output contains facts only; it cannot contain geometry, rewards,
   progression, persistence or navigation instructions.
10. A released plate remains active and blocking through `falling`; removal
    occurs only after maintenance observes strict `localY < -900`.
11. The state checksum binds full transforms, plate dynamic/local-y state,
    live contacts and pending lifecycle work. After any terminal state, all
    seven late callback categories are inert and the checksum is unchanged.

## Exclusions

Screenshots, OCR, captured nodes, previous outputs and the source runtime repeat
formula have zero construction precedence. External quality checkpoint IDs are
kept in quality-owned documents and do not occur in the runtime catalog.

First-clear `X2`, victory/failure presentation, reward decisions, selector
state, unlocks, persistence and navigation remain outside Base ownership.
