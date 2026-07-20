# Giải Đố Vít — Base Layer game design

## Approved Gate 0 status

This document replaces the earlier Stage 1-era Base design. The prior proposal
was based on eight compiled layouts, three color boxes and one five-slot tray.
The developer reopened Stage 0 with a ten-level, approximately thirty-minute,
configuration-only requirement and new visual targets. That replacement Gate 0
baseline is approved; Stage 1 contract work is active and runtime remains deferred.

Evidence boundaries are non-negotiable:

- eight decoded `Customs1..8` layouts, source timings and five source colors are
  compiled-build evidence;
- the landscape HUD, unified seven-position rack, drag rotation, numeric locks,
  ordered phases and English tutorial copy are deliberate target-first project
  proposals;
- `Epic!`, emoji, `+50`, coin totals, map, energy, shop and progression locks
  are not Base-owned;
- screenshots are QC targets only and never level data.

## Player promise

The player studies a layered object, removes only accessible colored screws and
manages a small rack by creating groups of three equal colors. Each legal screw
must improve board readability or create meaningful rack pressure. Later levels
add controlled board rotation, ordered board phases and numeric locks while
preserving one readable action loop.

The intended session is ten first clears in about 30 minutes. Challenge comes
from coverage, color order, rack capacity, phase composition and explicit
obstacles—not from an unavoidable countdown loss.

## Core loop

1. Base validates immutable `{ levelIndex, randomSeed }`.
2. Its injected project-owned catalog resolves the exact explicit entry for
   `levelIndex`; schema, content hashes, references and semantic invariants pass.
3. Base freezes a detached `LevelDefinition` snapshot, creates one
   `mulberry32-v1` stream and, in configured phase order, builds and shuffles a
   separate triple-complete color inventory for each phase before assigning it
   through that phase's reverse hole traversal.
4. The player taps a screw or, when enabled, drags horizontally to rotate.
5. A covered screw is rejected with no puzzle mutation. An exposed screw
   reserves the first playable rack slot, transfers and commits.
6. Three equal committed screws are removed; the rack compacts. A numeric lock
   may decrement and release its configured effect.
7. Clearing a phase advances to the next explicit phase. Clearing the final
   phase passes. Filling all five playable rack slots with no pending triple
   fails.
8. Base returns factual terminal data only. Gearbox/retention decide result UI,
   rewards, currency, progression, persistence and navigation.

## Start, pass, fail and cancel

### Valid start

A run becomes interactive only after all of the following succeed:

- input has exactly a non-negative safe `levelIndex` and uint32 `randomSeed`;
- an exact catalog entry exists at that index and its stable ID is
  `level-(index+1)`;
- JSON Schema and semantic validation pass;
- content-addressed Stage 0 geometry imports resolve and produce a complete,
  project-owned immutable snapshot;
- every phase, plate, hole, camera/safe-area profile, asset ID, audio ID, copy
  key, tutorial target, lock and QC metadata reference resolves;
- each phase has a positive screw total divisible by three.

The Cocos runtime will consume a packaged Base-owned catalog asset produced
from the approved snapshot. It must not read `docs/reference`, target images or
agent files at runtime.

### Pass

The final configured phase has no screws remaining, the rack has no committed
screws, all transfers/reservations have settled, and the lifecycle commits one
terminal snapshot. Base does not unlock the next level or show the result
overlay.

### Puzzle failure

All five playable rack positions are committed, there is no pending transfer or
triple removal, and at least one configured screw remains. This is a normal
factual gameplay outcome; Base does not choose retry or map routing.

### Exit and error

Dismissed exit confirmation resumes the same immutable snapshot. Confirmed exit
returns a typed cancellation error and no normal output. Missing level,
config/hash/reference failure, malformed input and unexpected runtime failure
are typed start/runtime errors. No implicit level, screenshot reconstruction,
modulo repeat or previous output may rescue an invalid start.

### Timer policy

Levels 2–5 propose a visible 300-second countdown to match the target HUD. It
clamps at zero and play continues; it is presentation/diagnostic state, not the
30-minute balance budget and not a terminal condition. All other levels
explicitly disable it. A future timed-loss design would require a new Gate 0
decision and contract revision.

### Per-phase color integrity

`screws.assignmentScope` is `per-phase`. One deterministic stream is consumed
continuously in `phases[].order`; it is not reset per phase. For each phase,
Base chooses one color per triple, appends three copies, Fisher–Yates shuffles
only that phase inventory, then assigns it through that phase's reverse hole
order before continuing the same stream for the next phase.

This corrective rule prevents a whole-level shuffle from splitting incomplete
color groups across an earlier phase. For example, the superseded global Level
3 seed-0 assignment gives phase 1 counts `2/4/6/5/4`, which cannot all be
matched in triples. The per-phase rule makes every phase's color counts
divisible by three for all declared validation seeds. It proves inventory
compatibility only; legal action-order solvability under the five-slot rack
still requires the Stage 2 solver/replay gate.

## Level progression inside the Base content curve

| Level | Player lesson / challenge | Explicit content source | Target evidence | First-clear target |
| ---: | --- | --- | --- | ---: |
| 1 | Tap three matching screws; understand rack removal. | one exact 3-hole plate selected from `Customs1` | tutorial/result | 90 s |
| 2 | Rotate a layered assembly, then remove exposed screws. | full `Customs2` | rotate tutorial/result | 120 s |
| 3 | Complete two ordered board phases. | disjoint `Customs3` layer groups, 21 then 36 holes | two board states/result | 180 s |
| 4 | Reduce a numeric lock from 4 while clearing two phases. | disjoint `Customs4` groups, 12 then 36 holes | board/result | 180 s |
| 5 | Combine two phases, rotation and a visible zero-state lock. | disjoint `Customs5` groups, 21 then 18 holes | two board states/result | 210 s |
| 6 | Consolidate the base loop on a larger board. | full `Customs6` | map only | 180 s |
| 7 | Hard rack planning on a dense layout. | full `Customs7` | map hard tag only | 210 s |
| 8 | Longest supplied source layout. | full `Customs8` | locked map node only | 240 s |
| 9 | Explicit rotation remix; never a runtime repeat fallback. | explicit content-addressed `Customs2` reuse | locked map node only | 180 s |
| 10 | Final dense explicit remix. | explicit content-addressed `Customs3` reuse | none supplied | 210 s |

Total target: exactly 1,800 seconds (30:00). See
[BALANCING.md](BALANCING.md) for the cohort protocol and acceptance bands.

## Player skill and stress

The game tests spatial coverage reading, short-horizon color planning, careful
use of five playable rack positions, phase planning and optional rotation. The
target audience should understand Level 1 without prior explanation beyond the
single tutorial. Failure pressure should feel recoverable and legible; hidden
random changes, non-configured blockers and timer-forced losses are forbidden.

## Base-owned flow slices for later Stage 2

| Slice | Entry → action → observable result | Acceptance |
| --- | --- | --- |
| `BL-SLICE-01-LOAD` | Valid/invalid input → exact catalog resolution → interactive board or typed pre-interaction error | `BL-CONFIG-001/002`, `BL-CON-001/002/009` |
| `BL-SLICE-02-ACTION` | Interactive phase → covered/accepted tap → rejection or reserved transfer/commit | `BL-GD-001`, `BL-CON-003/006` |
| `BL-SLICE-03-MATCH` | Rack commit → triple removal/compaction/lock update → stable board | `BL-ELEMENT-001`, `BL-CON-006` |
| `BL-SLICE-04-CONTROLS` | Rotation/lock-enabled phase → configured gesture/count transition → changed accessibility | `BL-LEVEL-002`, `BL-CON-006` |
| `BL-SLICE-05-PHASE` | Phase cleared → next explicit phase → correct target checkpoint | `BL-LEVEL-001/002`, `BL-CON-004` |
| `BL-SLICE-06-TERMINAL` | Final clear, full rack or confirmed exit → factual pass/fail or typed cancel | `BL-CON-004/005/007/008` |

This active Stage 1 Base-contract task is enabling-only/headless. None of these
slices is claimed implemented or visually passed. Each future player-visible slice requires a
task-specific QC preflight and current Cocos Browser Preview evidence in Google
Chrome.

## Ownership boundary

Base owns the catalog/repository interface, immutable snapshot, puzzle state,
deterministic random stream, input semantics, physics/presentation projection,
audio cues and factual terminal settlement. It has no FeatureRegistry lookup,
save slot, wallet, progression mutation, result presenter, map, energy, shop,
ad, analytics or portal dependency.

Result overlay/reaction, `+50`, coin balance, map node status, energy/shop and
the `HARD` badge are owned outside Base even when their target IDs are attached
as QC metadata. This prevents a visible output from becoming an unauthorized
input or retention decision.
