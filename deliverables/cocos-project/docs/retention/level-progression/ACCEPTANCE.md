# Level progression - Stage 4 runtime acceptance

## Status and boundary

`RET-S4-LP-001..008` own the independent headless runtime. The Stage 1
session-contract tests remain historical evidence; this owner now supplies
production private state, persistence and post-commit events without Cocos,
Gearbox or Base.

## Acceptance matrix

| ID | Requirement | Focused oracle |
| --- | --- | --- |
| `RET-S4-LP-001` | Explicit initial state creates a private owner independent of Base/Gearbox. | Catalog-backed construction and locked/playable/completed queries. |
| `RET-S4-LP-002` | Current pass advances exactly once and emits a post-commit event. | Receipt, state projection and `LEVEL_PROGRESSION_CHANGED` trace. |
| `RET-S4-LP-003` | Invalid, locked and unconfigured commands preserve state. | Typed errors and before/after persistence equality. |
| `RET-S4-LP-004` | Concurrent passes are linearized. | One `advanced`, one `replay`, current index advances once. |
| `RET-S4-LP-005` | Final configured entry completes the finite catalog. | `catalog-completed`, no index `10`, later replay. |
| `RET-S4-LP-006` | SaveCoordinator binding round-trips state. | Save/load restores current playable index. |
| `RET-S4-LP-007` | Versioned persistence validates and migrates. | Version-0 cursor/completed migration and corrupt rejection. |
| `RET-S4-LP-008` | Outputs and event payloads are detached. | Caller mutation cannot alter private state; receipt keys are exact/frozen. |

## Invariants and deferrals

- State is exactly `in-progress` with one configured current index, or
  `catalog-completed`.
- Lower configured indices are completed, current is playable, higher indices
  are locked. Completion never creates index `10`.
- `FeatureState.updateAtomically` commits one transition; a failing validation
  leaves the old state unchanged. A private promise tail serializes commands.
- Save payloads use schema `1` and exact catalog membership. Version `0`
  migration accepts `{ currentPlayableLevelIndex }` and `{ completed: true }`.
- No reward, wallet, `X2`, selector UI, navigation, Base, Gearbox, Cocos scene,
  `C_Screw`, durable command ledger or visual QC is owned here.

## Verification

```powershell
node tools\run-typescript.mjs --test test\retention\level-progression\stage4\level-progression-feature.test.ts
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
git -c core.safecrlf=false diff --check -- assets/app/retention/level-progression docs/retention/level-progression test/retention/level-progression/stage4 .agent-work/layers/retention-level-progression
```

Expected focused result: exactly 8 tests, 8 passed, 0 failed, 0 skipped.

## Review guide

Review in this order:

1. This file and `DATA.md` - confirm private state, save payload and migration.
2. `CONTRACT.md` - confirm the unchanged neutral two-method capability and
   atomic/post-commit boundary.
3. `GD.md` and `UI-UX.md` - confirm Gearbox owns presentation and reward UI.
4. `assets/app/retention/level-progression/LevelProgressionFeature.ts` - check
   validation, serialized transition, event ordering and SaveCoordinator seam.
5. `test/retention/level-progression/stage4/level-progression-feature.test.ts`
   - run the command above and confirm every acceptance ID.
6. Stage 4 receipt - confirm commit, hashes, limitations and next-stage handoff.

Known limitation: this is logic-only QC and does not approve selector/result
visuals. The later integrated player-visible task owns that verification.
