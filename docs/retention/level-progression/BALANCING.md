# Level progression - balancing

## Balance-surface decision

This feature has no tunable balance surface. It has no curve, cost, reward amount, difficulty modifier, expiry, energy gate or designer-adjustable progression table. The values below are evidenced compatibility constants or technical domains and must not be exposed as live tuning.

## Fixed values

| Item | Fixed value | Owner / provenance | Rule |
| --- | ---: | --- | --- |
| Initial highest-unlocked index | `0` | Reference compiled build | Fresh/default state starts at display level 1. |
| Frontier advance | `+1` index | Reference compiled build | A first clear of the current frontier advances exactly once. |
| Selector arrow browse minimum | `0` | Gearbox/reference | Presentation bound only; not private-state validation. |
| Selector arrow browse maximum | `50` | Gearbox/reference | Presentation bound only; not a persistence clamp. |
| General progression clamp | none | Reference compiled build | Preserve every valid non-negative `LevelIndex`, including `51`. |
| Public slot version | `1` | Gate 1 neutral contract | Persistence schema identity, not balance. |

`LevelIndex` is the neutral non-negative safe-integer domain. This technical validation prevents imprecise or overflowing JavaScript numbers; it is not a product balance clamp. An advance that cannot produce another valid `LevelIndex` is rejected before state mutation rather than clamped.

## Explicit non-values

- The opaque first-clear handoff value `2` belongs to Post/platform integration. It is not owned balance, currency or a grant amount in this feature.
- Catalogued milestone thresholds `5, 10, 20, 30, 40, 60` and their values are evidence only. There is no approved milestone feature.
- The eight authored puzzle layouts repeat independently of this feature; layout mapping is Base-owned.

Any change to index `0`, the `+1` rule, no-clamp behavior or the technical numeric domain changes the approved contract and requires a new owner request plus developer approval.

Reference: [reference balancing](../../reference/retention/level-progression/BALANCING.md) and [neutral progression contract](../../contracts/STAGE-1-CONTRACTS.md#level-progression-contract).
