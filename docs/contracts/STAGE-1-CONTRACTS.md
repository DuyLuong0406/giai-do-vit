# Stage 1 neutral contracts

## Objective and authority

This document proposes the only cross-layer TypeScript surface for the Base run, level progression and optional first-clear platform handoff for Gate 1 review. It implements request `stage1-freeze-neutral-contracts-20260717` under the proposed Stage 1 decisions in [ARCHITECTURE.md](../project/ARCHITECTURE.md). The files make that proposal executable for review; they do not mean the developer has approved Gate 1. This task does not implement gameplay, retention state, Gearbox UI, storage adapters or a platform SDK.

The Stage 0 reference documents are evidence. Where their candidate boundaries differ, this Gate 1 proposal selects layout/display identity inside Base, confirmed exit as a typed Base error, and first-clear truth in the progression command receipt. Those Stage 0 candidates are superseded only if the developer approves Gate 1.

## Base run contract

### `NC-RUN-001` - exact immutable input

`ScrewPuzzleRunInput` has exactly two readonly fields:

| Field | Producer / consumer | Runtime rule | Gameplay meaning |
| --- | --- | --- | --- |
| `levelIndex` | Preparation / Base | non-negative safe integer | Zero-based selected level. Base derives display number and authored layout. |
| `randomSeed` | injected `RUN_SEED_SOURCE` or test fixture / Base | uint32, `0..4294967295` | Initial state of the one deterministic Base random stream. |

`createScrewPuzzleRunInput()` rejects missing, extra, symbol or non-enumerable own keys and returns a frozen canonical copy. Layout, display label, progression, first-clear, reward, route and platform context are forbidden input fields.

### `NC-RUN-002` - validation before run commit

Preparation should construct the input through `createScrewPuzzleRunInput()`. Base must validate again at its public boundary before scene mutation because TypeScript types do not validate runtime data. Rejection uses the pinned game-kit `BaseRunError` with code `invalid-input`.

### `NC-RUN-003` - deterministic random identity

`RUN_RANDOM_ALGORITHM` is the constant `mulberry32-v1`; it is not a third input field. `createMulberry32Random()` exposes `nextUint32()` and `[0,1)` `nextFloat()` plus a draw counter. Base uses this stream for the reference-compatible color assignment and Fisher-Yates shuffle and must not call clock, storage, portal state or `Math.random()`.

Production obtains a validated seed through the injected `RunSeedSource` capability token. A source failure is explicit (`unavailable` or `runtime-error`); tests and labs use fixed seeds.

### `NC-RUN-004` - factual normal output

`ScrewPuzzleRunOutput` contains only:

- normal outcome `passed/all-screws-cleared` or `failed/temporary-tray-full`;
- Base-derived authored layout identity;
- total and removed screw counters;
- completed target-box count;
- remaining counts for yellow, green, pink, orange and brown;
- committed temporary-tray, outstanding-reservation and active-transfer counters.

`validateScrewPuzzleRunOutput()` rejects extra facts, including reward, progression, save, platform or navigation decisions. Its terminal invariants are executable:

- every terminal has zero outstanding reservations and active transfers;
- total screw count is positive and divisible by three;
- every individual `remainingByColor` count is divisible by three, preserving the reference color groups;
- `completedTargetBoxCount = (totalScrewCount - sum(remainingByColor)) / 3`;
- `removedScrewCount >= completedTargetBoxCount * 3 + temporaryTrayCommittedCount`, because completed-box screws and committed tray screws are disjoint removals from authored plates;
- pass has all remaining counts zero, `removedScrewCount = totalScrewCount`, empty tray and completed triples;
- failure has exactly five committed tray screws, at least one remaining screw, and no unresolved reservation/transfer.

`remainingByColor` counts screws not yet committed into completed target-box triples; it can therefore still include screws parked in the temporary tray. `removedScrewCount` is the separate factual count removed from authored plates. Screws committed in partially filled target boxes can make it greater than the required accounting lower bound.

### `NC-RUN-005` - cancellation and failure boundary

Puzzle failure is a normal output and may enter Post. Confirmed exit is `BaseRunError { code: 'cancelled' }`, creates no `RunOutput`, skips Post and returns through Preparation/top-level routing. Dismissing the exit modal resumes the same run and produces no terminal value. Invalid input and unexpected failure are `invalid-input` and `runtime-error`. There is no normal gameplay timeout; a later host watchdog is an integration failure, never a puzzle outcome.

### `NC-RUN-006` - run identity and envelope

`RunId` is a validated non-blank string created once by Preparation. `ScrewPuzzleCompletedRun` narrows the pinned game-kit `CompletedRun` rather than replacing it. `createScrewPuzzleCompletedRun()` accepts exactly `runId`, unchanged `input`, validated `output`, `startedAtMs` and `endedAtMs`, with non-negative finite timestamps and `endedAtMs >= startedAtMs`. It rejects retention, reward, save and route additions.

Gameplay listeners and terminal mutations must be settled before this envelope is formed. Cancelled or errored Base runs never form an envelope.

## Level progression contract

### `NC-PROG-001` - typed queries

`LevelProgressionCapability` exposes a readonly highest-unlocked view plus `isLevelUnlocked()` and `isFirstClear()`. Preparation may use these queries for selection/UI/trace only. The pre-run first-clear query is not passed to Base and is not authoritative for Post; concurrency-safe truth comes from `recordPassedLevel()`.

The concrete retention feature owns all private state, validation, v1 slot data and one-time `C_Screw` migration. The neutral contract exposes no state reference.

### `NC-PROG-002` - idempotent command and receipt

The only mutation command is:

```ts
recordPassedLevel(
  runId: RunId,
  levelIndex: LevelIndex,
): Promise<Result<RecordPassedLevelResult, LevelProgressionCommandError>>
```

The stored domain receipt discriminates `advanced` (first clear) from `replay`, and carries the previous/current highest-unlocked index. A first call returns `execution: committed`; the same `runId` plus level returns the original domain receipt with `execution: duplicate` and no second mutation. Reusing a `runId` for another level returns `idempotency-conflict` and leaves state unchanged.

The retention owner must persist command-ledger entries for both first clears and replays so duplicate/conflict behavior survives reload.

### `NC-PROG-003` - save-visible success and retry

The public save-slot identity is `giai-do-vit.level-progression`, version 1; the retention layer owns its binding and data. Every successful command result carries `save.required: true` for that slot:

| Attempt | Frontier effect | Owner mutation this call | Required Post action |
| --- | --- | --- | --- |
| New first clear | `advanced` | frontier + command ledger | save, then optional handoff |
| New replay | `replay` | command ledger only | save; no handoff |
| Same run/level retry | original effect, `duplicate` | none this call | save again; caller cannot assume an earlier attempt persisted |
| Same run/different level | error | none | do not save or hand off as success |

Post calls `SaveCoordinator.saveAll()` after command success and uses `didSaveRequiredLevelProgression()` to require the slot in `SaveReport.succeeded` with no matching save issue. Command success without this report is not a completed Post. Save failure is critical and retryable; it does not authorize result success or handoff.

No event acknowledgment completes the command or save. A later event may only notify after the required domain commit and successful save.

### `NC-PROG-004` - optional first-clear handoff

`FirstClearHandoffCapability` is an optional composition dependency. `createFirstClearHandoffRequest()` produces exactly the successful first-clear `runId`, `levelIndex`, idempotency identity `first-clear:<runId>` and literal opaque value `2`.

The value is not currency, inventory, a wallet grant or retention state. Post calls this capability only after an `advanced` receipt and successful required save. `accepted` and `duplicate` are successful platform receipts. `unavailable`, `rejected` and `runtime-error` are observable but noncritical: they cannot roll back progression, block standalone play or change the first-clear result. Replay, failed, cancelled and errored runs never call it.

## Dependency and event rules

- Base imports only the neutral run contract plus pinned game-kit primitives; it never imports Gearbox or a retention implementation.
- Gearbox and retention depend on neutral interfaces/tokens, never each other's concrete modules.
- Composition resolves `RUN_SEED_SOURCE`, `LEVEL_PROGRESSION` and optional `FIRST_CLEAR_HANDOFF`, injects implementations, then seals the registry.
- There is no critical event in these contracts. Any future event is post-commit notification only and cannot substitute for command or save results.

## Acceptance and executable evidence

| ID | Executable evidence |
| --- | --- |
| `NC-RUN-001` | exact input keys, frozen canonical input, extra/missing key rejection |
| `NC-RUN-002` | level-index and uint32 boundary/rejection cases |
| `NC-RUN-003` | frozen algorithm ID, known uint32 vector, equal-seed trace, `[0,1)` range, seed-source token |
| `NC-RUN-004` | valid pass/fail plus terminal invariant and forbidden-extra-fact rejection |
| `NC-RUN-005` | cancelled error is not an output; `cancelled` output shape is rejected |
| `NC-RUN-006` | exact envelope keys, validated runId/timestamps and retention-extra rejection |
| `NC-PROG-001` | typed capability token and query surface fixture |
| `NC-PROG-002` | advanced/replay receipt and committed/duplicate/conflict shape fixtures |
| `NC-PROG-003` | every successful path requires the named slot; SaveReport success/failure helper cases |
| `NC-PROG-004` | literal value 2, deterministic idempotency identity, frozen request and typed optional token |

Run from the game Git root:

```powershell
node tools/run-typescript.mjs --test test/contracts/stage1-contracts.test.ts
```

Expected: all neutral Stage 1 contract tests pass without a concrete Base Layer, Gearbox, retention feature, storage adapter or platform SDK.

## Review guide

Objective: confirm that independent Stage 2-5 owners could implement against one unambiguous, executable neutral boundary after Gate 1 approval. Expected end state for this review: exact two-key Base input, factual settled output, cancellation outside output, idempotent/save-visible progression, and a noncritical opaque-value handoff all agree with the proposed project architecture.

Review in this order:

1. This document: confirm lifecycle, ownership and retry semantics.
2. `assets/app/contracts/base-run.ts`: confirm exact runtime keys, deterministic algorithm and terminal invariants.
3. `assets/app/contracts/level-progression.ts`: confirm receipt/duplicate/conflict distinctions and required-save helper.
4. `assets/app/contracts/first-clear-handoff.ts`: confirm literal value `2`, derived identity and no economy semantics.
5. `test/contracts/stage1-contracts.test.ts`: run the command above and confirm every `NC-*` mapping passes.

Critical risks are mistaken cancellation-as-output, allowing retention context into Base, treating a command receipt as proof of persistence, skipping save on replay/duplicate retry, or treating value `2` as currency. The concrete retention ledger/migration, Gearbox flow, Base implementation, player-visible UI and QC remain unopened owner work. There is no Stage 1 commit in this layer receipt; the orchestrator owns the gate commit and Gate 1 approval handoff. Stage 2 remains unopened.
