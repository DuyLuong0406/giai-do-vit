# Level progression - Stage 1 session acceptance

## Status and boundary

`RET-SESSION-001..008` own this independent headless session contract. The
evidence is a contract model and focused tests, not a production retention
runtime, persistence adapter, Cocos UI, Gearbox integration or Base execution.

## Acceptance matrix

| ID | Requirement | Focused oracle |
| --- | --- | --- |
| `RET-SESSION-001` | Construction requires one explicit exact valid fixture and keeps the copied state private; there is no production default. | Missing, malformed, extra-field and unconfigured fixtures fail; explicit in-progress and completed fixtures succeed. |
| `RET-SESSION-002` | Query projection is exactly `locked | playable | completed` for configured indices. | Active `5` gives index `0 = completed`, `5 = playable`, `6 = locked`; completed fixture returns completed for all `0..9`; outputs are exact/frozen. |
| `RET-SESSION-003` | Passing current playable `0..8` advances exactly one configured catalog entry. | Cases `0`, `4`, `8` return `advanced`; cleared becomes completed, exact next becomes playable, and receipt exposes no next index. |
| `RET-SESSION-004` | Passing current playable `9` completes the catalog; completed levels replay without advance. | Final receipt is `catalog-completed`; all `0..9` query completed; index `10` is absent; later pass returns `replay`. |
| `RET-SESSION-005` | Locked, invalid and unconfigured commands fail with zero state mutation. | Blank run ID, negative index, locked `6`, and unconfigured `10/51` preserve the complete ten-level state vector. |
| `RET-SESSION-006` | Overlapping same-level commands are linearized and cannot double advance. | Concurrent passes at current `5` return one `advanced` then one `replay`; state stops at current `6`; reused run ID has no ledger semantics. |
| `RET-SESSION-007` | Public capability and owner scope leak no deferred systems. | Surface is exactly `getLevelState` and `recordPassedLevel`; no cursor/view/default/save/slot/schema/migration/ledger/reward/UI/Base/Gearbox/event member exists. |
| `RET-SESSION-008` | The contract model and mocks run independently with private, isolated state. | Two models built from one mutable fixture remain detached; advancing one does not change the other and requires no concrete Base. |

## Detailed invariants

### Session state

- Private state is exactly in-progress with one configured current index, or
  catalog-completed.
- No caller mutation changes an accepted fixture.
- No default or persistence-derived state exists in this scope.

### Query and transitions

- At current `n`, lower indices are completed, `n` is playable and higher
  indices are locked.
- Current playable `0..8` advances exactly one catalog entry.
- Current playable `9` completes the catalog without index `10`.
- Completed pass is replay; locked/invalid/unconfigured paths do not mutate.
- All public state/receipt objects use the accepted Neutral exact shapes.
- `runId` is correlation-only and every transition result is observed directly
  through `Result`, never through an awaited event.

### Explicit deferrals

No acceptance ID proves a production initial state, durability, slot/schema,
save order, reload/recovery, migration, `C_Screw`, durable ledger,
deduplication, reward/`X2`, selector UI, Base, Gearbox, Cocos runtime, Lab or
player-visible QC.

## Verification

Run from the independent game Git root:

```powershell
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\session-progression-contract.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'; node tools\run-typescript.mjs --test test\retention\level-progression\stage1\session-progression-contract.test.ts
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
git -c core.safecrlf=false diff --check -- docs/retention/level-progression test/retention/level-progression/stage1/session-progression-contract.test.ts .agent-work/layers/retention-level-progression
```

Expected focused result under each TypeScript path: exactly 8 tests, 8 passed,
0 failed, 0 skipped. Layered docs and scoped diff checks must pass.

## Review guide

Objective: verify the smallest independently executable private session model
that supplies the accepted three selector states and pass transitions without
silently selecting persistence, rewards or runtime behavior. Expected end
state: all eight acceptance IDs pass, the model uses the canonical Neutral
capability, and only a later Gearbox owner may consume it.

Review in this order:

1. This file and the Project request
   `.agent-work/requests/stage1-session-level-progression-contract-20260721.json`
   - confirm the eight-ID scope and explicit deferrals.
2. [DATA.md](DATA.md) - confirm the exact private session union, explicit
   fixture boundary and serialized atomic transition.
3. [CONTRACT.md](CONTRACT.md) - confirm the accepted Neutral two-method surface,
   effect matrix, correlation-only `runId` and error behavior.
4. [GD.md](GD.md), [UI-UX.md](UI-UX.md) and
   [ELEMENTS.md](ELEMENTS.md) - confirm retention owns semantic state only and
   Gearbox owns selector presentation.
5. `test/retention/level-progression/stage1/session-progression-contract.test.ts`
   - run both commands and confirm 8/8 under each runtime.
6. The owner receipt - confirm output hashes, checks, limitations and
   `FIX_READY` handoff.

Critical risks are adding an implicit level-1 default, exposing a cursor/view,
returning a next index, treating completed as launch-terminal, advancing twice
under overlap, treating `runId` as a durable ledger, manufacturing level `10`,
or reviving save/migration/reward behavior from superseded docs.

Known limitations are deliberate: there is no production implementation,
`FeatureState`, persistence, Gearbox correction, Base runtime, Cocos scene,
Lab, resource preflight or Chrome QC. Generated/vendor/cache files do not need
deep review. The stage commit is orchestrator-pending. Gate 1 remains the next
unopened gate; Stage 2 remains closed.
