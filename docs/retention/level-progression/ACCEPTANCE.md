# Level progression - acceptance

## Gate 1 acceptance owner

`RET-CON-001` is the owning acceptance group for the private v1 progression feature. Stage 1 freezes the requirements and test map below; it does not claim the Stage 4 implementation or player-visible QC already exists.

## Acceptance matrix

| Case | Requirement | Planned executable evidence |
| --- | --- | --- |
| `RET-CON-001-A` | Feature is classified `simple`, owns only private progression state, and imports no concrete Base, Gearbox or platform implementation. | Dependency/import test and minimal feature-only composition. |
| `RET-CON-001-B` | Default valid state is frontier `0` with an empty ledger; all exposed views are detached/readonly. | State validation and query immutability tests. |
| `RET-CON-001-C` | Public logical slot is exactly `giai-do-vit.level-progression`, version `1`, and its binding rejects partial/invalid candidates. | Save-slot creation, binding replacement and SaveReport identity tests. |
| `RET-CON-001-D` | A valid v1 slot loads without reading `C_Screw`, even when conflicting legacy data exists. | Fake-storage ordered-call assertion. |
| `RET-CON-001-E` | Missing, malformed, wrong-version or owner-invalid v1 data enters the one-time legacy bootstrap. | Versioned-envelope fixture matrix. |
| `RET-CON-001-F` | Legacy parsing first matches no-radix `parseInt(value) || 0`: missing/empty/nonnumeric/zero become `0`; whitespace, sign, hexadecimal and numeric-prefix cases retain their parsed value. | Raw legacy fixture table from [MOCKS.md](MOCKS.md). |
| `RET-CON-001-G` | Every parsed non-negative valid `LevelIndex`, including `51`, is preserved with no product clamp. | Boundary fixtures `0`, `50`, `51` and a larger safe integer. |
| `RET-CON-001-H` | A negative parsed legacy value reports `invalid-legacy-state` and falls back to `0`; this remains a proposed policy pending developer Gate 1 approval. | Negative legacy fixture and issue-recorder assertion. |
| `RET-CON-001-I` | Migration completes only after the v1 slot save succeeds; a failed write is retryable and a later valid v1 load never rereads or deletes `C_Screw`. | Fail-once storage, retry/reload and legacy-read-count tests. |
| `RET-CON-001-J` | `getView`, `isLevelUnlocked` and `isFirstClear` are side-effect free; the first-clear query is only a hint. | Before/after state and storage-call snapshots. |
| `RET-CON-001-K` | Passing the current frontier commits one `advanced` receipt and durable ledger entry, advances exactly one index, and requires save. | Command/owner-state/result assertion. |
| `RET-CON-001-L` | Passing an earlier unlocked level commits one `replay` receipt and durable ledger entry, does not advance, and requires save. | Replay command assertion. |
| `RET-CON-001-M` | Same run ID and level returns the original receipt as `duplicate` without mutation and still requires save, including after reload. | In-session and persisted-ledger duplicate tests. |
| `RET-CON-001-N` | Same run ID with another level returns `idempotency-conflict` and leaves state unchanged. | Conflict test with exact original/attempted indices. |
| `RET-CON-001-O` | A locked-future index, invalid run ID, invalid index or overflowing advance returns a typed error before mutation. | Invalid-command/state boundary matrix. |
| `RET-CON-001-P` | Overlapping commands are linearized so one run ID cannot create two records or advance twice. | Controlled concurrent-call test and unique-ledger assertion. |
| `RET-CON-001-Q` | Every success path (advanced, replay, duplicate) identifies the required slot; matching SaveReport failure is critical and retryable. | Neutral helper plus feature/save integration tests. |
| `RET-CON-001-R` | The feature emits no critical event and never invokes the optional first-clear handoff. | Event/handoff recorder remains empty. |
| `RET-CON-001-S` | Typed lock/unlock/advanced/replay states map to the Gearbox-owned presentation contract without feature-owned Cocos nodes. | Presenter fixture review now; Cocos Browser Preview QC in Stage 4 integration slice. |

## Test ownership and commands

Stage 4 implementation will place feature tests only under `test/retention/level-progression/` and production code only under `assets/app/retention/level-progression/`. Tests use the real neutral contract and fake external capabilities from [MOCKS.md](MOCKS.md). They must run with no concrete Base Layer.

Expected implementation verification:

```powershell
node tools/run-typescript.mjs --test test/retention/level-progression/*.test.ts
node tools/run-typescript.mjs --test test/contracts/stage1-contracts.test.ts
```

Every `RET-CON-001-*` case must map to a named test before the Stage 4 feature task can pass. Player-visible lock/unlock/replay output additionally requires a QC Target Output Pack, resource preflight and Google Chrome evidence from Cocos Browser Preview.

## Stage 1 document verification

For the current headless specification task:

```powershell
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/run-typescript.mjs --test test/contracts/stage1-contracts.test.ts
node tools/agent-workspace.mjs validate --project . --full --json
```

Expected: layered documentation passes, the completed neutral contract tests pass, and workspace validation reports zero errors/warnings. These checks prove contract alignment, not retention implementation.

## Known constraints

- Reload persistence and malformed legacy values were not runtime-instrumented in the reference; compatibility comes from compiled-build/static evidence and must be tested explicitly.
- The negative legacy fallback is a deliberate safe policy still awaiting developer Gate 1 approval.
- The v1 command ledger is intentionally durable and unpruned. A later compaction rule requires a new schema and approval.
- Selector/result rendering is Gearbox-owned; this feature supplies facts only.
