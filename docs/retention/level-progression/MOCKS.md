# Level progression - finite mocks and fixtures

## Independent Stage 1 trace composition

The focused Stage 1 test is a feature-private contract trace, not production
runtime. It uses the canonical ten-entry catalog and neutral scalar factories,
then models only private v1 cursor/ledger transitions. It has no concrete Base,
Gearbox, Cocos scene, storage SDK, navigation, handoff, reward or event service.

After Neutral delivery, the trace must import the canonical progression types
instead of its local requested projection. Stage 4 later uses real
`FeatureState`, `SaveCoordinator` and a fake `StorageService`.

## Versioned state fixtures

| Fixture | Private state | Expected public projection |
| --- | --- | --- |
| `v1-empty` | cursor `0`, empty ledger | playable `0`, in progress |
| `v1-mid` | cursor `4`, valid ordered records | playable `4`, in progress |
| `v1-final-open` | cursor `9` | playable `9`, current first clear |
| `v1-completed` | cursor `10`, final receipt | playable `9`, completed |
| `v1-high-12` | cursor `12`, empty/bootstrap ledger | playable `9`, completed; raw preserved |
| `v1-high-16` | cursor `16`, empty/bootstrap ledger | playable `9`, completed; raw preserved |
| `v1-high-51` | cursor `51`, replay record | playable `9`, completed; raw preserved |
| `v1-invalid-negative-cursor` | cursor `-1` | owner validation rejection |
| `v1-invalid-unsafe-cursor` | cursor above `MAX_SAFE_INTEGER` | owner validation rejection |
| `v1-invalid-duplicate-run-id` | two records share run ID | ledger rejection |
| `v1-invalid-advanced` | advance outside `0..8` or next outside `1..9` | receipt rejection |
| `v1-invalid-final` | completed receipt not level `9` or cursor not `9 -> 10` | receipt rejection |
| `wrong-envelope-version` | non-v1 envelope | no fictional migration; raw bootstrap boundary |

All fixtures are detached before use. Durable duplicate tests reload from the
serialized ledger and compare exact receipt values.

## Query fixtures

At cursor `4`, expected states are level `3 = cleared-replayable`,
`4 = current-first-clear`, `5 = locked`. At cursors `10/12/16/51`, every exact
index `0..9` is `cleared-replayable`. Scalar `10` and `51` return
`level-not-configured`; no fixture adds a catalog entry.

## Command scenarios

| Scenario | Private cursor | Call | Expected result |
| --- | ---: | --- | --- |
| non-final first clear | `0`, `4` or `8` | new run, same level | committed `advanced`, next only `1..9`, append, save |
| final first clear | `9` | new run, level `9` | committed `catalog-completed`, cursor `10`, no next field, save |
| completed replay | `10/12/16/51` | new run, configured level | committed `replay`, raw cursor unchanged, save |
| exact retry | stored same run/level | same pair | exact stored receipt, duplicate, no append, save |
| persisted retry | reload stored same run/level | same pair | same receipt values, duplicate, save |
| conflicting reuse | stored run/level `9` | same run, attempted `10/51` | conflict before availability, no mutation/save |
| invalid primitive | any | blank run or `-1` index | invalid command before ledger lookup |
| new unconfigured | any | new run, `10/51` | `level-not-configured`, no mutation/save |
| locked future | cursor `2` | new run, level `3` | `level-locked`, no mutation/save |

Every trace records the state before/after and asserts no handoff, reward, map,
navigation or result callback exists.

## Legacy raw-value fixtures

The compatibility parser intentionally supplies no radix.

| Raw value | Compatibility result | Bootstrap outcome |
| --- | ---: | --- |
| missing, `""`, nonnumeric, `"0"`, `"-0"` | `0` | safe cursor `0` |
| `"12abc"` | `12` | preserve private `12` |
| `"  +7tail"` | `7` | preserve private `7` |
| `"0x10"` | `16` | preserve private `16` |
| `"51"` | `51` | preserve private `51` |
| `"-1"` | `-1` | `legacy-policy-deferred`, zero mutation |
| unsafe integer string | unsafe | `legacy-policy-deferred`, zero mutation |
| digit string parsing to infinity | non-finite | `legacy-policy-deferred`, zero mutation |

The deferred fake records exactly zero state installs, versioned writes, raw
writes and raw deletes. A safe-import fake may install and request a v1 save but
never rewrites/deletes `C_Screw`.

## Stage 4 storage/Lab fixtures (unopened)

Future fake storage covers valid v1 bypassing legacy, missing/malformed v1,
legacy read failure, v1 write fail/retry, matching `SaveReport` identity and
physical namespace ownership. The feature Lab namespace will be
`giai-do-vit.lab.level-progression`; it may seed only before initialization and
must use production queries/commands afterward. No Production Profile editor or
player-facing migration control is authorized.
