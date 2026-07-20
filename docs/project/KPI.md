# Giai Do Vit - KPI and measurable targets

## Status

These are replacement Gate 0 design targets, not measured runtime results.
No Cocos implementation, Chrome comparison, legal-play solver proof or player
balance cohort has passed yet.

## Configuration integrity targets

| Metric | Gate 0 target | Current design evidence |
| --- | ---: | --- |
| Catalog version | `1.0.1-gate0-proposed` | Present |
| Explicit playable entries | 10 (`0..9`) | Present |
| Stable level IDs | `level-01..level-10` | Present |
| Ordered phases | 13 | Present |
| Source layouts referenced | 8 (`Customs1..Customs8`) | Present and hash-verified |
| Configured phase plate instances | 122 | Present |
| Expanded holes | 462 | Present |
| Declared deterministic seeds | 3 | Present |
| Phase/seed inventory checks | 39 | PASS |
| Semantic assertions | 1,518 | PASS |
| Schema validation | AJV draft 2020-12 | PASS |
| Modulo/default/generated missing-level paths | 0 | Required |
| Screenshot/OCR/prior-output runtime config paths | 0 | Required |

Schema and semantic PASS establish configuration integrity only. Legal move
solvability remains a separate Stage 2 KPI: 10/10 approved entries must have a
solver proof or a deterministic legal replay for every activated revision.

## First-clear duration targets

| Level | Target | Acceptable measured median (`+/-20%`) |
| --- | ---: | ---: |
| 1 | 90 s | 72-108 s |
| 2 | 120 s | 96-144 s |
| 3 | 180 s | 144-216 s |
| 4 | 180 s | 144-216 s |
| 5 | 210 s | 168-252 s |
| 6 | 180 s | 144-216 s |
| 7 | 210 s | 168-252 s |
| 8 | 240 s | 192-288 s |
| 9 | 180 s | 144-216 s |
| 10 | 210 s | 168-252 s |
| **Total design curve** | **1,800 s / 30:00** | **Aggregate 1,620-1,980 s / 27:00-33:00** |

Measurement protocol:

- at least five qualified players;
- declared seeds `0`, `305419896` and `3735928559` represented;
- first-clear attempt measured from first interactive input to factual terminal;
- loading, selector/menu time and result-overlay dwell excluded;
- retries, abandonment and assist use recorded separately instead of silently
  discarded;
- catalog version, level revision, seed, browser/device profile and build digest
  recorded with every sample.

The duration curve is not a countdown. The proposed visible 300-second display
timer for Levels 2-5 clamps at zero and play continues. Levels 1 and 6-10 have no
timer.

## Player-visible quality targets

- 15/15 supplied target PNGs have normalized target records.
- Duplicate relationship for images 12-14 remains explicit.
- Levels 1-5 gameplay/result coverage, Levels 6-9 map-only coverage and missing
  Level 10 image remain explicit rather than inferred.
- Every implemented flow slice has a Target Output Pack and Resource Report
  PASS before production activation.
- Every implemented slice is captured from Cocos Browser Preview in Google
  Chrome at a recorded viewport/scenario.
- Zero unresolved critical/high `FIX_REQUIRED` finding is allowed at a gate.
- A visible slice needs independent visual, game-feel and balance PASS; a
  producer screenshot or Editor view is not acceptance evidence.

Current value for all Cocos/Chrome player-visible PASS metrics: **not measured**.

## Runtime and package targets

- Cocos Creator version: 3.8.8.
- Design target: landscape `960 x 540`; responsive safe-area acceptance waits
  for recorded Chrome viewport scenarios.
- Frame target: 60 FPS. Formal frame-time percentile/tolerance is deferred until
  target browser/device profiles are approved; the source boot value alone is
  not device certification.
- Identical valid `{ levelIndex, randomSeed }`, catalog digest and runtime version
  must produce the same deterministic assignment/build trace.
- Invalid/missing config must fail before interaction and leave zero partial
  playable nodes.
- Production runtime reads zero files from `docs`, `inputs`, `.agent-work` or an
  external framework checkout.
- Final deliverables, only after Gate 5, remain
  `deliverables/cocos-project/` and `deliverables/web-standalone.zip`.

No numeric package-size ceiling is evidenced yet. Record actual compressed,
uncompressed and resource totals during final validation instead of inventing a
Gate 0 limit.

## Unopened product metrics

DAU, retention rate, ad performance, monetization, coin economy, energy economy,
shop conversion and map progression funnel targets are not approved for this
baseline. If those features are opened, their stable owners must define
independent balancing and acceptance metrics before implementation.
