# Gearbox Post reference

Status: original compiled/static and Chrome-observed result compatibility plus
the 2026-07-21 developer selector/progression boundary; no runtime
implementation or player-visible PASS is authorized here.

## Input

Post consumes a factual Base Layer outcome only:

- `passed`: all colored screws have been cleared;
- `failed`: after the fifth temporary screw commits, all five slots are committed and no reservation remains; the sequential path is runtime-observed while the true sub-frame auto-drain/reservation race is constrained-unobservable;
- `cancelled`: the player confirms exit.

Base Layer does not grant rewards or mutate progression.

## Current project boundary from the selector evidence

The new evidence records selector states before a run; it does not show a Post
transition or prove a completed run. After the shared contracts are separately
frozen, Post may submit a factual `passed` run to the typed progression command.
A `failed` or `cancelled` run does not advance campaign progress. Post must use
the command result for critical correctness; a notification cannot substitute
for the progression commit.

The selector's completed/replayable state is queried and presented by
Preparation. Post does not own private progression facts, and Base receives
none of them. The new stills do not prove storage durability or a persistence
contract.

## Passed — first clear

Because Preparation permits only unlocked levels, a pass is a first clear when the selected index equals the current highest-unlocked index. The compiled sequence:

1. show the first-clear result presentation and play win feedback;
2. expose reward value `2` (`X2` in UI);
3. increment the highest-unlocked index and persist it under `C_Screw`;
4. emit external `C_GameEnd` with value `2`;
5. continue to level selection at the newly unlocked index.

The web build proves an external reward handoff, not a wallet grant. The Cocos port must place the external notification behind a typed platform capability and keep progression commit idempotent.

## Passed — replay

Passing an earlier unlocked level shows the regular win result, does not increment progression and does not emit the first-clear reward event. Continue returns to selection.

## Failed

Failure shows the lose presentation and audio. `C_FailedView.onTouchEnd` dispatches `BACK_CUSTOMS(true)`, but in normal mode `C_Game.backCustoms` ignores the flag, tears down the run and initializes the selector at `C_Game.curIndex` (the controller's highest unlocked index). It does not directly retry the failed selected level. No progression changes.

## Cancelled

Confirming the exit modal ends the run and returns to selection. Cancelling the modal resumes the same run. Neither path mutates progression.

## Evidence gaps

`USER-SELECTOR-STATE-001..003` show `X2` on locked, current/playable,
and completed/replayable selector frames. In particular, the completed Level 1
frame still shows the panel. The new images therefore establish no reward
eligibility, currency, grant amount, wallet, transaction, save order,
serialization, or migration behavior. They also establish no result route.

Runtime reconciliation:

- `REF-RT-008` observes first-clear `X2` and level 2 unlocked in-session, but not reload persistence or save/event order;
- `REF-RT-009` observes regular replay presentation without the first-clear panel; reward-event absence is static-only;
- `REF-RT-010` observes failure returning to the highest-unlocked selector rather than direct retry;
- `REF-RT-011` observes exit cancel/resume and confirm/selector routing.

`USER-PORTRAIT-005`, `009`, and `011` visibly sample first-clear result panels labeled levels 3–5; only the level-4 sample contains confetti in the captured frame. These images can guide visual comparison but do not prove that a pass occurred, that reward/progression commits ran, that Continue routes anywhere, or that animation/audio behavior matches.

Result animation timing, audio mix, double-click handling, modal input blocking, storage failures and platform-event failures remain unobserved. Implementation must not invent them silently.
