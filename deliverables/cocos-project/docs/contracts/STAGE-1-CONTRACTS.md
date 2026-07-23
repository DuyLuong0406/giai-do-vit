# Stage 1 neutral catalog, Base-run and player-level access contracts

## Authority and task boundary

This is the current Neutral-owner contract refreeze for corrective task
`stage1-refreeze-player-level-access-contract`. It preserves the completed
run/catalog freeze from `stage1-refreeze-neutral-run-after-reference-rebase`
and follows accepted Project request
`stage1-player-selector-progression-neutral-contract-20260721`. The superseded
catalog-only resolver and rejected cursor/save request remain historical drift
evidence only; neither is a current launch or progression authority.

The catalog artifact itself deliberately remains
`candidate-awaiting-gate0-approval` with `runtimeApproved: false`; workflow
approval does not rewrite those source facts or grant runtime approval.

This task is headless contract work only. It does not implement gameplay,
Gearbox, a concrete progression feature, persistence, compatibility bootstrap,
Cocos scenes or any player-visible output. Gate 1, Stage 2, runtime gameplay
and player-visible production remain closed.

## Ownership boundary

| Surface | Neutral contract owns | Neutral contract does not own |
| --- | --- | --- |
| Catalog | Scalar level identity, immutable output-relevant catalog summary, exact availability and typed query token | Repository, loading, definitions, geometry payloads, runtime paths, asset import or approval |
| Base run | Exact input, deterministic seed primitive, separate validation proof, direct Result success/error boundary, factual output and metadata-only completed envelope | Simulation, trace, rewards, progression, save, result UI or routing |
| Player-level access | Exact configured-index validation, typed per-level state query, passed-level command signature, exact transition receipts, typed failures and one capability token | Private state or transition implementation, canonical-pass validation, selector UI, persistence, migration, reward or Base implementation |

No runtime path reads `docs`, `inputs`, screenshots, OCR, captured scenes,
previous output or an external framework checkout.

## Neutral catalog surface

### `NC-CATALOG-001` — exact v2 identity and availability

`LevelIndex` is a branded non-negative safe integer. Scalar validity is
separate from availability: `10` and `51` are valid scalar values, but the
catalog has no entries at those indices.

The canonical summary freezes these exact facts:

- schema version `2`, catalog ID `giai-do-vit.base-levels`;
- config version `2.0.0-gate0-candidate-source-aligned`;
- status `candidate-awaiting-gate0-approval`, `runtimeApproved: false`;
- revision `3` and dense IDs `level-01..level-10`;
- source layouts `Customs1..Customs8, Customs3, Customs4`;
- levels 9 and 10 are explicit repeats of `level-03` and `level-04`;
- source totals: 8 layouts, 104 plates, 393 holes, 131 triples;
- configured totals: 10 boards, 132 plates, 498 holes, 166 triples;
- provisional first-clear seconds
  `[75,105,200,175,150,175,235,310,200,175]`, total 1,800;
- no runtime time limit.

Each entry exposes only identity, provenance, source content identity, expected
counts and provisional duration. It does not expose a definition, geometry,
registry, media payload or runtime path. `LevelCatalogCapability` exposes only
`getSummary()` and exact `getAvailability(levelIndex)` through token
`giai-do-vit.level-catalog`. There is no modulo lookup, generated default or
fallback entry.

Only the object returned by `createLevelCatalogSummary()` is canonical
process-local evidence. A structural clone or type assertion cannot authorize
an output-validation context.

### `NC-CATALOG-002` — full-catalog canonical integrity

The approved digest algorithm is
`sha256-canonical-json-without-catalogDigest-v1`, with value:

```text
757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52
```

The digest binds the full Base catalog, not the reduced Neutral summary:

```text
full candidate catalog
  -> remove only root catalogDigest
  -> recursively sort object keys
  -> preserve array order
  -> canonical JSON UTF-8
  -> SHA-256
```

Formatting and object-key order do not change the digest. Semantic changes and
array-order changes do. Hidden/symbol properties, non-JSON values, sparse
arrays, extra root fields, an invalid provider result or any digest mismatch
fail closed. The summary merely projects verified output-relevant identity; it
does not claim that hashing the projection proves full-catalog integrity.

## Base run boundary

### `NC-RUN-001` — exact immutable input

`ScrewPuzzleRunInput` contains exactly:

| Field | Domain | Meaning |
| --- | --- | --- |
| `levelIndex` | non-negative safe integer | Exact catalog lookup key |
| `randomSeed` | uint32 `0..4294967295` | Initial deterministic Base stream state |

The factory rejects missing, extra, hidden and symbol fields, then returns a
detached frozen value. Config, geometry, display, reward, progression and route
facts are forbidden input fields.

### `NC-RUN-002` — direct Result and stable errors

`ScrewPuzzleBaseLayer.run(input)` returns the direct type:

```text
Promise<Result<Readonly<ScrewPuzzleRunOutput>, BaseRunError>>
```

A success is the six-group factual output itself. The invalidated two-key
`{ output, outputValidationContext }` wrapper does not exist. The exact error
alternatives are:

| Code | Required facts |
| --- | --- |
| `invalid-input` | `invariant`, `message`, optional `path` |
| `level-not-found` | `levelIndex`, `message` |
| `invalid-level-config` | `invariant`, `message`, optional `path` |
| `level-config-integrity` | `reference`, `message`, optional expected/actual digest |
| `cancelled` | confirmed exit, level identity, settled-idempotent cleanup, message |
| `runtime-error` | `invariant`, `message`, optional `path` |

Cancellation and errors are Result alternatives and never carry normal output
or a completed envelope.

### `NC-RUN-003` — deterministic random primitive

The only exposed algorithm ID is
`mulberry32-v1-project-normalization`. Equal seeds produce equal streams;
production adapters inject seeds through `giai-do-vit.run-seed-source`. Base
does not read the clock or `Math.random()`.

### `NC-RUN-004` — separate frozen-start proof

Output validation takes a separate canonical context created from one canonical
catalog summary, one verified input and the exact frozen-start five-color
inventory. The context derives the resolved identity from exact catalog lookup
and binds totals to the entry's hole/triple counts. A cloned summary, cloned
unverified input, unavailable index, invented color, reordered inventory or
non-triple count fails closed.

The context is validator/envelope proof only. It is not part of Base success.

### `NC-RUN-005` — exact six-group factual output

`ScrewPuzzleRunOutput` contains exactly:

1. `outcome`
2. `resolvedLevel`
3. `board`
4. `byColor`
5. `destination`
6. `settlement`

Outcomes are only `passed / board-cleared` and
`failed / temporary-tray-settled-full`.

`resolvedLevel` carries exact v2/revision-3 catalog identity plus level/source
identity, counts and duration facts. It carries no definition, geometry or
runtime path.

`board` contains exactly total plates, total screws, removed, matched,
temporary-tray and remaining screw counts. `byColor` has exactly five rows in
this order: `yellow`, `green`, `pink`, `orange`, `brown`. Each row contains
total, matched, temporary-tray and remaining counts.

`destination` contains exactly completed target boxes, target-box committed
screws, temporary-tray committed screws and remaining target-color queue count.
`settlement` contains exactly five zero counters: outstanding reservations,
active transfers, active replacements, active drains and pending terminal
transactions.

### `NC-RUN-006` — metadata-only completed envelope

After a successful Base result, Preparation may build a frozen `CompletedRun`
with exactly `runId`, `input`, `output`, `startedAtMs`, `endedAtMs`. Timestamps
are metadata and cannot affect gameplay facts. The envelope must match the
validation context on both `levelIndex` and `randomSeed`; same level with a
different seed fails.

### `NC-RUN-007` — factual failure

Failure exists only when exactly five temporary screws are settled and board
screws remain. Four temporary screws, an empty remaining board, an unsettled
transfer or a synthetic timeout is not the configured failure.

### `NC-RUN-008` — terminal settlement

Every reservation, transfer, target-box replacement, tray drain and terminal
transaction must be zero before either pass or failure is returned.

### `NC-RUN-009` — conservation and destination invariants

The validator enforces:

```text
removed = matched + temporaryTray
total = removed + remaining

for each color:
  startTotal = matched + temporaryTray + remaining

sum(color columns) = matching board columns
targetBoxCommitted = matched
temporaryTrayCommitted = temporaryTray
completedTargetBoxes = sum(floor(colorMatched / 3))

activeTargetColors = expectedTriples - completedBoxes - remainingQueue
remainingQueue > 0 => activeTargetColors = 3
partialColorGroups <= activeTargetColors
```

The three destination regressions have distinct stable invariants:

- `destination-completed-box-accounting`;
- `destination-queue-replacement-accounting`;
- `destination-active-color-capacity`.

A pass requires all screws matched, empty tray/queue and every target box
completed. A failure requires the exact five-slot temporary-tray condition.

### `NC-RUN-010` — isolation

The public contract has no phase/rack vocabulary or APIs, no
`all-phases-cleared`/`rack-full`, no per-definition digest surface, no revision
2 or `1.0.1` compatibility alias, no timeout terminal, and no reward,
progression, save, route, UI or diagnostic trace in output.

## Player-level access and passed-level boundary

`ConfiguredLevelIndex` is produced only after a scalar `LevelIndex` is proven
available through the injected canonical `LevelCatalogCapability`. The exact
configured domain remains `0..9`. Scalar-valid `10`, `51` and every other
absent index return `level-not-configured` with the attempted value unchanged.
There is no modulo, clamp, wrap, projection, source-layout repetition or
generated fallback.

`LevelProgressionCapability` exposes exactly these two methods through token
`giai-do-vit.level-progression`:

```ts
getLevelState(levelIndex: LevelIndex)
recordPassedLevel(runId: RunId, levelIndex: LevelIndex)
```

The query result contains exactly `kind` and `levelIndex`, is detached and
frozen, and uses exactly these kinds:

- `locked`: Challenge cannot start Base;
- `playable`: Challenge may start a first-clear run after Gearbox's final
  same-index query; and
- `completed`: the Project's `completed-replayable` meaning; Challenge may
  start a replay after the same final query.

`recordPassedLevel` is a critical command returning
`Promise<Result<Receipt, Error>>`. Gearbox Post is its only authorized caller
and invokes it only after validating a canonical factual pass for the exact
started configured index. The Neutral contract does not receive or validate a
Base envelope and does not implement feature state. `runId` is correlation
only; it establishes no command ledger, deduplication or durable idempotency.

The command receipt contains exactly `effect`, `runId` and `levelIndex`, is
detached and frozen, and uses these exact effects:

- `advanced` only for a passed playable index `0..8`;
- `catalog-completed` only for a passed playable index `9`; and
- `replay` for a passed completed index `0..9`.

No receipt contains a next index. `catalog-completed` is a command effect, not
a Preparation launch terminal, and no index `10` can be returned.

The query error union distinguishes invalid positional input,
`level-not-configured`, and `level-progression-contract-error`. The command
error union distinguishes invalid `runId`/`levelIndex`,
`level-not-configured`, `level-locked`, and contract/provider failure.

The four public runtime validators are
`validateGetLevelStateInput`, `validateRecordPassedLevelInput`,
`validateLevelProgressionLevelState`, and
`validateRecordPassedLevelReceipt`. They require a canonical summary plus an
exact matching availability fact. Provider throws, malformed availability,
summary/availability mismatch, partial entries and hidden/symbol extras fail
closed as typed results. State and receipt exactness uses `Reflect.ownKeys`.

### `NC-PROG-FIN-001` — exact query state union

Only detached frozen `{ kind, levelIndex }` values are accepted for configured
indices. `locked`, `playable` and `completed` are all exercised; `completed`
means replayable rather than launch-terminal.

### `NC-PROG-FIN-002` — exact catalog and query-error boundary

Every index `0..9` validates. Scalar-valid `10`, `51` and max-safe remain
exact unconfigured failures. Invalid primitives, provider throws, partial
availability and summary/availability mismatch return typed failures.

### `NC-PROG-FIN-003` — positional command validation and locked rejection

Command validation checks `runId`, then `levelIndex`, then exact availability.
Invalid fields are identified without throwing. A locked configured level
returns `level-locked` and no transition receipt.

### `NC-PROG-FIN-004` — exact effect matrix without level 10

`advanced` validates only at `0..8`, `catalog-completed` only at `9`, and
`replay` at `0..9`. Crossed pairs fail closed, index `10` remains
unconfigured, and no receipt has a next index.

### `NC-PROG-FIN-005` — detached frozen exact shapes

Valid states and receipts are detached and frozen. Enumerable,
non-enumerable and symbol extras fail closed for both shapes.

### `NC-PROG-FIN-006` — exact two-method isolation

The capability surface is exactly `getLevelState` and `recordPassedLevel`.
The old request/value factory and catalog-backed `resolve` implementation are
intentionally removed. Neutral exports no private state, aggregate view,
cursor/frontier, default session, save/persistence/migration, legacy
`C_Screw`, reward/economy/`X2`, UI, concrete Base, handoff or idempotency
policy.

## Acceptance and executable evidence

The active acceptance set is exactly these 18 IDs:

| ID | Focused evidence |
| --- | --- |
| `NC-CATALOG-001` | exact v2/revision-3 identity, mappings/totals, freeze and exact 0..9 versus 10/51 availability |
| `NC-CATALOG-002` | full-catalog canonical digest; formatting/key-order stability; semantic/array-order/extra/hidden/symbol rejection |
| `NC-RUN-001` | exact detached frozen input and scalar/extra/hidden/symbol rejection |
| `NC-RUN-002` | exact six-code error union and direct Result output success |
| `NC-RUN-003` | normalized PRNG ID, equal-seed trace and seed capability |
| `NC-RUN-004` | canonical catalog/input/start proof and exact identity/inventory binding |
| `NC-RUN-005` | exact six-group pass, recursive freeze and frozen-start conservation |
| `NC-RUN-006` | exact five-key metadata envelope and level/seed binding; cancellation stays outside output |
| `NC-RUN-007` | exact settled-full five-slot temporary-tray failure |
| `NC-RUN-008` | all five settlement counters zero |
| `NC-RUN-009` | conservation plus three exact destination regression invariants |
| `NC-RUN-010` | stale API/vocabulary removal without downstream leakage |
| `NC-PROG-FIN-001` | exact detached frozen `locked`, `playable`, `completed` per-level states |
| `NC-PROG-FIN-002` | exact 0..9 catalog/query boundary; invalid, unconfigured, throwing, malformed and mismatched provider failures |
| `NC-PROG-FIN-003` | positional run/index validation plus typed locked-level rejection |
| `NC-PROG-FIN-004` | exact `advanced`, `catalog-completed`, `replay` effect/index matrix with no level 10 or next index |
| `NC-PROG-FIN-005` | detached frozen state/receipt shapes and enumerable/hidden/symbol extra rejection |
| `NC-PROG-FIN-006` | exact two-method capability and removal of old resolver plus deferred-policy exports |

Run from the game Git root:

```powershell
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'; node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
node tools\agent-workspace.mjs validate --project . --json
```

Expected neutral result under both TypeScript execution paths: 18 active PASS,
0 SKIP, 0 FAIL. The unchanged Base-owner suite must remain 11/11 PASS.
Workspace validation must report zero errors.

## Review guide

Objective: confirm one config-driven Neutral boundary that preserves completed
Base v2/revision-3 parity and exposes only the minimum player-level state query
and passed-level command needed by the current Project decision. Gate 1,
runtime and downstream implementations remain closed.

Review in this order:

1. This document and accepted request
   `stage1-player-selector-progression-neutral-contract-20260721`: confirm the
   18-ID scope, exact two-method boundary, correlation-only `runId`, deferrals
   and closed gates.
2. `assets/app/contracts/level-catalog.ts`: confirm full-catalog digest semantics,
   exact mappings/totals and definition/geometry/runtime-path isolation.
3. `assets/app/contracts/base-run.ts`: confirm exact input/errors/six groups,
   separate proof, destination invariants and seed-bound envelope.
4. `assets/app/contracts/level-progression.ts`: confirm exact state/receipt
   shapes, positional validation, catalog/provider failure handling, effect
   matrix and two-method token surface with no private owner policy.
5. `test/contracts/stage1-contracts.test.ts`: run both focused commands and
   confirm exactly 18 PASS, 0 SKIP and 0 FAIL, including the three named Base
   destination failures and all six current player-level access cases.
6. Base-owner contract/test/receipt: confirm their recorded hashes remain
   unchanged and the Base suite still passes.

Critical risks are hashing the reduced projection instead of the full catalog,
confusing scalar validity with availability, trusting internally consistent but
forged totals, returning cancellation as output, reviving the success wrapper,
mapping an absent index to completion, confusing completed replay with catalog
completion, treating `runId` as durable deduplication, or reintroducing the
rejected cursor/save/reward policy. Known limitations are deliberate: there is
no concrete progression owner/state, default session, Base runtime, simulation,
Gearbox correction, persistence, Cocos preview or player-visible QC. Generated,
vendor and cache files do not need deep review. The old resolver break is
intentional and requires downstream Gearbox/retention revalidation. No worker
commit, Gate 1 approval or later-stage opening is claimed; Gate 1 remains the
next unopened gate.
