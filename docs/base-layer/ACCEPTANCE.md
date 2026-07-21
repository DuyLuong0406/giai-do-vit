# Giải Đố Vít — Base Layer acceptance

## Disposition

The corrected Gate 0 design baseline is developer approved at commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`. This Base-owned Stage 1 contract
refreeze is **FIX_READY for independent review**. It is not a Gate 1 approval,
runtime catalog, gameplay implementation, playable slice, measured balance
result or visual acceptance; Gate 1, Stage 2 and runtime remain closed.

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
- compiled-source shuffle parity: one draw/swap per hole including the final
  `index=0`, `swapIndex=0` no-op, total draws `tripleCount + holeCount`, and
  unchanged assignment/queue fixtures for seeds `0`, `0x12345678` and
  `0xdeadbeef`;
- exact source identities/ownership and ordered five-cue Base media selection;
- four semantic corruption probes fail closed;
- forbidden construction sources and retired mechanic/config fields absent;
- candidate media runtime paths null and runtime approval false.
- 11 focused Base contract tests covering workflow/catalog separation,
  canonical digest semantics, exact immutable input, all 30 board/seed
  deterministic constructions, factual pass/failure, typed no-output errors
  and independence from parked Neutral WIP.

These checks validate design data and deterministic inventory only. They do not
prove legal tap-order solvability, production resources, Cocos behavior, game
feel or duration.

## Acceptance index

| ID | Stage 1 Base refreeze condition | Machine/document evidence | Status |
| --- | --- | --- | --- |
| `BL-GD-001` | Freeze the source-aligned player promise, tap/coverage/box/tray loop, terminals, presentation and ownership without image-derived mechanics. | [GD.md](GD.md), [MECHANICS.md](MECHANICS.md), exact catalog profiles. | **BASELINE PASS / RUNTIME DEFERRED** |
| `BL-CONFIG-001` | Keep the closed v2 schema and exactly ten explicit candidate entries with no substitute. | byte-identical schema/catalog plus AJV closed-shape probes. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-CONFIG-002` | Resolve exact entry and canonical digest, retain source hashes/counts/geometry/profiles/media, and forbid every fallback source. | [LEVEL-CONFIG.md](LEVEL-CONFIG.md), catalog validator and focused mutation tests. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-ELEMENT-001` | Map Base elements to config/runtime facts and route non-Base elements to owners. | [ELEMENTS.md](ELEMENTS.md), [CONFIG-CENSUS.md](CONFIG-CENSUS.md). | **BASELINE PASS / RUNTIME DEFERRED** |
| `BL-LEVEL-001` | Keep exact unique/configured totals and ten mappings, including explicit repeats. | [LEVEL-CATALOG.md](LEVEL-CATALOG.md), exact TS entry assertions and source hashes. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-LEVEL-002` | Preserve revision-3 identity, source/proposal provenance, complete source board, profiles/media and provisional duration. | schema closure plus TS snapshot/provenance assertions. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-DURATION-001` | Preserve the ten-value 1,800-second hypothesis as provisional/non-terminal and require later measured evidence. | [BALANCING.md](BALANCING.md), catalog and TS assertions. | **CONTRACT PASS / MEASUREMENT DEFERRED** |
| `BL-CON-001` | Accept only immutable `levelIndex` and `randomSeed`. | exact-key/domain/freeze focused tests. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-CON-002` | Exact lookup and typed fail-closed missing/invalid/integrity behavior. | canonical digest, semantic/array drift, shape and missing-index tests. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-CON-003` | Deterministic whole-board triples, source-parity shuffle draws, assignments and derived queue from the five colors/injected seed. | 30 repeat board/queue checks, inclusive-loop oracle, terminal-no-op proof and pinned trace digests for three seeds. | **CONTRACT PASS / SOLVER + RUNTIME DEFERRED** |
| `BL-CON-004` | Validate one settled factual pass after all screws/transactions clear. | pass output/conservation/identity tests. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-CON-005` | Validate settled failure only with five temporary commits and screws remaining. | failure/conservation/settlement negative tests. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-CON-006` | Preserve source transaction/motion/cue/progress/plate obligations. | [MECHANICS.md](MECHANICS.md), catalog profile assertions; behavior remains later work. | **ORACLE PASS / RUNTIME + QC DEFERRED** |
| `BL-CON-007` | Dismiss exit and resume the same immutable run. | typed non-terminal boundary and future scenario. | **BOUNDARY PASS / RUNTIME DEFERRED** |
| `BL-CON-008` | Confirm exit as typed cancellation after idempotent cleanup with no output. | focused cancellation/error-output parity test. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-CON-009` | Fail closed for all typed input/config/integrity/runtime errors; duration cannot terminate. | six error-code paths, exact output validator and time-limit assertions. | **CONTRACT PASS / RUNTIME DEFERRED** |
| `BL-CON-010` | Remain independent of concrete Gearbox, retention, storage, reward and platform services. | import/stale-symbol scan and [TECH.md](TECH.md). | **MODULE BOUNDARY PASS / RUNTIME DEFERRED** |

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
required. The shuffle visits indices `holeCount - 1` through `0`, consumes
exactly `holeCount` draws/swaps and ends with `index=0`, `swapIndex=0`; total
construction draws are `tripleCount + holeCount`. For each entry and each
declared seed, two builds must produce identical traces, assign every hole once
and leave every per-color total divisible by three. The terminal draw must not
change assignments or the queue, and no later construction step may consume
randomness. Reverse assigned traversal emits a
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

### Public start boundary

- **Input:** valid boundaries plus missing/extra keys, bad scalar domains,
  missing index, wrong digest/hash/count/profile/media and unapproved runtime
  path.
- **Action:** call public Base API before node/listener creation.
- **Oracle:** valid input freezes one exact full board; every invalid case
  returns its stable typed error with zero scene mutation or substitute layout.

### Deterministic builder

- **Input:** every entry with all three declared seeds, repeated twice.
- **Action:** build complete triples, seeded shuffle, reverse assignment and
  the occurrence-derived target queue; initialize serialized boxes.
- **Oracle:** identical traces/digests for repeats; exactly one shuffle
  draw/swap per hole with final `0 <-> 0`; total draws equal
  `tripleCount + holeCount`; assignments/queues stay pinned for seeds `0`,
  `0x12345678` and `0xdeadbeef`; all holes are assigned once;
  color totals divisible by three; exact queue multiplicity/initial/replacement
  partitions; no clock/storage/portal/random global read.

### Transactions and terminals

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

### Cancellation

- **Input:** interactive immutable run with cleanup spies.
- **Action:** dismiss once, continue legally, then confirm exit and deliver late
  callbacks.
- **Oracle:** dismissal resumes the same state; confirmation returns one typed
  cancellation, no normal output, idempotent cleanup and no downstream action.

### Independence

- **Input:** Base domain/config plus fake Cocos-facing adapters only.
- **Action:** execute load, tap transactions, pass, failure, cancel and errors.
- **Oracle:** no concrete Gearbox, retention, storage, reward or platform
  lookup; focused behavior remains unchanged.

## Current verification

Run from the game Git root:

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node --test --test-isolation=none .agent-work\layers\base-layer\scratch\level-catalog.test.mjs
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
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
stage1BaseContractTest=11 passed / 0 failed
```

## Quality boundary and gate disposition

External Reference/QC evidence remains comparison-only and production resource
preflight remains blocked. No player-visible task or machine quality PASS is
created here.

The Base worker returns **FIX_READY**, does not complete lifecycle, stage or
commit, and does not approve Gate 1. Before Base lifecycle completion, the
orchestrator must route the coherent-deliverable project-learning checkpoint to
the stable project agent. Neutral contract refreeze is the next Stage 1 owner;
the next unopened gate remains Gate 1 after the full ordered chain and
independent coherence review.
