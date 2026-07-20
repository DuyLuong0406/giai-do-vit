# UI flow compatibility index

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

The flow is reconstructed from compiled scene/prefab data and module calls, then reconciled with Chrome evidence for loading/selector, first clear, replay, failure-to-highest-unlocked selector and exit cancel/confirm. The observed VNG game-info SDK error did not block the core flow. Exact storage/event order and other portal failure variants remain static or unobserved; see [product/RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md).

The user portrait set adds only sampled visual states: selectors for levels 3–5, gameplay snapshots for levels 3–4, and first-clear result frames for levels 3–5. It does not prove any arrow/start/continue transition, unlock, reward transaction, or level-5 gameplay path. `USER-PORTRAIT-004` contains browser chrome and requires a recorded QC crop. See [portrait evidence](evidence/user-portrait-targets-20260720/README.md).

Layer ownership:

- Preparation: level selection, lock check and immutable level choice.
- Base Layer: puzzle board from run start to factual pass/fail/cancel output.
- Post: first-clear/replay/failure result routing, save and optional reward handoff.
- Retention: highest unlocked level only.

See [product/GAME-FLOW.md](product/GAME-FLOW.md), [gearbox/PREPARATION.md](gearbox/PREPARATION.md) and [gearbox/POST.md](gearbox/POST.md).
