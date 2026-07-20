# Giải Đố Vít — Base Layer acceptance

## Disposition

The source-aligned Base design/config package is **FIX_READY for independent
Gate 0 review**. It is not developer approved, runtime approved, implemented,
playable, balance-accepted or visually accepted. Stage 1 remains paused and
later gates remain closed.

Machine validation currently proves:

- strict AJV draft 2020-12 PASS plus rejection of unknown top-level, level and
  nested fields;
- exactly ten explicit IDs/indices and one complete board per entry;
- Levels 1–8=`Customs1..8`, Level 9=`Customs3`, Level 10=`Customs4`;
- exact source hashes/counts and totals of 132 plates, 498 holes, 166 triples;
- preserved unique source totals of eight layouts, 104 plates, 393 holes and
  131 triples;
- provisional first-clear values totaling 1,800 seconds and a required 27–33
  minute measured protocol;
- deterministic complete-triple construction for 10 boards × 3 seeds;
- deterministic target-color queue, initial-box and replacement derivation for
  those same 30 board/seed cases;
- exact source identities/ownership and ordered five-cue Base media selection;
- four semantic corruption probes fail closed;
- forbidden construction sources and retired mechanic/config fields absent;
- candidate media runtime paths null and runtime approval false.

These checks validate design data and deterministic inventory only. They do not
prove legal tap-order solvability, production resources, Cocos behavior, game
feel or duration.

## Acceptance index

| ID | Gate 0 condition | Machine/document evidence | Status |
| --- | --- | --- | --- |
| `BL-GD-001` | Define the source-aligned player promise, tap/coverage/box/tray loop, settled terminals, presentation and ownership without image-derived mechanics. | [GD.md](GD.md), [MECHANICS.md](MECHANICS.md), catalog profile checks. | **FIX_READY / RUNTIME DEFERRED** |
| `BL-CONFIG-001` | Provide a closed versioned schema and exactly ten explicit candidate entries with no missing-entry substitute. | schema, catalog, three AJV closed-shape probes. | **PASS — CANDIDATE DATA** |
| `BL-CONFIG-002` | Resolve exact entry, canonical digest, source hash/counts, complete geometry, profiles and media before interaction; forbid screenshots/OCR/scene/output/formula/default construction. | [LEVEL-CONFIG.md](LEVEL-CONFIG.md), validator authority checks. | **PASS — AUTHORING VALIDATION / RUNTIME DEFERRED** |
| `BL-ELEMENT-001` | Map every Base element to config or runtime-only state and route non-Base elements to their owners. | [ELEMENTS.md](ELEMENTS.md), [CONFIG-CENSUS.md](CONFIG-CENSUS.md). | **FIX_READY / RUNTIME DEFERRED** |
| `BL-LEVEL-001` | State exact unique/configured totals and ten complete-board mappings, including explicit repeats. | [LEVEL-CATALOG.md](LEVEL-CATALOG.md), 8 source hash checks and exact total assertions. | **PASS — CANDIDATE DATA** |
| `BL-LEVEL-002` | Every entry carries identity/revision/provenance/source/hash/counts/full geometry/profiles/destination/coverage/motion/progress/terminal/tutorial/assets/audio/duration. | Closed schema required-field checks and semantic reference closure. | **PASS — CANDIDATE DATA** |
| `BL-DURATION-001` | Record the ten-value 1,800-second hypothesis as provisional only; acceptance requires ≥5 qualified players ×3 seeds and 27–33-minute measured result. | [BALANCING.md](BALANCING.md), tuning assertions. | **PROTOCOL FIX_READY / MEASUREMENT DEFERRED** |
| `BL-CON-001` | Accept only immutable `levelIndex` and `randomSeed`. | [INPUT-OUTPUT.md](INPUT-OUTPUT.md), future scenario below. | **ORACLE FIX_READY / TYPE + RUNTIME DEFERRED** |
| `BL-CON-002` | Exact lookup and fail closed for missing/invalid/integrity-failed config. | authority/schema/digest/hash checks; future scenario below. | **AUTHORING PASS / TYPE + RUNTIME DEFERRED** |
| `BL-CON-003` | Deterministic whole-board complete-triple state and target-color queue from the five source colors and injected seed. | 30 board plus 30 queue checks; future scenario below. | **INVENTORY PASS / SOLVER + RUNTIME DEFERRED** |
| `BL-CON-004` | Settle exactly one factual pass after the full board and all transactions clear. | terminal profile and future scenario below. | **ORACLE FIX_READY / RUNTIME DEFERRED** |
| `BL-CON-005` | Settle failure only after five temporary commits with no reservation/drain and screws remaining. | destination/terminal profiles and future scenario below. | **ORACLE FIX_READY / RUNTIME DEFERRED** |
| `BL-CON-006` | Preserve covered rejection, exclusive reservation, commit/rollback, queued box completion/replacement, exact source motion/cues, compatible drain, progress and plate lifecycle. | [MECHANICS.md](MECHANICS.md), exact profile assertions. | **ORACLE FIX_READY / RUNTIME + QC DEFERRED** |
| `BL-CON-007` | Dismiss exit and resume the same immutable run. | future scenario below. | **ORACLE FIX_READY / RUNTIME DEFERRED** |
| `BL-CON-008` | Confirm exit as typed cancellation with cleanup and no normal output. | future scenario below. | **ORACLE FIX_READY / RUNTIME DEFERRED** |
| `BL-CON-009` | Fail closed for input/config/integrity/runtime errors and never let duration values end a run. | [INPUT-OUTPUT.md](INPUT-OUTPUT.md), catalog time-limit assertions. | **ORACLE FIX_READY / RUNTIME DEFERRED** |
| `BL-CON-010` | Execute Base without concrete Gearbox, retention, storage, reward or platform services. | [TECH.md](TECH.md), [LAB.md](LAB.md), future module test. | **ORACLE FIX_READY / MODULE TEST DEFERRED** |

## Machine acceptance checks

### Closed schema and exact catalog

The private validator compiles the schema with AJV, validates the catalog, then
probes unknown properties at three nesting levels. It verifies all ten
index/ID/source/hash/count/duration records and exact explicit reuse identities.

### Complete source geometry and totals

All eight source geometry files must exist and match their SHA-256, prefab
identity, layer/plate/hole counts and enumerated plate instances. Every entry
must select the entire file, preserve source ordering/transforms and match its
expected counts. Sums must equal 132/498/166; source census stays 104/393.

### Forbidden data and runtime paths

The catalog must have no alternate board subdivision, target-only control,
obstacle, display-clock, difficulty or quality-ID fields. It must exclude
screenshots, OCR, captured scene state, previous output, source runtime formula
and generated defaults as construction sources. Candidate asset/audio runtime
paths remain null.

### Provisional duration

Values must equal `[75,105,200,175,150,175,235,310,200,175]`, total 1,800,
carry provisional status and prohibit runtime termination. The protocol must
require at least five qualified players, three fixed seeds per player, retained
failures/retries/cancellations and measured 1,620–1,980-second acceptance.

### Deterministic colors

The palette must be exactly yellow/green/pink/orange/brown. Match size is three;
generation covers the whole board; Fisher–Yates and reverse traversal are
required. For each entry and each declared seed, two builds must produce
identical traces, consume the expected draws, assign every hole once and leave
every per-color total divisible by three. Reverse assigned traversal emits a
target color on each color occurrence 1, 4, 7 and so on. The queue must contain
`holeCount / 3` entries with each color repeated `colorCount / 3` times; its
first three values initialize active boxes and its remainder drives serialized-
order replacements.

### Exact source profiles and media

The validator pins all source identities/hashes, the exact full-box motion
sequence and the ordered per-level Base cues `audio.background`,
`audio.booster-collect`, `audio.fly-back`, `audio.treasure-click`, `audio.ban`.
The box-completion and accepted-screw cues are Base-owned; win/lose are
Gearbox Post-owned. Mutated source display identity, asset identity, audio UUID
or Base cue set must fail closed.

## Future runtime scenarios

### `BL-CON-001/002/009` — public start boundary

- **Input:** valid boundaries plus missing/extra keys, bad scalar domains,
  missing index, wrong digest/hash/count/profile/media and unapproved runtime
  path.
- **Action:** call public Base API before node/listener creation.
- **Oracle:** valid input freezes one exact full board; every invalid case
  returns its stable typed error with zero scene mutation or substitute layout.

### `BL-CON-003` — deterministic builder

- **Input:** every entry with all three declared seeds, repeated twice.
- **Action:** build complete triples, seeded shuffle, reverse assignment and
  the occurrence-derived target queue; initialize serialized boxes.
- **Oracle:** identical traces/digests for repeats; all holes assigned once;
  color totals divisible by three; exact queue multiplicity/initial/replacement
  partitions; no clock/storage/portal/random global read.

### `BL-CON-004/005/006` — transactions and terminals

- **Input:** covered/exposed screws, matching/nonmatching destinations, a box
  with two commits, compatible tray content, final-clear state and four-then-
  five temporary commits.
- **Action:** reject, reserve, transfer, commit/rollback, complete/replace/drain,
  settle pass/failure and deliver late callbacks.
- **Oracle:** no mutation on rejection; exclusive reservations; exactly-once
  transaction effects; exact full-box shake/departure/replacement/activation
  targets and Base cues; serialized queue consumption; progress on full box
  only; one terminal after all work settles; late callbacks inert; no
  Post-owned output fields.

### `BL-CON-007/008` — cancellation

- **Input:** interactive immutable run with cleanup spies.
- **Action:** dismiss once, continue legally, then confirm exit and deliver late
  callbacks.
- **Oracle:** dismissal resumes the same state; confirmation returns one typed
  cancellation, no normal output, idempotent cleanup and no downstream action.

### `BL-CON-010` — independence

- **Input:** Base domain/config plus fake Cocos-facing adapters only.
- **Action:** execute load, tap transactions, pass, failure, cancel and errors.
- **Oracle:** no concrete Gearbox, retention, storage, reward or platform
  lookup; focused behavior remains unchanged.

## Current verification

Run from the game Git root:

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node --test --test-isolation=none .agent-work\layers\base-layer\scratch\level-catalog.test.mjs
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --json
```

Current catalog result:

```text
valid=true
strict AJV draft 2020-12 PASS with three closed-shape rejection probes
schemaVersion=2
configVersion=2.0.0-gate0-candidate-source-aligned
status=candidate-awaiting-gate0-approval
runtimeApproved=false
schemaSha256=79c16dbbdfaecd91db5f918e1ece6d8823abed018c4d5009cb8de855307e3ab3
catalogFileSha256=3bab8442e93b2bdcbffa2e7c0e3388b7849ffec82051a5ee3bc422e6afd90050
catalogCanonicalDigest=757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52
levels=10; boards=10; sourceLayouts=8
configuredPlates=132; configuredHoles=498; configuredTriples=166
expectedFirstClearSeconds=1800
qualifiedPlayers=5; seedsPerPlayer=3; seededBoardChecks=30
seededTargetQueueChecks=30; baseAudioCueCount=5; semanticNegativeProbes=4
semanticAssertions=964
privateTest=1 passed / 0 failed
```

## Quality boundary and gate disposition

External Reference/QC evidence remains comparison-only and production resource
preflight remains blocked. No player-visible task or machine quality PASS is
created here.

The Base worker returns **FIX_READY**, does not complete lifecycle, does not
stage/commit, and does not approve Gate 0. The next decision is developer Gate
0 review of the corrected layered baseline.
