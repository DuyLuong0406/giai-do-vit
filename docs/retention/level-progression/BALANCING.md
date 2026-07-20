# Level progression - finite balancing constants

## Balance-surface decision

This feature has no tunable balance surface. It owns no difficulty, duration,
reward, energy, cost, expiry or progression table. The 30-minute ten-level curve
is Base-owned balancing and does not change unlock semantics.

## Fixed contract values

| Item | Value | Rule |
| --- | ---: | --- |
| Initial private cursor | `0` | Fresh compatible state makes configured level 1 current. |
| Configured playable indices | `0..9` | Comes from the canonical catalog; never extended arithmetically. |
| Non-final advance | `+1` | Applies only to first clears `0..8`; newly unlocked remains `1..9`. |
| Final completion transition | private `9 -> 10` | Records campaign completion; does not make index `10` playable. |
| Completed public highest | `9` | Exact last catalog entry for every raw cursor `>=10`. |
| Save slot version | `1` | Technical schema identity; no v2 is invented before a shipped v1. |
| Raw compatibility cursor | any non-negative safe integer | Preserved privately; values `10/12/16/51` project to completed campaign. |

`LevelIndex` scalar validation is not catalog availability. A non-negative safe
`10` or `51` can be preserved as private compatibility data while remaining
unconfigured and impossible to start.

## Explicit non-values

- The dormant handoff literal `2` is not currency, an unlock count or a reward.
- `+50`, wallet balance, energy, shop price, hard-level badge and map-node
  values are deferred and not progression balance.
- Reference milestone thresholds `5, 10, 20, 30, 40, 60` have no approved
  claim/reset/state contract.
- Catalog layout, duration, screw inventory and difficulty metadata are
  Base-owned and never copied into progression state.

Changing catalog bounds, initial cursor, advance/final rules or compatibility
projection changes the Stage 1 contract and requires owner/coherence review.
