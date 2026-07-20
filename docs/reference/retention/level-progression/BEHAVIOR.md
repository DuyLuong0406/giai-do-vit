# Level progression behavior

Classification: simple retention feature. Provenance: `inferred (compiled-build static)`.

## Owned state

The feature owns one persistent scalar: highest unlocked zero-based level index under local-storage key `C_Screw`. First clear calls `localStorage.setItem("C_Screw", number)`, which stores the number as a decimal string. Startup reads `parseInt(value) || 0` with no radix or validation:

- `null`, empty/nonnumeric text, NaN and parsed numeric 0 resolve to 0;
- a negative integer remains negative because it is truthy;
- a numeric prefix such as `"12abc"` becomes 12;
- no object/envelope is involved.

Arrow handlers browse indices 0…50, but selector initialization and stored progression are not clamped. Clearing index 50 writes `"51"`; `initView(51)` statically enables start for display level 52.

## Queries

- highest unlocked index;
- whether a selected index is unlocked;
- whether a passed selected index is a first clear.

## Commands

- record a first clear idempotently;
- reset/import only in development tooling, not player UI.

Recording a replay clear is a no-op. State is committed before a post-commit progression notification is emitted. External reward notification is not progression state and must not be required for a successful save.

## Observed milestones

`C_CustomsReward` contains thresholds 5, 10, 20, 30, 40 and 60, each with value 2. Static evidence does not establish a reachable claim UI or persistent claim state, so these values are catalogued but are not an approved feature contract.

## Acceptance evidence status

| Case | Status |
| --- | --- |
| fresh captured session opens display level 1 | observed in `REF-RT-001/002` without direct storage inspection |
| first clear unlocks exactly the next index | observed in-session in `REF-RT-008` |
| first-clear unlock survives reload | constrained-unobservable; no storage inspection/mutation/reload probe |
| replay earlier level does not show first-clear reward/advance visible selector | observed in `REF-RT-009`; event/storage mutation not instrumented |
| failure/cancel do not advance visible selector | observed routes in `REF-RT-010/011`; storage not instrumented |
| parser cases for absent/nonnumeric/zero/negative/numeric-prefix | static-only exact compatibility tests |
| clear index 50 writes 51 and initialized index 51 shows/starts level 52 | static-only; no runtime injection |
| event/storage failures cannot duplicate progression | implementation contract/test; reference did not exercise failures |

`USER-PORTRAIT-001`, `006`, and `010` visibly label selectors 3–5, while `005`, `009`, and `011` show first-clear `X2` panels. They are not storage/event traces and do not establish that those labels are unlocked, that progression advanced, that `X2` was granted, or that a future project catalog contains those exact entries.
