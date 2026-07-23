# UI flow compatibility index

## Current developer-authoritative selector-state freeze

The 2026-07-21 evidence set
[user-selector-progression-20260721](evidence/user-selector-progression-20260721/README.md)
freezes these player-facing selector states:

```text
level selection (Gearbox Preparation)
  -> browse left/right across configured levels
      -> update selected-level label, illustrated preview, and state
          -> locked
              -> grey/disabled Thử thách
              -> no Base invocation
          -> current/playable
              -> green/enabled Thử thách
              -> final availability check -> Base run
          -> completed/replayable
              -> Đã vượt ải + green/enabled Thử thách
              -> final availability check -> Base replay run
```

The three stable records are `USER-SELECTOR-STATE-001` (locked Level 7),
`USER-SELECTOR-STATE-002` (current/playable Level 6), and
`USER-SELECTOR-STATE-003` (completed/replayable Level 1). The Level 1 sample
shows only the right arrow; Levels 6 and 7 show both arrows. This records the
visible sampled bounds, not exact hitboxes, animation, or timing.

Preparation owns browsing, label/preview presentation, button enablement, and
the final pre-Base check. Private campaign/progression facts belong to the
independent level-progression capability. Base receives an approved immutable
run input
only after the selected configured level is allowed; it owns no selector or
progression state.

## Original-build end-to-end compatibility flow

```text
loading splash
  -> level selection
      -> unlocked level start
          -> puzzle run
              -> first clear result -> reward handoff -> selection/new unlock
              -> replay clear result -> selection
              -> failure result -> selection/highest unlocked
              -> exit confirmation -> selection
      -> locked level (start disabled)
      -> close/end game
```

This compatibility flow is reconstructed from compiled scene/prefab data and
module calls, then reconciled with Chrome evidence for loading/selector, first
clear, replay, failure-to-highest-unlocked selector, and exit cancel/confirm.
Exact storage/event order and other portal failure variants remain static or
unobserved; see
[product/RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md).

Earlier `USER-PORTRAIT-*` images remain sampled visual states only. The new
developer instruction adds the three selector-state meanings above, but the
still images still do not prove actual button input, navigation timing, save
order, or a reward transaction. `X2` is visible in all three new states,
including completed/replayable Level 1, so it cannot establish eligibility or
grant behavior.

Layer ownership remains:

- Preparation: selector UI, browsing, availability query/check, and immutable
  level choice.
- Base Layer: puzzle board from run start to factual pass/fail/cancel output.
- Post: result interpretation and any separately approved progression/platform
  commands.
- Retention: private campaign/progression facts exposed through a typed
  level-progression capability.

See [gearbox/PREPARATION.md](gearbox/PREPARATION.md),
[gearbox/POST.md](gearbox/POST.md), and
[retention/level-progression/USER-FLOW.md](retention/level-progression/USER-FLOW.md).
