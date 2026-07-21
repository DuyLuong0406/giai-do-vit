# Level progression - session fixtures and traces

## Independent composition

The Stage 1 executable is a feature-private contract trace. It imports the
accepted Neutral catalog/progression contracts, injects a canonical catalog and
one explicit session fixture, then exposes only the two-method progression
capability. It has no concrete Base, Gearbox, storage, Cocos, reward, event,
navigation or platform service.

## Valid fixture matrix

| Fixture | Private meaning | Key query facts |
| --- | --- | --- |
| `active-0` | in progress, current `0` | `0` playable; `1..9` locked |
| `active-5` | in progress, current `5` | `0` completed; `5` playable; `6` locked |
| `active-9` | in progress, current `9` | `0..8` completed; `9` playable |
| `catalog-completed` | finite campaign complete | every configured `0..9` completed/replayable |

`active-5` is the semantic selector evidence fixture: displayed Level 1
(index `0`) is completed, displayed Level 6 (index `5`) is playable and
displayed Level 7 (index `6`) is locked.

No fixture is named production, fresh-player, loaded or migrated. These are
explicit test inputs only.

## Invalid fixture matrix

| Candidate | Result |
| --- | --- |
| missing/`undefined` | `invalid-session-progression-fixture` |
| empty object | invalid exact shape |
| in-progress without current index | invalid exact shape |
| in-progress current `10` | unconfigured fixture rejection |
| catalog-completed with an extra field | invalid exact shape |

Fixture input is copied and frozen. Mutating the caller's object after
construction cannot change feature state.

## Query traces

- Every exact configured index `0..9` returns one of
  `locked | playable | completed`.
- Query outputs contain exactly `kind` and `levelIndex` and are frozen.
- Invalid primitives and scalar-valid absent indices `10` and `51` return typed
  errors without state effects.
- A catalog-completed session remains replayable; it is not a Preparation stop.

## Command traces

| Scenario | Initial fixture | Command | Expected receipt/state |
| --- | --- | --- | --- |
| non-final current pass | active `0`, `4`, `8` | matching configured index | `advanced`; cleared index completed, next exact index playable |
| final current pass | active `9` | index `9` | `catalog-completed`; all `0..9` completed |
| completed replay | any completed index | configured completed index | `replay`; state unchanged |
| locked attempt | active `5` | index `6` | `level-locked`; state unchanged |
| invalid command | any | blank run ID or negative index | typed invalid command; state unchanged |
| unconfigured command | any | index `10` or `51` | `level-not-configured`; state unchanged |

Receipts have only `effect`, correlation `runId`, and configured `levelIndex`.
No receipt names the newly playable index; the trace re-queries the capability.

## Overlap fixture

Two promises submit distinct run IDs for current playable index `5` before
either resolves. The serialized result must be:

```text
first  -> advanced at 5
second -> replay at 5
state  -> 5 completed, 6 playable, 7 locked
```

Calling again with the first run ID still returns `replay`. That assertion
proves `runId` is correlation-only and no hidden ledger exists.

## Later-stage fixtures explicitly unopened

No Stage 1 fixture represents local storage, save success/failure, schema
version, migration, legacy `C_Screw`, reload, durable retry, Lab profile,
reward, `X2`, UI or Base completion. Those fixtures require later approved
owner tasks.
