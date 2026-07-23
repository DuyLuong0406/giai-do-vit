# Base Layer mechanic evidence

All records use provenance `inferred (compiled-build static)` because the declared artifact is a playable build, not source-code. Confidence and matching runtime observation do not change that label. The final reconciliation table distinguishes observed representative behavior from remaining static-only obligations.

## `REF-MEC-001` — Authored layout mapping

- Purpose: select one of eight plate/hole layouts for any displayed level.
- Trigger/input: zero-based `levelIndex` at run start; invalid negative indices are not guarded in the build.
- Transition: indices 0…7 map to `Customs1`…`Customs8`; index >7 maps with `levelIndex % 7 + 1`, cycling prefab indices 1…7 and excluding `Customs1`.
- State: reads eight prefabs, writes instantiated layout only.
- Feedback/result: level title remains `levelIndex + 1`, even when layout repeats.
- Anchor: `index.5c69d.js@3b90957c… -> C_GameScrew.initCustoms`; pack `02784ae2… -> Customs1…Customs8`.
- Confidence/unknowns: high static; runtime captures only levels 1/2, so zero-based repeated indices 8…10 (`Customs3..5`) remain unsampled.

## `REF-MEC-002` — Triple-balanced random screw colors

- Purpose: ensure every run can group all screws into three-slot color boxes.
- Trigger: layout initialization.
- Preconditions: total authored holes is divisible by 3; editor check logs malformed totals/types but runtime does not reject.
- Enum normalization: the TypeScript-style numeric enum initially has forward and reverse properties. During Cocos 2 module initialization, the `C_Screw.color` decorator calls `cc.Enum(C_ScrewColorEnum)`; Cocos makes the reverse numeric keys non-enumerable. Consequently the later `Object.values(C_ScrewColorEnum)` call yields exactly the five numeric colors `0..4`, not ten mixed strings/numbers.
- Transition: for each `ceil(holeCount/3)`, choose uniformly from those five normalized numeric color values, append that color three times, Fisher–Yates shuffle the complete list, then assign one value per hole in reverse hole traversal.
- Randomness: two uses of `Math.random`; no seed; duplicate triples of one color are allowed.
- State: writes each hole color and per-color remaining counts.
- Anchor: `C_Screw -> cc.Enum(C_ScrewColorEnum)`; `C_Customs.initCustoms -> Object.values(C_ScrewColorEnum)`; `C_Customs.shuffle`; `C_RandomUtils.randomArray`. Reproduction command: [product/EXTRACTION-NOTES.md](../product/EXTRACTION-NOTES.md#compiled-behavior-anchors).
- Confidence/unknowns: high static; one captured assignment is not a distribution estimate, so traversal/distribution still need repeated tests.
- Scenario: `REF-RT-003` plus at least 30 fresh runs per layout for distribution evidence.

## `REF-MEC-003` — Covered screw rejection

- Purpose: prevent removing a screw covered by a higher plate.
- Trigger: touch-end on a live screw.
- Preconditions: screw is present; its collision map contains no positive count from a higher `curIndex` plate.
- Invalid path: any positive higher-layer count rejects the action, plays `ban`, and shakes the screw frame horizontally through −3, 0, +3, 0 in 0.05-second segments, repeated three times.
- Collision: overlap callbacks maintain counts keyed by plate layer; only higher layers block.
- Anchor: `C_Hole.onCollisionEnter`, `onCollisionExit`, `onTouchOpen`, `banOpen`.
- Confidence/unknowns: high static plus visible rejection in `REF-RT-005`; collision ordering, exact shake tolerance, input lock and audio remain unmeasured.

## `REF-MEC-004` — Destination choice and reservation

- Purpose: route a valid screw without allowing two in-flight screws to claim one slot.
- Trigger: accepted `OPEN_SCREW` event.
- Transition: scan the three boxes in serialized order; choose the first active box whose target color matches and that has an uncommitted/unreserved slot. If none exists, choose the first temporary slot. Reserve the slot before motion. If neither exists, leave the screw on the board.
- State: source screw becomes absent; destination `_occupy[slot]=1`; commit changes it to `pos[slot]=1`.
- Anchor: `C_GameScrew.onOpenScrew`, `C_Box.getEmptyPos`, `occupyPos`, `removeOccupy`.
- Confidence/unknowns: high static plus representative destinations; simultaneous tap ordering/input throttling remains uninstrumented.

## `REF-MEC-005` — Screw transfer motion

- Purpose: visibly move the selected screw to its destination.
- Coordinate path: source screw world position -> gameplay-node local; destination hole local -> world -> gameplay-node local.
- Motion: initialize angle 0; tween 0.4 s to scale 1.5 and angle 360; play fly cue; translate linearly for `distance / 2400` seconds; tween 0.2 s to scale 1 and angle 0; commit and recycle transient sprite.
- State: the board screw is removed before transfer; the destination is reserved until commit.
- Anchor: `C_GameScrew.moveToTarget`.
- Confidence/unknowns: high static plus sampled `REF-RT-004` motion windows; exact easing, normalized positions, dropped frames and sound alignment remain unmeasured.

## `REF-MEC-006` — Target-box completion and replacement

- Purpose: clear one group of three screws and expose the next target color.
- Trigger: third committed screw fills a colored box with no reserved slot.
- Feedback: box shakes x by +4 (0.05 s), −8 (0.1 s), +4 (0.05 s), repeated three times; plays success-screw cue; moves to y=500 over 0.3 s; waits 0.1 s; becomes inactive and dispatches `FULL_BOX`.
- Transition: decrement remaining count for that target color by 3; fill inactive boxes from the queued colors; a replacement enters from y=500 to 0 over 0.1 s, waits 0.1 s, then accepts input.
- Anchor: `C_Box.addScrew`, `C_GameScrew.onFullBox`, `initBox`.
- Confidence/unknowns: high static plus observed departure/replacement in `REF-RT-007`; causal plate response and exact overlap timing were not isolated.

## `REF-MEC-007` — Temporary tray and automatic drain

- Purpose: buffer a screw whose target color is not currently active.
- Trigger: `REF-MEC-004` has no matching target box.
- Transition: commit to one of five universal slots. After each tray commit and after target-box replacement, repeatedly scan active target boxes in box order and move the first tray screw of that target color into each available slot until no more move is possible.
- State: tray slot remains occupied/reserved during transfer; target slot is reserved.
- Anchor: `C_SpBox.checkColor`, `getHoleByColor`, `C_GameScrew.updateTempBox`.
- Confidence/unknowns: high static plus before/after drain in `REF-RT-006`; exact nested scan/order/timing was not event-instrumented.

## `REF-MEC-008` — Failure

- Purpose: terminate an unsolved run when the universal tray is full.
- Trigger: `C_SpBox.addScrew` first converts the destination reservation into a committed screw, then calls `checkIsFull(true)`. Fullness is true only when all five slots are committed and every `_occupy` reservation is clear; any in-flight reservation makes `checkIsFull(true)` return false. The resulting `FULL_BOX` notification reaches `C_GameScrew.onFullBox`, which then evaluates `checkFailed()`.
- Transition: remove input listeners, disable all boxes/tray, invoke failure result UI.
- Anchor: `C_SpBox.addScrew`, `C_GameScrew.checkFailed`, `onFullBox`, `C_Game.onFailedCustoms`.
- Confidence/unknowns: high static for post-commit/reservation semantics; `REF-RT-010` confirms sequential failure but the true sub-frame fifth-commit/drain/listener race remains constrained-unobservable.

## `REF-MEC-009` — Plate activation, gravity and removal

- Purpose: reveal deeper plates as upper plates lose screws and fall.
- Trigger: one-second update poll and physics simulation.
- Transition: find maximum remaining plate layer. Plates with layer >= `top - 3` are visible. Plates with layer >= `top - 1` use dynamic rigid bodies/colliders; lower visible plates are static. A plate below local y = −900 is destroyed. Re-evaluate top after removal.
- Collision groups: layer parity alternates `default` and `group4`; hole/box collision nodes remain `default`.
- Anchor: `C_Customs.checkPlate`, `update`; `C_Plate.plateActive`, `autoGroup`, `checkPos`; build collision matrix.
- Confidence/unknowns: medium-high; runtime level 2 supports overlap ordering, but gravity, damping, collider geometry and frame-to-frame plate route remain engine-dependent and unisolated.

## `REF-MEC-010` — Progress and pass

- Purpose: show completion and terminate only when all screws are cleared in groups.
- Trigger: every `FULL_BOX` notification.
- Formula: `remaining = sum(remainingByColor)`; UI progress = `1 - remaining/total`; displayed percentage = `100 - ceil(remaining/total * 100)`.
- Pass: every remaining color count <= 0; detach gameplay listeners and invoke pass flow.
- Factual result: pass level index; reward/progression decisions occur later.
- Anchor: `C_GameScrew.onFullBox`, `checkPass`, `C_Game.onPassCustoms`.
- Confidence/unknowns: high static plus `REF-RT-008` progress/pass screens; exact update/departure/result order and audio remain uninstrumented.

## Runtime reconciliation

| Mechanic | Runtime disposition | Remaining constraint |
| --- | --- | --- |
| `REF-MEC-001` layout mapping | levels 1 and 2 clean boards observed in `REF-RT-003` | first repeated layouts at zero-based indices 8…10 (`Customs3..5`) not sampled |
| `REF-MEC-002` color generation | five rendered color families and one assignment per captured run observed | distribution/traversal requires repeated seeded/statistical tests; one sample is not an estimate |
| `REF-MEC-003` covered rejection | shake and screw remaining in place observed in `REF-RT-005` | exact displacement/cycle timing, input lock and ban audio unmeasured |
| `REF-MEC-004` destination/reservation | matching target and nonmatching first-tray destinations observed | simultaneous tap ordering/reservations not instrumented |
| `REF-MEC-005` screw transfer | lift/scale, travel, insertion and settle windows observed in `REF-RT-004` | exact easing/rotation/lock/audio and formal tolerance unavailable |
| `REF-MEC-006` box completion | full, shake, upward departure, replacement and later progress observed in `REF-RT-007` | exact tween/audio and plate response not isolated |
| `REF-MEC-007` tray/drain | nonmatch insertion and compatible before/after drain observed in `REF-RT-006` | nested drain order/timing not event-instrumented; some samples are byte-identical |
| `REF-MEC-008` failure | sequential fifth-screw failure observed in `REF-RT-010` | true sub-frame reservation/drain race constrained-unobservable |
| `REF-MEC-009` plate activation | level 2 overlap ordering is visually consistent with serialized layout | gravity/collision/fall route and thresholds remain static/engine-dependent |
| `REF-MEC-010` progress/pass | 40/60/80/100% and first-clear terminal presentation observed in `REF-RT-008` | exact departure/result timing and audio unavailable |

No single-run relative sample is promoted to a formal balance/timing tolerance. See [runtime evidence](../product/RUNTIME-EVIDENCE.md).

## Corrected porting rule — 2026-07-20

`REF-MEC-001` describes the supplied build only. Direct intent is approximately ten explicitly config-loaded levels; it does not approve an exact catalog or the original modulo-repeat rule as a project fallback. Preparation resolves an approved stable identity; the catalog validates and snapshots it under the [config-only invariants](LEVEL-EVIDENCE.md#config-only-loading-invariants); Base executes that immutable input; `RunOutput` reports facts only. Screenshots, previous output, scene captures, browser crops, and generated geometry are forbidden level-data sources.
