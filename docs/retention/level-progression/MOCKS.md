# Level progression - mocks and fixtures

## Independent test composition

The feature must run with no concrete Base Layer, Gearbox, Cocos scene or platform SDK. Its minimal composition uses:

- the real neutral progression types and the real feature domain under test;
- `FeatureState` and the real `SaveCoordinator` with a fake `StorageService`;
- a recording diagnostic issue sink;
- fixed `RunId` and `LevelIndex` factories from the neutral contract;
- no clock, random source, navigation, handoff, wallet or event dependency.

The feature Lab uses profile namespace `giai-do-vit.lab.level-progression`. Lab writes are isolated from the Production Profile and may seed state only before initialization. After initialization, scenarios use the same public queries, command and save binding as production.

## Versioned state fixtures

All state fixtures are copied before each test and validated through the production persistence boundary.

| Fixture | Envelope/state | Purpose |
| --- | --- | --- |
| `v1-empty` | version 1, frontier `0`, empty ledger | Fresh/default profile. |
| `v1-normal` | version 1, frontier `2`, one valid advanced receipt | Normal persisted first clear. |
| `v1-rich` | version 1, frontier `51`, one advanced and one replay receipt with unique run IDs | Index 51, replay and durable duplicate behavior. |
| `v1-boundary-zero` | version 1, frontier `0`, empty ledger | Lowest valid index. |
| `v1-invalid-negative-frontier` | version 1, frontier `-1` | Owner validation rejection. |
| `v1-invalid-unsafe-frontier` | version 1, frontier greater than `Number.MAX_SAFE_INTEGER` | Neutral-domain rejection, never clamping. |
| `v1-invalid-duplicate-run-id` | two ledger receipts with one run ID | Ledger uniqueness rejection. |
| `v1-invalid-advanced-receipt` | advanced receipt whose current frontier is not level plus one | Receipt invariant rejection. |
| `v1-invalid-replay-receipt` | replay receipt whose previous/current values differ | Receipt invariant rejection. |
| `wrong-envelope-version` | non-v1 envelope with no declared envelope migration | Forces invalid-versioned-state/bootstrap path. |
| `malformed-envelope-json` | invalid JSON | Forces invalid-versioned-state/bootstrap path. |

The rich fixture's stored receipts are returned byte-for-byte in domain meaning on duplicate retry after reload; the wrapper changes only from original `execution: committed` to retry `execution: duplicate`.

## Legacy raw-value fixtures

The fake storage records each read of literal key `C_Screw`.

| Raw value | `parseInt(value) || 0` result | Imported frontier | Expected issue |
| --- | ---: | ---: | --- |
| missing / `null` | `0` | `0` | none |
| `""` | `0` | `0` | none |
| `"not-a-number"` | `0` | `0` | none |
| `"0"` | `0` | `0` | none |
| `"-0"` | `0` | `0` | none |
| `"12abc"` | `12` | `12` | none |
| `"  +7tail"` | `7` | `7` | none |
| `"0x10"` | `16` | `16` | none; no radix argument is supplied |
| `"51"` | `51` | `51` | none; no product clamp |
| `"-1"` | `-1` | `0` | `invalid-legacy-state`; proposed Gate 1 policy |
| unsafe/non-finite parsed number | outside `LevelIndex` | `0` | `invalid-legacy-state` |

These fixtures test compatibility semantics, not permission to expose a debug import command to players.

## Fake storage modes

`FakeStorageService` supports deterministic modes and records ordered calls:

1. valid v1 slot present;
2. versioned slot missing and legacy present;
3. versioned slot malformed and legacy present;
4. both versioned and legacy values missing;
5. read failure for the versioned slot;
6. read failure for `C_Screw`;
7. first v1 write fails, retry succeeds;
8. all writes fail;
9. valid v1 slot plus conflicting legacy value, proving zero legacy reads;
10. namespaced physical-key recorder, proving the logical slot ID is not rewritten by the feature.

Tests use the real SaveCoordinator report shape. A successful fake write must list `giai-do-vit.level-progression` in `succeeded` and have no matching save issue. Failure must produce a matching `save` issue and never mark migration or Post success.

## Command scenarios

| Scenario | Initial frontier | Call | Expected domain result |
| --- | ---: | --- | --- |
| first clear | `0` | run A, level `0` | committed advanced, current `1`, ledger append, save required |
| replay | `3` | run B, level `1` | committed replay, frontier `3`, ledger append, save required |
| duplicate advanced | persisted run A/level `0` | run A, level `0` | duplicate original advanced receipt, no mutation, save required |
| duplicate replay | persisted run B/level `1` | run B, level `1` | duplicate original replay receipt, no mutation, save required |
| conflicting reuse | persisted run A/level `0` | run A, level `1` | `idempotency-conflict`, no mutation |
| locked future | `2` | run C, level `3` | `invalid-command` for level, no mutation |
| invalid run ID | any | blank run ID | `invalid-command`, no mutation |
| overflow advance | maximum valid frontier | pass current frontier | typed failure before mutation, never clamp |

Each scenario snapshots state before and after every query/command, captures storage calls, and asserts that no Base, Gearbox or platform callback occurred.

## Lab panels for Stage 4

The feature-owned dockable Lab panel will expose only production-boundary controls:

- choose a versioned/legacy fixture before initialization;
- initialize/reload and inspect migration issues/read counts;
- query the readonly view and unlocked/first-clear hints;
- submit a validated run ID and level to the real command;
- run required save and inspect `SaveReport`;
- inspect detached frontier/ledger snapshots and ordered trace.

There is no player-state editor after initialization. Resetting a Lab scenario recreates the isolated Lab Profile; it never clears or edits the Production Profile.
