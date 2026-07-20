# Giải Đố Vít — Base Layer acceptance

## Replacement Gate 0 acceptance boundary

This file replaces the earlier Gate 1-oriented acceptance plan. It accepts a
**headless design/configuration package**, not a Cocos runtime, playable level,
visual comparison, solver proof, or balance playtest.

Two statuses are intentionally separate:

- **DESIGN PASS** means the current GD, schema, ten-entry catalog, mappings and
  test oracles are complete enough for replacement Gate 0 review.
- **RUNTIME DEFERRED** means Stage 1 contract revalidation, Stage 2 production
  code, BaseLayerLab, Cocos Browser Preview evidence and independent QC still
  have to prove the behavior.

The preserved TypeScript contract in `assets/app/contracts/base-run.ts` belongs
to the earlier unapproved Stage 1 proposal. It still proves the exact two-field
input principle, but its modulo layout mapping, source target boxes and
five-slot temporary tray output do not describe this target-first catalog. Its
neutral owner must revalidate it after the replacement Gate 0 is approved.

## Acceptance index

| ID | Gate 0 condition | Current evidence | Status |
| --- | --- | --- | --- |
| `BL-GD-001` | Define the complete Base player promise, loop, start/pass/fail/cancel boundary, timer policy, ownership and ten-level curve without relabelling target-only design as source fact. | [GD.md](GD.md), [MECHANICS.md](MECHANICS.md), [BALANCING.md](BALANCING.md), [UI-UX.md](UI-UX.md). | **DESIGN PASS / RUNTIME DEFERRED** |
| `BL-CONFIG-001` | Supply a closed, versioned schema and exactly ten explicit, schema-valid entries with no implicit repeat/default/generated level. | [level-config.schema.json](config/level-config.schema.json), [level-catalog.proposed.json](config/level-catalog.proposed.json), semantic validator. | **DESIGN PASS** — `1.0.1-gate0-proposed`; AJV 2020-12 PASS; 10 entries; 1,518 semantic assertions. |
| `BL-CONFIG-002` | Resolve an exact entry and every geometry/profile/media/copy/tutorial/QC reference from immutable input, validate/hash/expand/freeze it before interaction, and forbid screenshots, OCR, scene captures, prior output and modulo fallback as construction data. | [LEVEL-CONFIG.md](LEVEL-CONFIG.md), [DATA.md](DATA.md), [TECH.md](TECH.md), catalog `authorityPolicy`. | **DESIGN PASS / PACKAGED RUNTIME DEFERRED** |
| `BL-ELEMENT-001` | List every Base element and map it to an authoritative config object or explicit runtime-only state; route every non-Base visual element to its owner. | [ELEMENTS.md](ELEMENTS.md), [CONFIG-CENSUS.md](CONFIG-CENSUS.md). | **DESIGN PASS / RESOURCE PREFLIGHT BLOCKED** |
| `BL-LEVEL-001` | State the exact source and product counts and provide ten explicit per-level geometry selections. | [LEVEL-CATALOG.md](LEVEL-CATALOG.md), catalog JSON. | **DESIGN PASS** — 8 source layouts; 10 configured entries; 122 configured plate instances and 462 holes including explicit reuse. |
| `BL-LEVEL-002` | Declare every setting required to author one level and map each proposed entry to source/target evidence, phases, controls, locks, timer, media and balance. | [LEVEL-CONFIG.md](LEVEL-CONFIG.md), [LEVEL-CATALOG.md](LEVEL-CATALOG.md), [UI-UX.md](UI-UX.md). | **DESIGN PASS / TARGET FIDELITY DEFERRED** |
| `BL-DURATION-001` | Define an approximately 30-minute ten-level first-clear curve and a measurable protocol without turning that budget into a timeout. | [BALANCING.md](BALANCING.md), catalog `balance` plus every `levels[].balance`. | **DESIGN PASS** — exact target sum 1,800 s; playtest evidence deferred. |
| `BL-CON-001` | Accept only the exact immutable two-field run request. | Scenario below and [INPUT-OUTPUT.md](INPUT-OUTPUT.md). | **ORACLE COMPLETE / EXECUTABLE REVALIDATION DEFERRED** |
| `BL-CON-002` | Perform exact catalog lookup and fail closed when config is missing or invalid. | Scenario below, schema/catalog and semantic validator. | **DESIGN PASS / RUNTIME TEST DEFERRED** |
| `BL-CON-003` | Produce deterministic per-phase triple-count-compatible initial state from one stream, input, catalog digest and runtime version. | Scenario below and deterministic policies in catalog. | **ORACLE COMPLETE / SOLVER + RUNTIME TEST DEFERRED** |
| `BL-CON-004` | Settle one factual pass only after every configured phase clears. | Scenario below. | **ORACLE COMPLETE / RUNTIME TEST DEFERRED** |
| `BL-CON-005` | Settle rack-full puzzle failure only after five playable positions commit and no match/transfer can resolve them. | Scenario below. | **ORACLE COMPLETE / RUNTIME TEST DEFERRED** |
| `BL-CON-006` | Preserve covered rejection, exclusive reservation, deterministic triple removal, configured rotation and idempotent numeric-lock behavior. | Scenario below and [MECHANICS.md](MECHANICS.md). | **ORACLE COMPLETE / RUNTIME + QC DEFERRED** |
| `BL-CON-007` | Dismiss exit confirmation and resume the same immutable run. | Scenario below. | **ORACLE COMPLETE / RUNTIME TEST DEFERRED** |
| `BL-CON-008` | Confirm exit as typed cancellation with no normal output. | Scenario below. | **ORACLE COMPLETE / RUNTIME TEST DEFERRED** |
| `BL-CON-009` | Fail closed for input/config/integrity/runtime errors; timer expiry remains nonterminal. | Scenario below. | **ORACLE COMPLETE / RUNTIME TEST DEFERRED** |
| `BL-CON-010` | Run Base without concrete Gearbox, retention, storage, wallet, map or platform services. | Scenario below and dependency boundaries in [TECH.md](TECH.md). | **ORACLE COMPLETE / MODULE TEST DEFERRED** |

## Shared future harness rules

- Tests and BaseLayerLab call the same production `BaseLayer.run` and injected
  `LevelCatalogRepository`; they never mutate scene nodes to force a result.
- A fixture records exact two-field input, catalog/config digest, runtime
  version, resolved immutable snapshot digest, seed, action trace and terminal
  output or typed error.
- Runtime construction uses the packaged project-owned catalog snapshot. The
  Stage 0 `docs/reference` includes are import evidence only and cannot remain
  shipping dependencies.
- A schema-valid level is not accepted as solvable until an approved legal
  replay or deterministic solver clears every phase for the declared seed set.
- Player-visible motion, physics, input feel, audio and presentation require a
  task-specific QC preflight and current Cocos Browser Preview evidence captured
  in Google Chrome. Headless tests cannot self-approve them.
- No test may use a screenshot, OCR result, captured scene, prior `RunOutput`,
  modulo formula or generated fallback as level data.

## `BL-CON-001` — exact immutable request

- **Fixture/input:** trusted and untrusted values around
  `{ levelIndex: 0, randomSeed: 0 }`; boundaries include index 9, uint32 maximum,
  missing keys, extra geometry/retention keys, symbol/hidden keys, negative or
  fractional indices and out-of-range seeds.
- **Action:** validate at the public Base boundary before repository access,
  node creation or listener registration.
- **Oracle:** a valid canonical value is detached/frozen and has exactly
  `levelIndex` and `randomSeed`. Every malformed shape returns `invalid-input`
  with zero catalog/scene mutation.
- **Future evidence:**
  `test/base-layer/stage2/run-input-and-config-resolution.test.ts` and
  `BL-LAB-LOAD-01`/`BL-LAB-LOAD-ERR`.

## `BL-CON-002` — exact catalog resolution, no fallback

- **Fixture/input:** indices 0–9 plus missing/out-of-range indices, a duplicate
  ID, corrupt source hash, unknown camera/safe-area/copy/media/QC ref, invalid
  phase target, unresolved selected-hole/rotation tutorial target and
  schema-invalid entry.
- **Action:** perform exact lookup, schema validation, integrity/reference
  resolution, geometry expansion and recursive snapshot freeze.
- **Oracle:** indices 0–9 resolve exactly `level-01..level-10`; indices 8 and 9
  execute their explicit `Customs2`/`Customs3` reuse entries. Missing or invalid
  data or unresolved typed reference returns `level-not-found`,
  `invalid-level-config` or
  `level-config-integrity` before interaction. No default, source modulo repeat,
  output-derived repair or screenshot-derived board exists.
- **Future evidence:**
  `test/base-layer/stage2/run-input-and-config-resolution.test.ts`.

## `BL-CON-003` — deterministic snapshot and color assignment

- **Fixture/input:** two fresh runs for every catalog entry with the same seed
  and digest; repeat with seeds `0`, `305419896` and `3735928559`.
- **Action:** expand stable phase/layer/plate/hole IDs, create one
  `mulberry32-v1` stream, then for every phase in configured order create its
  complete triples, Fisher–Yates shuffle only that phase inventory and assign
  through that phase's reverse hole traversal before continuing the stream.
- **Oracle:** equal input + catalog digest + runtime version produces
  byte-identical resolved IDs, draw count, ordered per-phase
  color/swap/assignment trace and initial state digest. Across all 13 phases and
  the three declared seeds, every phase's per-color count is divisible by
  `matchSize`. The regression fixture reproduces the forbidden global Level 3
  seed-0 phase-1 counts `2/4/6/5/4`. Clock, storage, portal state,
  `Math.random()` and prior runs are not read. This oracle does not claim legal
  action-order solvability.
- **Future evidence:** `test/base-layer/stage2/deterministic-builder.test.ts`.

## `BL-CON-004` — settled factual pass and phase order

- **Fixture/input:** one single-phase and one two-phase catalog entry, with the
  last legal triple ready to settle.
- **Action:** commit the final screw, remove/compact the triple, settle lock and
  transfer work, advance an intermediate phase where configured, then clear the
  final phase; deliver one late callback.
- **Oracle:** an intermediate phase creates no terminal output. Final clear
  returns exactly one factual pass with the frozen level identity/digest, every
  phase complete, every screw conserved and removed/matched, empty playable
  rack and zero reservations/transfers. The late callback is inert. Output has
  no reward, first-clear, progression, save, route or next-level data.
- **Future evidence:** `test/base-layer/stage2/terminal-pass-and-phases.test.ts`.

## `BL-CON-005` — settled five-position rack failure

- **Fixture/input:** a reachable state with four committed playable rack slots,
  one exposed nonmatching screw, configured screws remaining and no pending
  removable triple.
- **Action:** reserve the fifth playable slot, test terminal state while the
  transfer is pending, commit it, process every deterministic match/compaction
  opportunity and settle again.
- **Oracle:** reservation-time fullness is not terminal. Exactly one factual
  failure occurs only with five committed playable positions, no pending
  removable triple, zero reservations/transfers and at least one configured
  screw remaining. Locked visible positions 6–7 do not count as capacity. No
  progression/reward/route decision is present.
- **Future evidence:** `test/base-layer/stage2/rack-failure.test.ts` and
  `BL-LAB-RACK-FAIL`.

## `BL-CON-006` — action transaction, coverage, matching, rotation and locks

- **Fixture/input:** covered and exposed screws, at least two available rack
  destinations, a same-color triple candidate, a rotation-enabled phase and
  Levels 4/5 lock fixtures.
- **Action:** reject a covered tap; hold one accepted transfer after reservation
  while attempting another claim; commit/rollback; create a triple; drag inside
  and beyond angle bounds; decrement a positive lock to zero and revisit its
  callback; load the Level 5 zero-state lock.
- **Oracle:** covered rejection changes no puzzle facts. One destination has at
  most one owner and every accepted transfer commits or rolls back once. The
  first left-to-right same-color triple removes exactly three and compacts
  deterministically. Rotation is available only when configured, clamps to its
  range and refreshes coverage before taps resume. A lock effect applies exactly
  once; Level 5 zero-state enables rotation immediately.
- **Future evidence:** `test/base-layer/stage2/action-transactions.test.ts`,
  `rotation-and-locks.test.ts`, and Lab scenarios for Levels 2/4/5.

## `BL-CON-007` — dismissed exit resumes the same run

- **Fixture/input:** an interactive run with frozen snapshot identity, active
  phase/rack facts and optional visible timer.
- **Action:** request exit, pause owned input/presentation timing, dismiss, then
  perform one legal action.
- **Oracle:** dismissal returns neither output nor error, creates no replacement
  run, preserves snapshot/domain facts and re-enables the same run. A visible
  timer resumes from its paused display value and remains non-authoritative.
- **Future evidence:** `test/base-layer/stage2/cancellation.test.ts`.

## `BL-CON-008` — confirmed exit cancels without output

- **Fixture/input:** the same active-run fixture with spies for listeners,
  schedules, tweens, transient nodes, physics bodies and terminal callbacks.
- **Action:** request and confirm exit, then deliver late callbacks.
- **Oracle:** Base returns one typed `cancelled` error, no normal `RunOutput` or
  completed envelope, cleans owned resources idempotently and ignores late
  callbacks. No Post/progression/wallet action is triggered by Base.
- **Future evidence:** `test/base-layer/stage2/cancellation.test.ts` and
  `BL-LAB-EXIT`.

## `BL-CON-009` — fail-closed errors and nonterminal timer expiry

- **Fixture/input:** malformed input, missing entry, schema violation, corrupt
  hash, unknown source/profile/asset, malformed transform, initialization fault,
  active runtime fault and an enabled display timer advanced past zero.
- **Action:** invoke the public boundary or inject the owned fault at its named
  lifecycle point; advance the timer without player action.
- **Oracle:** input/config/integrity errors occur before an interactive board;
  runtime fault disables input and performs idempotent cleanup. Every error has
  no factual output. Timer zero clamps and play continues; it never produces
  pass, failure, cancellation, reward or navigation.
- **Future evidence:** `test/base-layer/stage2/error-boundary.test.ts` and
  `BL-LAB-LOAD-ERR`.

## `BL-CON-010` — independent Base execution

- **Fixture/input:** a composition containing only Base domain/config/adapters,
  neutral run/error primitives and fakes for Cocos-facing presentation/audio.
  Gearbox, progression, storage, save, map, economy and platform services are
  absent.
- **Action:** execute exact resolution, deterministic build, accepted/rejected
  actions, rotation/lock/phase paths, pass, failure, cancellation and errors via
  the production API.
- **Oracle:** focused results/traces are unchanged; the module graph and spies
  record zero concrete cross-layer lookup. Missing optional external services
  cannot prevent a Base run.
- **Future evidence:** `test/base-layer/stage2/base-independence.test.ts` and
  `BL-LAB-INDEPENDENT`.

## Current Stage 0 machine evidence

From the game Git root:

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
```

Current expected result:

```text
valid: true
schema: AJV draft 2020-12 PASS
configVersion: 1.0.1-gate0-proposed
levels: 10
phases: 13
sourceLayouts: 8
expectedFirstClearSeconds: 1800
declaredSeeds: 3
seededPhaseInventoryChecks: 39
legacyGlobalLevel03Seed0Phase01Counts: 2/4/6/5/4
semanticAssertions: 1518
```

The validator checks shape, hashes, exact selections, finite transforms,
archetype anchors/capacities, phase totals, camera/safe-area/copy/media refs,
selected-hole/rotation tutorial targets, normalized phase/QC targets,
rack/timer/rotation consistency, explicit Levels 9/10, the duration sum,
forbidden construction sources and per-phase color counts for every declared
seed. It proves reference closure and triple-count compatibility. It does not
prove legal action-order solvability, gameplay feel, actual resource imports or
visual fidelity; deterministic solver/legal-replay remains a Stage 2 blocker.

## Target evidence and quality status

The 15 supplied PNGs are immutable targets: 13 unique hashes, direct Base board
coverage for Levels 1–5, progression-map-only coverage for Levels 6–9 and no
image for Level 10. Result/economy/map portions remain outside Base ownership.
The QC Resource Report marks future Cocos resources and player-visible preflight
blocked. Consequently no `PASS` is claimed for Cocos Preview or Google Chrome.

The later provider ZIP comparison found all **99/99** payload files identical
to `inputs/game-reference`; it strengthens provenance and changes no config or
acceptance conclusion. See the
[provider archive verification](../reference/evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md).

## Gate disposition

All Stage 0 Base design/config acceptance IDs above are ready for developer
review. Replacement Gate 0 remains open until the developer explicitly approves
the target-first conflicts and proposed catalog. After approval, Stage 1 must
revalidate the neutral contract before Stage 2 can implement the Base runtime.
No historical Gate 0/Gate 1 commit is rewritten by this corrective package.
