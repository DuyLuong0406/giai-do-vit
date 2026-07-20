# Giai Do Vit - Base Layer data

## Ownership and authority

Base owns one run's authoritative puzzle data from successful input validation
through settled pass/fail, cancellation or error cleanup. It consumes the
canonical neutral types from
[`assets/app/contracts/base-run.ts`](../../assets/app/contracts/base-run.ts)
and does not define alternate cross-layer state.

Every item below is memory-local to one run unless explicitly identified as
read-only configuration. No Base state is persisted. Level progression,
first-clear, command idempotency, save data and platform handoff belong to other
owners and must never be stored here.

## Run-local authoritative state

| State group | Authoritative contents | Ownership rule |
| --- | --- | --- |
| Frozen request | Canonical `levelIndex` and `randomSeed`. | Never mutated or enriched after validation. |
| Derived identity | Display level, authored layout array index and `resolvedLayoutId`. | Derived once from `levelIndex`; never accepted from callers. |
| Random stream | `mulberry32-v1` state, initial seed and draw count. | The only gameplay random source; no clock or `Math.random()`. |
| Layout/plates | Instantiated authored layout, ordered plates, layer indices, rigid-body/collider mode and removal state. | Base only; scene nodes project this state and do not replace it. |
| Holes/screws | Stable hole order, screw color, present/removed state, coverage counts keyed by higher plate layer and interaction eligibility. | Each screw can leave its authored hole at most once. |
| Color inventory | Total screw count and remaining count for each of the five canonical colors. | Initialized in triples; decremented by three only when a target group completes. |
| Target queue | Ordered future color groups plus three serialized active target boxes. | Queue order and active-box scan order are deterministic. |
| Target slots | Per-slot empty, reserved or committed state and target color. | A reservation is exclusive until commit or explicit rollback. |
| Temporary tray | Five ordered slots with empty, reserved or committed state and committed screw color. | The first eligible slot is selected; committed count drives failure only after settlement. |
| Transfers | Source identity, destination identity, route phase and commit/rollback status for each active movement. | Source removal and destination reservation are one accepted action; terminal output waits for zero active transfers. |
| Progress | Completed target-box count, remaining total, normalized bar value and displayed percentage projection. | Domain facts derive from color inventory; display does not become authority. |
| Lifecycle | Current semantic phase, listener/input state, cancellation request and at-most-one terminal snapshot. | Only one terminal path may win; cleanup is idempotent. |

Semantic phase names in this document describe required behavior; they are not a
second exported TypeScript contract.

## Read-only configuration and derivation

Base configuration is project-owned data copied from approved authored assets or
promoted from reference evidence during Stage 2. `DATA.md` does not duplicate
the value source.

| Configuration | Current evidence source | Required use |
| --- | --- | --- |
| Authored layout order and repeat formula | [`REF-MEC-001`](../reference/base-layer/MECHANICS.md#ref-mec-001--authored-layout-mapping) | Derive layout from `levelIndex`. |
| Five color identities and triple generation | [`REF-MEC-002`](../reference/base-layer/MECHANICS.md#ref-mec-002--triple-balanced-random-screw-colors) | Build a triple-balanced inventory from the seeded stream. |
| Plate/hole counts and level 2 overlap map | [reference balancing](../reference/base-layer/BALANCING.md) | Validate authored data and deterministic fixtures. |
| Three target boxes, three slots each, five tray slots | `REF-BAL-004` and `REF-BAL-005` in [reference balancing](../reference/base-layer/BALANCING.md) | Capacity and scan-order configuration. |
| Transfer, box, plate and progress behavior | [`REF-MEC-003` through `REF-MEC-010`](../reference/base-layer/MECHANICS.md) | Stage 2 domain transitions and presentation adapters. |

The neutral `AUTHORED_LAYOUT_IDS`, `SCREW_COLORS` and
`RUN_RANDOM_ALGORITHM` constants are cross-layer identities. Base-owned
mechanics/balance records will remain the source for Cocos timing, geometry and
presentation values after Stage 2 verification.

## Core invariants

### Initialization

1. Input validation succeeds before any authoritative or scene mutation.
2. Derived layout and display identity depend only on `levelIndex`.
3. Random choices depend only on `randomSeed`, approved authored data and the
   fixed draw/traversal order.
4. Authored total screw count is positive and divisible by three.
5. Initial per-color inventory is non-negative and divisible by three, and its
   sum equals total screw count.

### Interaction and reservation

1. A covered screw rejection changes no authoritative puzzle data.
2. A valid action reserves exactly one destination before the source can be
   removed.
3. No two active transfers own the same destination slot.
4. A destination is chosen by serialized target-box order, then by first
   available target slot; only when no matching target is available may the
   first available temporary slot be used.
5. If neither destination exists, the source remains present and unmodified.
6. Commit changes one reserved destination to committed exactly once. Aborted
   transfer rolls back both the reservation and any uncommitted source change.
7. Automatic tray drain uses active target-box order and never duplicates or
   loses a committed screw.

### Counts and progress

1. `removedScrewCount` is monotonic and never exceeds `totalScrewCount`.
2. Completing a target box decrements that color by exactly three and increments
   completed-box count once.
3. Completed-box count equals `(total - sum of remaining colors) / 3`.
4. At terminal settlement, `removedScrewCount` is at least
   `completedTargetBoxCount * 3 + temporaryTrayCommittedCount`. Completed groups
   and committed tray slots are disjoint removed screws; partially filled target
   boxes may make the factual count greater than this lower bound.
5. Normalized progress and displayed percent are projections of remaining
   color counts; UI values cannot mutate the counts.

### Terminal settlement

1. A terminal snapshot is emitted at most once and only with zero outstanding
   reservations and active transfers.
2. Pass requires every remaining color count zero, all screws removed and the
   temporary tray empty.
3. Failure requires exactly five committed temporary screws and at least one
   remaining screw.
4. Every output is canonicalized by `validateScrewPuzzleRunOutput()` before it
   crosses the Base boundary.
5. Input listeners are detached and terminal mutation is disabled before the
   output is returned.
6. Dismissing exit confirmation returns to the same authoritative state and
   creates no output.
7. Confirmed exit, invalid input and unexpected failure create a typed
   `BaseRunError`, never a factual output.
8. Elapsed time alone cannot enter a terminal state; no normal timeout exists.

## Lifecycle and cleanup

| Semantic phase | Allowed transition | Cleanup/result rule |
| --- | --- | --- |
| Uninitialized | Validate input, derive identity and construct run state. | Invalid input exits before mutation. |
| Running | Accept/reject actions, update transfers, boxes, tray, plates and progress; request exit confirmation. | No terminal value while actions or reservations remain unsettled. |
| Exit confirmation | Dismiss to the same running state, or confirm cancellation. | Dismiss preserves domain state; confirm performs owned cleanup and returns `cancelled`. |
| Terminal settling | Disable new input, finish/rollback reservations and establish one pass/fail snapshot. | Output waits for zero reservations/transfers. |
| Completed | Return one validated pass/fail output. | Listeners detached; later callbacks cannot mutate the snapshot. |
| Cancelled | Return one typed cancelled error. | No output or completed-run envelope. |
| Errored | Return one typed invalid/runtime error after applicable cleanup. | No false pass/fail and no Post. |

Cleanup is idempotent and covers Base-owned listeners, schedules, tweens,
transient sprites, physics bodies/colliders and instantiated layout nodes. A
late callback checks lifecycle state before touching authoritative data.

## Persistence and communication exclusions

Base has no save slot, migration, feature state, capability lookup or event-bus
dependency. Per-frame and reservation communication remains inside the Base
module. Base must not import or call Gearbox, `LEVEL_PROGRESSION`,
`SaveCoordinator`, `FIRST_CLEAR_HANDOFF`, storage, portal or wallet code. The
only cross-layer value leaving a normal run is the validated factual output.
