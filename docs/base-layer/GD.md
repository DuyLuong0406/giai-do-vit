# Giải Đố Vít — Base Layer game design

## Current decision status

The source-aligned design baseline is **corrected Gate 0 approved** at commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`, and Stage 1 is active only for
the ordered contract refreeze. The machine catalog deliberately retains its
factual `candidate-awaiting-gate0-approval` status and
`runtimeApproved=false`; Gate 1, Stage 2, runtime gameplay and player-visible
production remain closed.

The approved design baseline keeps the immutable compiled build as its mechanic
and content anchor while applying only two project normalizations:

- every playable entry is an explicit, validated catalog object; and
- random color generation receives an injected seed so tests and replays are
  deterministic. Production may generate a fresh random seed before forming
  `RunInput`.

Screenshots, OCR, captured scene state and earlier run output are comparison
evidence only. They cannot construct, repair or select a level.

## Player promise

The player studies one complete portrait board of layered plates, taps only
uncovered screws, and routes each accepted screw toward one of three active
three-slot color boxes. A screw with no matching active box waits in the
five-slot temporary tray. Completing a box advances progress, replaces that
box with the next required color, and drains compatible waiting screws. The
player clears the board before the temporary tray reaches its settled failure
state.

The source-aligned target player is a casual mobile puzzle player comfortable
with reading visual overlap and matching colors. Skill expression comes from
identifying uncovered screws, planning removal order, anticipating queued box
colors and protecting the five temporary slots; it does not depend on reflex
speed. Intended stress is low to moderate: coverage and finite tray capacity
create deliberate puzzle tension, while the absence of a gameplay timer avoids
urgency pressure. This audience/skill/stress statement is a Gate 0 design intent
and remains unmeasured until later playtests.

Each catalog entry is exactly one full source layout. There is no staged board
subdivision and no mechanic added from a still image.

## Core run loop

1. Validate immutable `{ levelIndex, randomSeed }` and reject extra or malformed
   fields.
2. Resolve the exact catalog entry for `levelIndex`; missing or invalid data
   fails before interaction.
3. Verify the catalog digest, source-layout hash, counts, full-geometry
   reference, profile references and media references.
4. Copy and freeze the complete source board with its serialized layer order,
   sibling order and transforms.
5. Build complete color triples for the whole board from the five source
   colors, shuffle them with seeded Fisher–Yates, and assign them through the
   reverse runtime hole traversal. During that same traversal, emit a target
   color on each color's 1st, 4th, 7th and later every-third occurrence; shift
   the first three queued colors into the active boxes in serialized box order
   and retain the rest as the replacement queue.
6. Accept tap input. Reject a covered screw without puzzle mutation; reserve a
   destination before moving an uncovered screw.
7. Commit the screw to the first matching active box or the first free
   temporary slot. Resolve box completion, the next queued replacement in
   serialized box order, compatible drain, plate lifecycle and progress in
   deterministic order.
8. Return one factual pass or failure after all transfers and reservations
   settle, or a typed cancellation/error with no normal output.

## Start and terminal boundaries

### Valid start

A run becomes interactive only when the exact entry exists, all schema and
semantic checks pass, its source geometry matches the recorded SHA-256 and
counts, every profile/media reference resolves, and a detached immutable board
snapshot has been created. Invalid input or configuration never produces a
partial board or a substitute layout.

### Pass

All remaining per-color counts are nonpositive and all box, tray, transfer,
reservation and plate transactions are settled. Base returns factual board and
destination accounting only.

### Failure

All five temporary slots are committed, there is no outstanding reservation or
compatible drain that can settle, and screws remain. Base records the factual
failure; it does not choose retry or navigation.

### Cancel and error

Dismissed exit confirmation resumes the same immutable run. Confirmed exit is a
typed cancellation with no normal output. Invalid input, missing entry,
integrity failure, invalid configuration and runtime failure are typed and
fail closed.

## Explicit ten-entry content curve

The catalog contains ten complete boards: Levels 1–8 map directly to
`Customs1..8`; Level 9 explicitly repeats `Customs3`; Level 10 explicitly
repeats `Customs4`. The configured totals are 132 plates, 498 holes and 166
triples. The immutable source census remains eight unique layouts, 104 plates,
393 holes and 131 triples.

See [LEVEL-CATALOG.md](LEVEL-CATALOG.md) for the exact entry table and hashes.

## Duration hypothesis

The first-clear values `75, 105, 200, 175, 150, 175, 235, 310, 200, 175`
seconds total 1,800 seconds. They are provisional tuning hypotheses only. They
do not create an in-game clock or a terminal rule. Acceptance of the 27–33
minute product target requires later measured evidence from at least five
qualified players, each using all three declared seeds, with failures, retries
and cancellations retained.

## Presentation and ownership

Base uses the source portrait 720×1280 design space, Vietnamese gameplay copy,
source plate/screw/UI families and the five Base gameplay cues: background,
accepted-screw opening, screw transfer, covered rejection and completed target
box. Responsive behavior, font identity, asset imports, audio mix and Cocos
3.8.8 feel remain later QC work.

First-clear `X2`, victory/failure panels, confetti, reward interpretation,
progression, persistence and navigation belong to Gearbox Post or retention.
They are not Base configuration, state or output decisions.

## Future player-visible slices

| Slice | Entry → action → observable Base result | Acceptance IDs |
| --- | --- | --- |
| Exact load | immutable request → exact lookup and integrity checks → frozen full board or typed pre-interaction error | `BL-CONFIG-001`, `BL-CONFIG-002`, `BL-CON-001`, `BL-CON-002` |
| Covered tap | interactive board → tap covered screw → source rejection feedback with unchanged puzzle facts | `BL-GD-001`, `BL-CON-006` |
| Accepted transfer | tap exposed screw → exclusive reservation and motion → box or tray commit | `BL-CON-003`, `BL-CON-006` |
| Box lifecycle | third box screw → full-box feedback, progress, replacement and compatible drain | `BL-ELEMENT-001`, `BL-CON-006` |
| Terminal | full clear, settled tray failure or confirmed exit → factual output or typed cancellation | `BL-CON-004`, `BL-CON-005`, `BL-CON-007`, `BL-CON-008` |

These slices are design oracles only. Each future visible implementation needs
its own resource preflight and current Cocos Browser Preview evidence captured
in Google Chrome.
