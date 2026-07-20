# Base Layer observed behavior

## Boundary

The Base Layer begins after Preparation has selected an unlocked zero-based level index and ends on pass, fail or player-confirmed exit. It does not own level unlocking, reward grant, saving, portal auth, ranking or ads.

## Semantic run input candidate

This is evidence for Stage 0, not a frozen TypeScript contract:

| Field | Meaning | Evidence |
| --- | --- | --- |
| `levelIndex` | selected zero-based display/progression index | `C_Game.enterCustoms`, `C_GameScrew.initGame` |
| `layoutId` | one of eight authored prefab layouts after index mapping | `C_GameScrew.initCustoms` |
| `randomSource` | random choices used to select and shuffle screw colors | `C_Customs.initCustoms`, `Math.random` |

The reference has no seed/replay facility. A deterministic seed is a required clone testability addition, but its output must reproduce the reference distribution rather than change it.

## Private run state

- instantiated plate layout and current top layer;
- one screw per authored hole with color and covered/exposed state;
- remaining screw count by color;
- ordered target-box color queue;
- three active target boxes, each with three slots/occupancy;
- one universal temporary tray with five slots/occupancy;
- total screw count, progress and terminal state;
- active tween/physics state and sound cues.

## Factual run output candidate

| Fact | Meaning |
| --- | --- |
| `levelIndex` / `layoutId` | run identity |
| `result` | `passed`, `failed` or `cancelled` |
| `removedScrewCount` | factual number removed from board |
| `totalScrewCount` | authored hole total |
| `remainingByColor` | terminal counts |
| `temporaryOccupancy` | terminal tray use |
| `actionCount` and elapsed time | replay/diagnostic facts absent from reference but useful for the clone Lab |

Reward value and progression decisions must not appear in the factual Base Layer output.

## Start and completion

1. Map `levelIndex` to an authored prefab.
2. Instantiate layout and assign color triples.
3. Derive target color queue, initialize boxes/tray and activate plate layers.
4. Accept screw taps until a terminal condition.
5. On pass/fail, detach gameplay listeners before Post UI.
6. On cancel, destroy run layout and return a factual cancellation.

## Evidence status

Static compiled-build confidence is high. Representative original-build Chrome flows confirm initialization, matching/covered/tray destinations, box completion, progress/pass, sequential failure and exit routing. The eleven portrait images add partial visible states only and do not extend this behavior contract, level mapping, or geometry. Exact event order, physics stability, input locking during tween, simultaneous reservations and terminal-frame timing remain unverified. The Base Layer may move to implementation only after corrected Gate 0 approval, with these constraints encoded as tests/QC obligations.
