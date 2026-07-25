# Feedback 1.7 - stale target-box screw flash during replacement

Date: 2026-07-25

Owner layer: `base-layer`

Status: investigation evidence only

## Control boundary

This report records a source-confirmed presentation race for a future linked
corrective task. It does not edit producer code/tests, invalidate or reopen a
historical task, create/activate a task, change QC state, or claim a visual
PASS.

## `F17-STALE-SCREW-001`

### Expected

After a full target box finishes its departure, its three consumed screw
visuals stay hidden. The queued replacement box must enter empty. A later
maintenance, coverage, tap, drain or sibling-replacement synchronization must
not restore any departed occupant, even for one frame.

Only new transfers or compatible tray drains committed after replacement may
populate the replacement box. If replacement animation fails and the domain
rolls the old box back, the old occupant destinations may be restored exactly
once with the old box; successful replacement must retire them permanently.

### Actual

`ScenePresentationPort.animateReplacementTransition()` captures the departing
box occupants from `#screwDestinations`, waits for the box departure, then sets
each occupant node to `active=false`.

The same method intentionally retains every old destination mapping until
after the replacement delay, entry tween and activation delay:

- `CocosBaseScenePorts.ts:1025-1034` captures `oldOccupants`;
- `CocosBaseScenePorts.ts:1045-1048` hides them after departure;
- `CocosBaseScenePorts.ts:1071` deletes their destinations only at the end.

During that interval, generic `synchronize()` processes holes before target
boxes. For any removed hole that still has a destination, it calls
`#placeAtDestination()` and unconditionally sets the screw active:

- `CocosBaseScenePorts.ts:872-920`;
- specifically `else if (destination)` at line 914 and `node.active=true` at
  line 918.

The existing `shouldSynchronizeTargetBoxVisual(box)` guard protects the
replacement box's frame, active state and transform, but it does not protect
the box's occupant screw nodes. The new box can therefore show its completed
predecessor's screws until the replacement branch finishes and its own
`replacement-settled` synchronization hides them again.

### Confirmed race

This is a presentation-ownership race, not a domain queue, palette, capacity or
solver defect:

1. The departure branch hides old occupants.
2. Their `#screwDestinations` entries remain authoritative to generic
   presentation synchronization.
3. Any interleaved sync sees `destination` and reactivates/reparents them.
4. Successful transition finally deletes the destinations.
5. `CocosBaseRunDriver.#settleLifecycleAction()` then emits
   `replacement-settled`, whose next generic sync hides them because the
   destination is now absent.

The flash window is real because distinct lifecycle animations run
concurrently through `Promise.all` at
`CocosBaseRunDriver.ts:608-613`. Maintenance, live physics/coverage and player
input can also request synchronization while a replacement branch is waiting
through its authored delay/tweens.

## Deterministic reproduction

1. Prepare a box with three committed target-box destinations and trigger its
   replacement.
2. Gate the transition immediately after departure has hidden the three
   occupant nodes but before the replacement activation delay completes.
3. Keep the domain box lifecycle as `replacing` and confirm the old destination
   mappings still exist.
4. Invoke `synchronize()` with `maintenance`, `coverage-contact` or a sibling
   `replacement-settled` snapshot.
5. Observe all three removed-hole nodes return to the target box with
   `active=true`.
6. Release the gate and allow the branch to settle; the later sync hides them,
   reproducing the brief old-screw flash.

Control cases:

- no interleaved synchronization: occupants remain hidden;
- failed transition/rollback: old occupants and their exact destinations
  restore once with the old box;
- successful replacement plus a later legal drain: only the newly drained
  screw appears.

## Existing test gap

- The F15 adapter regressions model target-box half frames, box active state and
  transform, but `FakePresentationPort` has no concrete occupant-node or
  `#screwDestinations` model.
- `cocos-components.test.ts` source-checks that departed occupants are hidden,
  but does not assert that a concurrent generic sync cannot reactivate them.
- Current exact-once replacement/concurrency tests therefore pass while this
  player-visible node race remains uncovered.

## Proposed corrective acceptance

1. Successful departure atomically retires all old occupant visuals from
   generic synchronization before any replacement wait/entry frame.
2. While a box replacement owns those occupants, maintenance, coverage, tap,
   drain and sibling-settlement syncs keep them inactive.
3. Successful replacement removes the old destination ownership permanently;
   the replacement box enters with zero stale occupants.
4. Failed replacement restores the old occupant nodes and exact destinations
   once, without duplicating screws or consuming queue/domain state.
5. Three distinct replacements remain concurrent and single-flight per box;
   exact-once settlement, F15 frame continuity and authored timing remain
   unchanged.
6. Compatible tray drains and later new transfers remain foreground and occupy
   only their newly committed target slots.
7. A deterministic regression gates the post-departure/pre-activation window,
   forces at least maintenance and sibling-settlement syncs, and asserts the
   old occupants remain inactive throughout.
8. Production diagnostics/runtime smoke expose occupant `holeId`, lifecycle,
   destination owner, parent and active state for the held window without
   default logging.
9. Logic-only QC may verify logic/runtime/build facts only; final visual
   confirmation remains the developer's separate decision.

## Proposed producer paths for a future corrective task

- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts`
- `assets/app/gameplay/presentation/CocosBaseRunDriver.ts` only if a pure
  presentation policy or immutable diagnostic contract is required
- `test/base-layer/stage2/cocos-adapters.test.ts`
- `test/base-layer/stage2/cocos-components.test.ts`
- `docs/base-layer/FEEDBACK-1.7-CORRECTIVE.md`
- `docs/base-layer/ACCEPTANCE.md`
- `docs/base-layer/REVIEW-GUIDE.md`

Optional production-Lab diagnostics may stay within the existing
`assets/app/gameplay` / `extensions/base-layer-lab` ownership. No catalog,
source-layout, domain mechanic, serialized `.scene`, Gearbox, retention,
integration or QC-owned path is required by the identified cause.
