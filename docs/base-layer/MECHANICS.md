# Giải Đố Vít — Base Layer mechanics

## Status and provenance rule

This is the replacement Gate 0 mechanic proposal. It is configuration-complete
but not yet approved or implemented. Each rule below is labelled as either
source-compatible or `deliberate-project-proposed`; the latter is required to
reconcile the new target images and must not be reported as behavior recovered
from the compiled build.

The authoritative values live in
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json). The
screenshots provide QC checkpoint IDs only. A screenshot, OCR result, scene
capture or prior `RunOutput` can never execute one of these mechanics.

## Mechanic catalog

| ID | Player-visible rule | Authoritative config | Provenance / note |
| --- | --- | --- | --- |
| `MEC-001` | Resolve exactly one level before interaction. | `authorityPolicy`, `levels[levelIndex]` | Project-owned architecture. Missing, duplicate, out-of-range or invalid data is a typed start failure; there is no modulo fallback. |
| `MEC-002` | Build ordered phases from content-addressed geometry, layers, plates and hole anchors. | `levels[].phases`, `registries.sourceLayouts`, `registries.plateArchetypes` | Geometry and transforms come from decoded compiled-build evidence; target-first selections/splits are project proposals. |
| `MEC-003` | In configured phase order, create a separate triple-complete inventory, shuffle only inside that phase, assign through that phase's reverse hole order, then continue the same deterministic stream. | `levels[].screws.assignmentScope/assignmentPolicy/streamOrder` | Source-compatible for one-phase layouts; `per-phase` scoping is a corrective project rule required by proposed multi-phase Levels 3–5. |
| `MEC-004` | Reject a screw covered by a higher configured layer; keep all puzzle facts unchanged and show shake/ban feedback. | phase layer order; `registries.colliderProfiles`; `registries.physicsProfiles[].settings.coveredRejection` | Source-compatible semantic rule; Cocos 3 contacts need Stage 2 verification. |
| `MEC-005` | An accepted screw reserves the first playable empty rack slot before leaving its hole. A second transfer cannot claim that slot. | `levels[].destinations.rack` | Unified seven-position rack with five playable and two locked positions is `deliberate-project-proposed`; source used three target boxes plus a five-slot tray. |
| `MEC-006` | When three committed rack screws have the same color, remove the first left-to-right triple, compact remaining screws left, release reservations, then re-evaluate terminal state. | `matchingModel`, `matchSize`, `rack.matchRemoval` | Target-first project proposal derived from “Match 3 Colors”; it is not a source mechanic claim. |
| `MEC-007` | Where enabled, horizontal drag rotates the board around Z within configured bounds; coverage is recomputed after the transform settles. | `levels[].rotation` | Enabled explicitly for Levels 2, 5 and 9. Axis, range and sensitivity are proposed values, not facts visible in a still image. |
| `MEC-008` | A numeric lock decrements only after a committed screw in its configured phase; reaching zero applies its typed unlock effect exactly once. | `levels[].numericLocks[]` | Target-only project proposal. Level 4 starts at 4; Level 5’s zero-state enables rotation immediately. |
| `MEC-009` | Clearing every selected screw in one phase advances to the next configured phase. Clearing the final phase settles a factual pass. | `levels[].phases[].completion`, `terminals.pass` | Multi-phase behavior is target-first. Phase selections are explicit and triple-divisible. |
| `MEC-010` | A settled full playable rack with no pending match fails. Exit confirmation cancels without output. The optional display countdown never creates a terminal result. | `destinations.rack.failure`, `terminals`, `timer` | Rack failure is project-proposed; cancellation remains contract-compatible. The 300-second display on Levels 2–5 clamps at zero and play continues. |

## Per-phase color assignment transaction

Base creates one `mulberry32-v1` stream from `RunInput.randomSeed` and never
resets it during the run snapshot build. For each phase by ascending `order`:

1. compute `tripleCount = phaseHoleCount / matchSize`;
2. draw one palette choice per triple and append `matchSize` equal values;
3. Fisher–Yates shuffle only that phase's inventory with the continuing stream;
4. assign the shuffled values to the selected phase holes in reverse traversal;
5. continue the same stream state when constructing the next phase.

A whole-level shuffle followed by phase slicing is forbidden. It can split
otherwise valid global triples across a phase boundary: Level 3 seed 0
reproduces phase-1 counts `yellow=2, green=4, pink=6, orange=5, brown=4` under
the superseded global scope. Per-phase divisibility is a necessary inventory
invariant, not proof that every action order clears the five-slot rack.

## Deterministic action order

For an exposed screw, Base performs one atomic semantic transaction:

1. verify lifecycle, phase, screw presence and coverage;
2. find and reserve the first playable empty rack slot;
3. remove the screw from its configured hole;
4. run the configured source-compatible transfer profile;
5. commit the rack slot, then decrement an applicable lock;
6. repeatedly remove/compact deterministic left-to-right triples;
7. settle coverage/plate state, then evaluate phase, pass or failure;
8. publish only trace/presentation changes inside Base until a terminal factual
   result is committed.

A failed transfer rolls back the reservation and restores the source screw
before another action is accepted. Terminal settlement waits for zero active
transfers and reservations.

## Rotation and collision contract

Rotation is an input adapter into an authoritative board-angle value; scene
nodes are projections. The proposed profile uses Z rotation, `-180..180`
degrees, `0.35` degrees per horizontal pixel, no inertia, and blocks screw taps
while a drag sample is being committed. Disabling rotation fixes angle at zero.
Coverage is recalculated through configured layer/collider identities, never by
screen-space pixel overlap.

The source-compatible physics window keeps plates within top-layer offset 3
visible, makes those within offset 1 dynamic, polls at one second and removes a
plate below local Y `-900`. These are semantic porting targets, not permission
to copy Cocos 2 component behavior blindly.

## Movement profile

The retained source-compatible transfer profile is: 0.4 seconds lift/rotate to
scale 1.5 and 360 degrees, linear translation at 2400 design units/second, then
0.2 seconds settle to scale 1 and angle zero. Coordinate conversion is source
hole world position → Base board local → rack slot destination. Stage 2 must
record intermediate Chrome checkpoints; start/end positions alone are
insufficient movement evidence.

## Ownership exclusions

Base does not show or configure the `Epic!` result overlay, grant `+50`, mutate
a coin balance, unlock a map node, consume energy, open the shop, label a map
node `HARD`, save progression or choose the next level. Those are Gearbox,
retention or platform decisions. Their screenshot IDs may remain QC metadata on
a level so reviewers can correlate the end-to-end target, but they never enter
the Base mechanic state machine.
