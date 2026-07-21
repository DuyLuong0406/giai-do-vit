# Level progression - session constants

## No tunable balance surface

The session progression feature owns no difficulty, duration, timer, reward,
energy, price, expiry or content table. The provisional thirty-minute content
curve is Base/project balancing and cannot alter access-state semantics.

## Fixed Stage 1 invariants

| Item | Fixed value | Meaning |
| --- | --- | --- |
| Configured domain | indices `0..9` | Comes only from the canonical catalog. |
| In-progress fixture | one configured current index | Lower is completed, equal is playable, higher is locked. |
| Non-final pass | one catalog step | Current playable `0..8` advances exactly once to the next configured entry. |
| Final pass | `catalog-completed` | Current playable `9` makes all configured levels completed/replayable. |
| Replay | zero advance | Passing any completed configured level preserves state. |
| Locked/unconfigured/invalid | zero mutation | A typed error is returned. |

Catalog order is authoritative. There is no modulo, clamp, projection,
source-layout repeat formula or generated fallback. No public result or private
state represents index `10` as a configured level.

## Explicit non-values

- No initial index is selected for production. Tests inject `0`, `5`, `9` or a
  catalog-completed fixture explicitly.
- `runId` is correlation only; it is not a balance value or ledger key.
- `X2`, the historical opaque value `2`, wallet amounts and rewards are not
  progression constants.
- Save slot/version, raw legacy cursor values and migration mappings are not
  part of this contract.
- Catalog duration, geometry, colors and screw counts remain Base-owned.

Changing the catalog domain or the one-step/final/replay semantics changes the
Stage 1 contract and requires owner-routed review. Selecting production
initialization or persistence requires a separate Project decision and task.
