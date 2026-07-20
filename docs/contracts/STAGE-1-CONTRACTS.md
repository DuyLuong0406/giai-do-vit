# Stage 1 neutral catalog and Base-run contracts

## Authority and task boundary

This document is the neutral-contract owner output for corrective task
`stage1-replace-config-driven-neutral-run-contract` and accepted request
`stage1-config-driven-run-contract-20260720`. It replaces the invalidated
`Customs1..8`, target-box and temporary-tray boundary with the developer-approved
replacement Gate 0 catalog semantics.

The task is headless contract work only. It does not implement Base gameplay,
Gearbox, progression, persistence, Cocos scenes or player-visible output. Gate 1,
Stage 2 and runtime implementation remain closed.

## Ownership boundary

| Surface | Neutral contract owns | Neutral contract does not own |
| --- | --- | --- |
| Catalog | Scalar level identity, immutable catalog identity/availability summary and typed query token | Repository, loading, `LevelDefinition`, geometry, palette configuration, timer, balance, assets or provenance |
| Base run | Exact input, deterministic seed primitive, frozen-start output validation context, canonical Base success wrapper, factual terminal output, typed error union and completed envelope | Board simulation, trace, rewards, progression, save, result UI or route |
| Downstream artifacts | Import compatibility through the `LevelIndex` re-export | Current finite progression policy or approval of the opaque first-clear handoff |

No runtime path reads `docs`, `inputs`, screenshots, OCR, captured scenes,
previous output or an external framework checkout.

## Neutral catalog surface

### `NC-CATALOG-001` - scalar identity and exact availability

`LevelIndex` is owned by `assets/app/contracts/level-catalog.ts`. It is a branded
non-negative safe integer. Scalar validity is deliberately independent of
catalog availability: indices `10` and `51` are valid scalar values but are not
configured in this catalog.

`LevelCatalogSummary` contains exactly:

- catalog ID `giai-do-vit.base-levels`;
- config version `1.0.1-gate0-approved`;
- exact-byte catalog digest algorithm and digest;
- a dense immutable ten-entry list in exact order `0..9`.

Each entry contains only `levelIndex`, `levelId`, `displayNumber`, revision and
the exact-byte definition digest identity. The identities are exactly
`level-01..level-10`, display numbers `1..10`, revision `2`.

`LevelCatalogCapability` exposes only `getSummary()` and
`getAvailability(levelIndex)`. The exported token is
`giai-do-vit.level-catalog`. Availability is either `available` with one frozen
entry or `not-configured` with the original scalar index. There is no modulo,
default or generated entry.

Only a summary returned by `createLevelCatalogSummary()` is canonical runtime
evidence. A structural clone or type assertion cannot authorize a Base output
validation context. This proof remains process-local and does not make the
summary a repository or expose private definitions.

The summary carries no level definition, repository, geometry, phase data,
palette configuration, timer, reward, progression, unlock, map or navigation
data.

### `NC-CATALOG-002` - exact-byte integrity boundary

`createLevelCatalogSummary()` is a pure canonicalizer after trusted outer
adapters perform byte I/O:

```text
exact packaged manifest bytes
  -> SHA-256 before parsing, no newline normalization/reserialization
  -> digest carried beside the manifest summary

each complete packaged level-definition resource
  -> independent SHA-256 before parsing
  -> exact ordered actual-digest record 0..9

manifest-bound expected definition digest
  == independently computed actual resource digest
  -> frozen availability entry
```

The catalog digest is not embedded in the byte sequence it hashes. Manifest and
level resources are separate, so neither digest is self-referential. Shape,
order, ID, algorithm and lowercase SHA-256 syntax are exact. Mutation, an added
newline, a missing/misaligned record, hidden/symbol property or expected/actual
mismatch fails closed before an availability summary is returned.

This surface proves identity and availability; the Base-private repository
still owns schema/semantic validation and the detached definition snapshot.

## Base run input and deterministic stream

### `NC-RUN-001` - exact immutable input

`ScrewPuzzleRunInput` has exactly two readonly fields:

| Field | Runtime domain | Meaning |
| --- | --- | --- |
| `levelIndex` | non-negative safe integer | Exact catalog lookup key; not permission to generate a level |
| `randomSeed` | uint32 `0..4294967295` | Initial state of the deterministic Base random stream |

`createScrewPuzzleRunInput()` rejects missing, extra, hidden and symbol keys and
returns a detached frozen copy. Catalog/config/geometry, display, first-clear,
reward, progression and route facts are forbidden input fields.

### `NC-RUN-002` - validation and game-local Base errors

Preparation validates before invoking Base, and Base validates again before
repository access or scene mutation. The exported game-local `BaseRunError`
extends the pinned game-kit error union with:

- `level-not-found`;
- `invalid-level-config`;
- `level-config-integrity`.

`ScrewPuzzleBaseRunError` is an alias of that complete union.
`ScrewPuzzleBaseLayer.run()` returns
`Promise<Result<ScrewPuzzleBaseRunCompletion, BaseRunError>>`. The canonical
completion has exactly `output` and `outputValidationContext`; it is produced by
`createScrewPuzzleBaseRunCompletion()`, which revalidates and detaches output,
requires the canonical context, freezes the wrapper and rejects enumerable,
hidden, symbol and foreign keys. This project-local interface fixes the narrow
pinned generic without editing `assets/game-kit` or the external framework.
Input rejection still uses the pinned `invalid-input` member. Every config error
occurs before interaction and creates no output or completed envelope.

Palette IDs in factual output are stable serialized ASCII identifiers matching
`[A-Za-z0-9][A-Za-z0-9._:-]*`; whitespace, controls and locale-dependent text
are rejected.

### `NC-RUN-003` - deterministic random identity

`RUN_RANDOM_ALGORITHM` remains `mulberry32-v1`. The one stream exposes known
uint32 draws, `[0,1)` floats and a draw count. Base uses the stream continuously
through configured phase order and must not read clock, storage, portal state or
`Math.random()` for gameplay. Production obtains a seed from the injected
`giai-do-vit.run-seed-source` capability; tests/labs use fixed seeds.

## Factual terminal output

### `NC-RUN-004` - exact detached facts

Before interaction, Base creates one immutable output-validation context from:

- a canonical exact-byte catalog summary; and
- exact output-relevant facts copied from the detached frozen level snapshot:
  `levelIndex`, positive `phaseCount`, and a dense ordered palette inventory of
  `{ paletteId, totalScrewCount }` rows.

The returned context contains exactly `resolvedLevel`, `phaseCount` and
`paletteInventory`. Resolved catalog and definition digests are derived from the
canonical summary, never accepted from Base output. The context is separate from
both `RunInput` and `RunOutput`; it contains no definition, geometry, phase
objects, mechanics, rewards, progression or route state. The context factory
rejects cloned catalog evidence, unavailable levels, hidden/symbol/array extras,
duplicate palettes, invalid totals and any aggregate overflow.

`ScrewPuzzleRunOutput` has exactly these recursively validated fields:

| Field | Fact |
| --- | --- |
| `outcome` | `passed/all-phases-cleared` or `failed/rack-full` |
| `resolvedLevel` | executed level index/ID/revision plus catalog ID/version/digest and level-definition digest, including both exact-byte algorithms |
| `phaseCount`, `completedPhaseCount` | configured and completed phase facts |
| `totalScrewCount` | all screws in the executed immutable snapshot |
| `matchedScrewCount` | screws committed into removed triples |
| `rackCommittedScrewCount` | removed-from-board screws settled in the playable rack |
| `remainingScrewCount` | screws still on the board |
| `removedScrewCount` | factual removed-from-board count |
| `byPalette[]` | one dynamic row per configured palette ID with total/matched/rack/remaining counts |
| three transient counters | outstanding reservations, active transfers and active triple removals |

The palette list is dynamic and unique; it is not a fixed yellow/green/pink/
orange/brown object. A catalog may expose `teal` or another stable ID without a
neutral-contract change.

The validator detaches and freezes outcome, resolved identity, palette rows,
the palette array and the output. Every object and array rejects enumerable,
non-enumerable and symbol extras.

`validateScrewPuzzleRunOutput(raw, context)` requires that same canonical
frozen-start context. In addition to internal conservation, output must match the
context's exact resolved identity and both exact-byte digests, configured phase
count, palette row count/order/IDs and every configured palette total. An
internally consistent one-phase, three-screw, invented-palette output with fake
`00...`/`ff...` digests therefore fails closed. Missing, extra, reordered or
duplicate palettes and per-palette total drift also fail closed.

`createScrewPuzzleBaseRunCompletion()` is the only success-wrapper
canonicalizer. It accepts exactly two own keys, revalidates even a detached output
against the supplied canonical context, then returns a frozen wrapper containing
the newly detached output and that context. It does not use output object identity
as proof.

### `NC-RUN-005` - cancellation/error lifecycle

Confirmed exit is `BaseRunError { code: 'cancelled' }`, never an outcome.
Dismissed exit resumes the same run and returns no value. Missing/invalid/
integrity-failed config and unexpected runtime faults return typed errors with no
normal output or envelope. The display timer remains nonterminal; there is no
normal `timeout` outcome.

### `NC-RUN-006` - exact completed envelope

`ScrewPuzzleCompletedRun` narrows the pinned generic envelope to exactly five
keys: `runId`, `input`, `output`, `startedAtMs`, `endedAtMs`.

`createScrewPuzzleCompletedRun()` validates every nested contract, a non-blank
run ID, non-negative finite timestamps and `endedAtMs >= startedAtMs`. It also
requires `output.resolvedLevel.levelIndex === input.levelIndex`; mismatch is the
dedicated envelope field `input-output`. Errors/cancellation never form an
envelope. It takes the explicit same canonical frozen-start context and
revalidates structurally detached output, so valid clones work while forged facts
do not. Retention, reward, save and route additions are rejected.

### `NC-RUN-007` - conservation and settlement

All counters are non-negative safe integers. `phaseCount` and total screws are
positive; completed phases stay within `0..phaseCount`. Every terminal satisfies:

```text
totalScrewCount
  = matchedScrewCount + rackCommittedScrewCount + remainingScrewCount

removedScrewCount
  = matchedScrewCount + rackCommittedScrewCount
```

Every palette row satisfies the first equation, and column sums across all rows
equal all four global palette-accounted counters. Palette IDs are unique. Each
palette total and matched count is divisible by match size `3`; palette rack and
remaining counts individually need not be divisible by three.

At terminal, outstanding reservation, active transfer and active triple-removal
counts are all zero. Unsafe aggregate overflow fails closed.

### `NC-RUN-008` - pass invariant

A pass requires all of the following:

- `completedPhaseCount === phaseCount`;
- `matchedScrewCount === totalScrewCount`;
- `removedScrewCount === totalScrewCount`;
- rack-committed and remaining counts are zero;
- all common conservation and settlement invariants pass;
- resolved identity is one exact `0..9` / `level-01..level-10` revision-2 entry.

### `NC-RUN-009` - rack-full failure invariant

A normal failure requires all of the following:

- `completedPhaseCount < phaseCount`;
- exactly five rack-committed screws;
- `remainingScrewCount > 0`;
- every palette row has fewer than three rack-committed screws, proving no
  committed triple remains pending;
- all common conservation and settlement invariants pass.

### `NC-RUN-010` - factual isolation

The invalidated source symbols and fields are removed without aliases:
`AUTHORED_LAYOUT_IDS`, `SCREW_COLORS`, `resolvedLayoutId`,
`completedTargetBoxCount`, `remainingByColor` and
`temporaryTrayCommittedCount`. Reasons `all-screws-cleared` and
`temporary-tray-full` are invalid.

Normal output also rejects `LevelDefinition`, phase geometry/config, screenshots,
prior output, action/rotation/lock diagnostics, first-clear/unlock/next-level
decisions, rewards, `+50`, wallet/coin/energy/shop state, saves, platform handoff,
result presentation and navigation. Optional action/rotation/lock counters belong
in a detached Base trace if later approved.

## Lifecycle matrix

| Boundary | Result | Downstream rule |
| --- | --- | --- |
| valid input + exact config | interactive run | no terminal yet |
| scalar-valid but unavailable index | `level-not-found` | no board, envelope or Post |
| invalid/integrity-failed config | typed config error | no board, envelope or Post |
| final phase settled | factual pass | Preparation may create the five-key envelope |
| rack settled full | factual failure | Post may interpret failure; no automatic progression/reward |
| exit dismissed | same run resumes | no result |
| exit confirmed | `cancelled` error | no output/envelope/Post |
| display timer reaches zero | same run continues | no timeout output |
| unexpected Base fault | `runtime-error` | cleanup and no false terminal |

## Preserved downstream artifacts

`assets/app/contracts/level-progression.ts` and
`assets/app/contracts/first-clear-handoff.ts` are intentionally unchanged. They
compile through the `LevelIndex` re-export from `base-run.ts`, preserving the
historical audit trail while their owners revalidate later in the mandatory
Stage 1 order.

This neutral task does not approve a high unlock frontier, map behavior, the
opaque handoff value `2`, economy semantics or an active Post flow. The finite
ten-level progression contract and every meta-feature approve/defer decision
remain downstream owner work.

The unchanged regression contract remains executable while awaiting those
owners:

- `NC-PROG-001`: `LevelProgressionCapability` exposes readonly frontier,
  unlock and first-clear queries plus the typed
  `giai-do-vit.level-progression` token. No private state reference is exposed.
- `NC-PROG-002`: `recordPassedLevel(runId, levelIndex)` distinguishes first-clear
  `advanced`, `replay`, exact duplicate and same-run/different-level conflict.
  The first successful call commits an idempotency-ledger record; an exact retry
  returns the stored receipt without another owner mutation.
- `NC-PROG-003`: every successful advanced, replay or duplicate result requires
  a save of slot `giai-do-vit.level-progression`. The helper accepts only a
  report containing that successful slot with no matching save issue; missing,
  failed or contradictory reports fail closed.
- `NC-PROG-004`: the optional historical handoff request remains a frozen exact
  four-key value with deterministic `first-clear:<runId>` identity and opaque
  literal `2`; `accepted` and `duplicate` receipts remain distinct. Its code is
  preserved, but replacement Gate 0 did not authorize calling it in the active
  flow or assigning economy meaning to the value.

## Acceptance and executable evidence

| ID | Focused evidence |
| --- | --- |
| `NC-CATALOG-001` | scalar-valid versus catalog-available distinction, exact 10 identities/display/revision, frozen capability summary, indices 10/51 unavailable |
| `NC-CATALOG-002` | exact manifest digest, manifest-bound expected versus independent actual resource digests, mutation/newline/order/extra/fallback rejection |
| `NC-RUN-001` | exact frozen two-key input and hidden/symbol/foreign-field rejection |
| `NC-RUN-002` | scalar boundaries, stable palette IDs, complete local Base error union and canonical-completion `ScrewPuzzleBaseLayer` |
| `NC-RUN-003` | algorithm ID, known vector, equal-seed trace, float range and seed token |
| `NC-RUN-004` | canonical catalog-derived context; exact identity/digest, phase and palette binding; detached/frozen pass/fail; exact two-key Base wrapper; forged one-phase/three-screw exploit and hidden/symbol/foreign wrapper rejection |
| `NC-RUN-005` | cancellation/config/runtime errors and timeout rejected as output/envelope |
| `NC-RUN-006` | exact five keys, timestamps, nested freeze and input/output level mismatch |
| `NC-RUN-007` | global/row/column equations, divisibility, uniqueness, domains and all transient counters |
| `NC-RUN-008` | all-phase/all-matched pass and exact resolved identity |
| `NC-RUN-009` | strict incomplete phase, five-rack, positive remaining and per-palette rack `<3` |
| `NC-RUN-010` | removed symbols/reasons/fields plus config/reward/progression/save/route/diagnostic isolation |
| `NC-PROG-001..004` (preserved) | original query, idempotency/conflict, save success/failure/contradiction and exact opaque handoff regressions remain green without code changes |

Run from the game Git root:

```powershell
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
```

Expected: all focused neutral tests pass without a concrete Base repository,
gameplay implementation, Gearbox, progression feature, storage adapter or
platform SDK.

## Review guide

Objective: verify a minimal config-driven neutral boundary for ten exact levels.
The expected end state is generic scalar identity, separately proven catalog
availability/integrity, exact two-field run input, a separate canonical
frozen-start validation context, exact immutable Base success wrapper, factual
settled terminal accounting, typed pre-interaction errors and a five-key
identity-consistent envelope.

Review in this order:

1. This document: confirm ownership, equations, terminal rules and unopened
   downstream scope.
2. `assets/app/contracts/level-catalog.ts`: confirm exact-byte trust boundary,
   ten-entry summary, unavailable facts and absence of private definitions.
3. `assets/app/contracts/base-run.ts`: confirm complete local error/interface,
   canonical context and two-key Base completion, exact output shape, dynamic
   palettes, configured-fact binding, conservation and envelope agreement.
4. `test/contracts/stage1-contracts.test.ts`: run the focused command and confirm
   every `NC-CATALOG-*`, `NC-RUN-*` and preserved `NC-PROG-*` row above passes,
   including the one-phase/fake-digest exploit and wrapper-extra cases.

Critical risks are confusing scalar validity with availability, hashing parsed
JSON instead of exact bytes, trusting internally consistent output without the
frozen-start snapshot context, accepting mutable/foreign success-wrapper fields,
accepting a pending palette triple as rack-full, returning config/cancel as
output, or leaking retention/config decisions into the terminal. The Base-private
repository, Gearbox, finite progression, meta features, Cocos runtime,
solver/legal replay and player-visible QC remain unopened. No worker commit or
Gate 1 approval is claimed.
