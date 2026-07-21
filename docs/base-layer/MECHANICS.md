# Giải Đố Vít — Base Layer mechanics

## Authority

These mechanics are the corrected-Gate-0-approved design baseline encoded by
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json).
The artifact remains a candidate and is not runtime approved or implemented.
Source behavior is retained; seed injection and exact config lookup are
explicit project normalizations.

## Mechanic catalog

| ID | Rule | Catalog authority |
| --- | --- | --- |
| `MEC-001` | Resolve exactly one explicit entry before interaction; missing or invalid configuration returns a typed error. | `authorityPolicy`, `levels[]` |
| `MEC-002` | Construct one complete board from every layer, plate and hole in the content-addressed source layout. | `levels[].sourceLayout`, `levels[].geometry` |
| `MEC-003` | Generate complete triples across the whole board from yellow, green, pink, orange and brown; seeded Fisher–Yates shuffles them before reverse hole assignment, which also derives the ordered target-color queue. | `colors.source-whole-board-triples-v1` |
| `MEC-004` | Accept taps only. A higher-layer contact blocks its screw; rejection changes no puzzle facts. | `input.source-tap-only-v1`, `coverage.source-higher-layer-contact-v1` |
| `MEC-005` | An exposed screw exclusively reserves its destination before source removal and commits or rolls back once. | destination profile reservation fields |
| `MEC-006` | Route to the first matching active color box with capacity; otherwise route to the first free temporary slot. | destination matching and insertion rules |
| `MEC-007` | Three committed screws complete a box. The box leaves, the next queued color enters in serialized box order, then compatible waiting screws drain in scan order. | color-queue and destination completion/replacement/drain rules |
| `MEC-008` | Progress updates only when a color box becomes full, using the source remaining/total formulas. | `progress.source-full-box-v1` |
| `MEC-009` | Keep the source plate visibility, dynamic-body window, one-second maintenance poll and removal threshold. | `plates.source-lifecycle-v1` |
| `MEC-010` | Pass after all remaining color counts are exhausted and transactions settle; fail after five committed temporary screws with no outstanding reservation or drain. | `terminal.source-base-facts-v1` |

## Whole-board color construction

The source selects one of five colors once per triple, appends three equal
values, globally applies Fisher–Yates, then assigns the shuffled list through
reverse hole traversal. Every board has a hole count divisible by three.

For an inventory of `N = holeCount` values, the compiled-source shuffle visits
indices `N - 1` through `0` inclusive. It therefore consumes exactly `N`
shuffle draws and records `N` swaps. The terminal `index=0` draw can only
select `swapIndex=0`, so it is an observable `0 <-> 0` no-op: assignments and
the derived target-color queue remain byte-for-byte unchanged, and no later
construction step consumes the random stream. Total construction draws are
therefore exactly `tripleCount + holeCount`.

The project replaces the source's unobservable `Math.random()` dependency with
`mulberry32-v1-project-normalization` seeded by `RunInput.randomSeed`. This does
not change the five-color distribution or construction order. A production
flow may generate a fresh uint32 seed outside Base and inject it. Tests and
replays use fixed seeds. Same input, catalog digest and runtime version must
produce the same draw count, color sequence, swap trace, assignment trace and
initial-state digest.

Target colors are derived from the assigned sequence in that same reverse hole
traversal. For each color, occurrences 1, 4, 7 and so on emit one queue item,
so the queue length is exactly `holeCount / 3` and each color appears
`colorCount / 3` times. Initialization shifts the first three queue values into
the three active boxes in serialized order. Each later replacement shifts the
next queue value into the first inactive box in that same order. No second
random stream or independently generated box color is allowed.

## Tap transaction

For one exposed screw, Base performs this semantic transaction:

1. verify lifecycle, screw presence and higher-layer coverage;
2. find the first matching active box with a free unreserved slot, otherwise
   the first free temporary slot;
3. reserve that slot exclusively;
4. remove the screw from its hole and begin the configured transfer;
5. commit once, or restore both screw and reservation on transfer failure;
6. if a box reaches three, settle its feedback, departure, progress update and
   replacement;
7. scan the temporary tray and move the first screw compatible with an active
   box, repeating only through the source-defined queue behavior;
8. settle coverage and plate lifecycle; then evaluate pass or failure.

A covered tap stops after the rejection feedback. A second action cannot claim
an occupied reservation. Terminal evaluation waits for active transfers and
reservations to reach zero.

## Destination lifecycle

Exactly three active boxes exist, each with three slots. Each active box owns
one target color shifted from the derived queue. Serialized box order owns both
initialization and replacement. The temporary tray has exactly five slots. It
is holding and failure pressure, not a matching row.

The source lifecycle is:

```text
accepted screw
  -> matching active box, or temporary tray
  -> three box commits
  -> full-box progress
  -> completed box departs
  -> next required-color box enters
  -> compatible temporary screw drains
  -> pass/failure re-evaluation after settlement
```

## Source motion and feedback

- Transfer: 0.4 s lift/spin to scale 1.5, 360° spin, translation at 2,400
  design units/second, then 0.2 s settle to normal scale.
- Covered rejection: x offsets `[-3, 0, 3, 0]`, 0.05 s each, repeated three
  times.
- Full box: x offsets `[4, -8, 4]` over `[0.05, 0.1, 0.05]` seconds,
  repeated three times; the completed box moves from y=0 to y=500 over 0.3 s,
  waits 0.1 s, and the replacement moves from y=500 to y=0 over 0.1 s before
  a further 0.1 s activation delay.

The exact ordered Base gameplay cue set is `audio.background` (gameplay
background), `audio.booster-collect` (`Success_Screw`, completed target box),
`audio.fly-back` (`Fly_Screw`, screw transfer), `audio.treasure-click`
(`Open_Screw`, accepted screw opening) and `audio.ban` (covered-screw
rejection). `audio.win` and `audio.lose` are Gearbox Post result cues.

These are source-compatible semantic targets. Cocos 3.8.8 motion, contacts and
audio still require measured Browser Preview QC; the static values are not a
formal tolerance by themselves.

## Plate lifecycle

Layers within offset three of the current top remain visible. Layers within
offset one become dynamic. Maintenance runs every second and removes a plate
below local Y `-900`. Scene nodes project this state but do not own it. Porting
must preserve behavior, not copy obsolete engine APIs.

## Ownership boundary

Base owns board construction, color assignment, tap/coverage rules, destination
transactions, plate state, progress facts and factual terminal settlement.
Gearbox Post owns result panels, first-clear `X2`, reward interpretation and
navigation. Retention owns unlock and persistence. No screenshot or output may
add a mechanic to the run.
