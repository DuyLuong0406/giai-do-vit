# Giai Do Vit - Base Layer game design

## Status and player promise

This Stage 1 document freezes the Base-owned gameplay promise before Stage 2
implementation. It is constrained by the project
[`exact-observable-clone` scope](../project/SCOPE.md), the
[neutral run contract](../contracts/STAGE-1-CONTRACTS.md) and the supplied
[gameplay evidence](../reference/GAMEPLAY.md). It becomes approved design only
when the developer approves Gate 1.

The player solves a layered screw puzzle by recognizing which screws are free,
planning around three visible target boxes and using a five-slot temporary tray
without filling it. Each accepted action should make the board more legible or
increase the pressure created by temporary storage. The intended stress comes
from ordering and spatial coverage, not a timer.

## Core loop

1. Base validates the frozen two-field input, derives the displayed level and
   authored layout, and creates a deterministic color assignment.
2. The player inspects the current plate stack and taps a screw.
3. A screw covered by a higher plate is rejected without domain mutation and
   receives the reference ban/shake feedback.
4. An exposed screw reserves the first compatible slot in the three active
   target boxes. If no compatible slot exists, it reserves the first available
   temporary-tray slot. If no destination exists, it remains on the board.
5. The source screw leaves the board, transfers, then commits into the reserved
   destination. Reservations prevent concurrent transfers from claiming the
   same slot.
6. Completing a target box removes one group of three, updates progress, brings
   in the next target color and drains compatible temporary screws in reference
   scan order.
7. Released plates reveal deeper screws. The player repeats until the puzzle
   passes, fails, or the player confirms exit.

Detailed formulas, motion and engine-sensitive behavior remain traceable to
[`REF-MEC-001` through `REF-MEC-010`](../reference/base-layer/MECHANICS.md).
Stage 2 must promote them into project-owned mechanics and balance records with
actual Cocos Browser Preview evidence; Stage 1 does not invent missing timing,
physics or audio facts.

## Start and end conditions

### Start

A run starts only after Base revalidates a canonical `ScrewPuzzleRunInput` with
one non-negative safe `levelIndex` and one uint32 `randomSeed`. Validation
finishes before layout instantiation, listener registration or authoritative
state mutation. Base then derives layout/display identity, initializes the
single `mulberry32-v1` stream, assigns colors in balanced triples, creates three
target boxes and five temporary slots, and enters active play at zero progress.

The Stage 0 candidate `layoutId` and mutable `randomSource` inputs are explicitly
superseded by Base derivation and the seed contract, pending Gate 1 approval.
See [INPUT-OUTPUT.md](INPUT-OUTPUT.md).

### Pass

The run passes after all per-color groups have completed, every authored screw
has been removed, the temporary tray is empty and all reservations/transfers
have settled. Base detaches input and returns only the validated factual
`passed` output. It does not unlock a level, decide first clear, save or show a
retention result.

### Puzzle failure

The run fails normally after all five temporary slots are committed, there is
no outstanding reservation or active transfer, and at least one color group
remains. Base detaches input, settles the terminal snapshot and returns only the
validated factual `failed` output. Failure is a gameplay fact and may be
interpreted by Post, but Base does not choose retry/selector routing.

### Exit and error

Dismissing exit confirmation resumes the same run without a terminal value.
Confirming exit cleans up the run and returns `BaseRunError.cancelled`, not a
third outcome. This supersedes the Stage 0 candidate cancelled output pending
Gate 1 approval. Invalid input returns `invalid-input`; unexpected owned runtime
failure returns `runtime-error` after cleanup. None produces a completed run or
enters Post.

There is no normal gameplay timeout, countdown loss or time-based difficulty.

## Player skill and difficulty intent

The player is tested on:

- reading overlap and higher-layer coverage before tapping;
- forecasting which colors can enter the three active targets;
- preserving capacity in the five-slot temporary tray;
- exploiting automatic drain after target replacement;
- adapting to deterministic but seed-varied color grouping without receiving an
  unsolvable non-triple inventory.

Difficulty comes from authored plate/hole topology and the resulting target
order. The eight layouts contain increasingly varied layer and hole counts, but
Stage 0 runtime sampled only levels 1 and 2. Stage 2 must not assert an effective
difficulty curve for unsampled layouts without play evidence. Source-derived
counts and fixed capacities remain in
[the reference balance report](../reference/base-layer/BALANCING.md).

## Observable flow obligations

| Flow | Player-observable result | Base contract IDs |
| --- | --- | --- |
| Initialization | Correct level/layout, deterministic board and zero progress. | `BL-CON-001`, `BL-CON-002`, `BL-CON-003` |
| Exposed matching screw | First compatible target is reserved, animated and committed. | `BL-CON-006` |
| Covered screw | Screw remains; rejection feedback occurs with no puzzle mutation. | `BL-CON-006` |
| Nonmatching screw | First temporary slot is reserved and committed; compatible later targets drain it. | `BL-CON-006` |
| Final group | Settled factual pass with 100 percent progress. | `BL-CON-004` |
| Fifth committed temporary screw | Settled factual failure when no reservation remains. | `BL-CON-005` |
| Exit dismissed | Identical run resumes with no terminal output. | `BL-CON-007` |
| Exit confirmed | Typed cancellation, cleanup and no normal output. | `BL-CON-008` |
| Invalid/faulted execution | Typed error and no false terminal result. | `BL-CON-009` |
| Direct Lab/test execution | Complete Base behavior with no retention or platform implementation. | `BL-CON-010` |

The exact Stage 2 fixtures and oracles are frozen in
[ACCEPTANCE.md](ACCEPTANCE.md).

## Scope boundary

Base owns puzzle rules, authored-layout selection, random consumption, run-local
state, physics/presentation adapters and terminal factual settlement. Base does
not own or query:

- level unlock, first-clear or replay policy;
- progression state, command ledgers or migration;
- persistence, `SaveCoordinator` or local storage;
- result-screen routing, reward or opaque value-2 handoff;
- portal authentication, ranking, advertising, analytics or wallet state.

Those exclusions are architectural acceptance criteria, not deferred Base
features. Base must run independently through its production API and future
BaseLayerLab with fixed input fixtures.

## Known evidence constraints carried to Stage 2

- True sub-frame tap/reservation order was not captured in the reference.
- Cocos 2 plate collision and fall behavior must be reproduced semantically in
  Cocos Creator 3.8.8 and verified visually.
- Exact easing, effective frame rate, audio playback/mix and modal input blocking
  were not measured.
- Layouts 3 through 8 and the repeated-layout sequence lack representative
  Chrome play captures.

These are test and QC obligations. They do not authorize new mechanics or a
different balance rule.
