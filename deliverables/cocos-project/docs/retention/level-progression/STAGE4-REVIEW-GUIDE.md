# Stage 4 level-progression review guide

## Objective

Verify that the first production retention feature owns private level state,
serializes pass transitions atomically, persists/reloads only its own payload,
and publishes a post-commit event without depending on Base or Gearbox.

## Review order

1. `ACCEPTANCE.md` and `DATA.md` - confirm `RET-S4-LP-001..008`, schema-1
   payload, version-0 migration and explicit no-reward/no-UI boundary.
2. `CONTRACT.md` - confirm neutral capability surface remains exactly
   `getLevelState` and `recordPassedLevel`.
3. `assets/app/retention/level-progression/LevelProgressionFeature.ts` - check
   fixture validation, `FeatureState.updateAtomically`, command serialization,
   event ordering, save binding and failed-load preservation.
4. `assets/app/retention/level-progression/LevelProgressionLab.ts` - confirm the
   same production API is exercised by a small headless trace harness.
5. `test/retention/level-progression/stage4/level-progression-feature.test.ts`
   - run the focused command and confirm 8/8.
6. The task receipt - confirm exact commit and test evidence.

## Verification commands

```powershell
node tools\run-typescript.mjs --test test\retention\level-progression\stage4\level-progression-feature.test.ts
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --full
```

Expected: 8 tests passed, layered docs PASS and workspace validation PASS.

## Risks and limitations

The feature intentionally does not own selector/result visuals, rewards,
wallet, `C_Screw`, durable run ledger, Base, Gearbox or Cocos scenes. QC is
logic-only; visual review remains a later developer confirmation during the
integrated player-visible task. The final configured index is derived from the
catalog summary by the owner; the neutral ten-level contract still enforces
the approved ten-entry catalog.

## Stage state

This guide closes the Stage 4 feature task only. Stage 5 integration remains
unopened until the orchestrator reviews this receipt and accepts Gate 4.
