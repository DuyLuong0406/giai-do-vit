# Stage 5 Integration Review Guide

## Objective and expected state

The composition root now wires the validated ten-level catalog, the real
`LevelProgressionFeature`, its versioned `SaveCoordinator` slot, the Cocos Base
bridge, and the exactly-two-phase `ScrewPuzzleGearbox`. A runtime constructed
without these required capabilities fails explicitly and cannot launch a
partial game.

## Review order

1. `assets/app/bootstrap/createGameRuntime.ts` — confirm canonical catalog
   validation, feature registration, save/load ordering, typed Base adapter,
   Preparation/Post construction, and explicit missing-composition fallback.
2. `assets/app/bootstrap/GameBootstrap.ts` — confirm the serialized
   `CocosBaseLayerComponent` reference supplies the catalog JSON and Base bridge
   through the composition root; no feature discovers scene nodes by name.
3. `test/integration/stage5/runtime-composition.test.ts` — confirm the
   end-to-end preparation → Base output → Post progression → save/reload,
   duplicate replay, and missing-feature traces.
4. `docs/retention/level-progression/STAGE4-REVIEW-GUIDE.md` and
   `docs/gearbox/STAGE3-REVIEW-GUIDE.md` — confirm their owned contracts remain
   unchanged and are consumed only through typed boundaries.

## Verification

```powershell
node tools/run-typescript.mjs --test test/integration/stage5/*.test.ts
node tools/agent-workspace.mjs validate --project . --full --json
```

Expected: 4/4 Stage 5 integration tests pass and workspace validation reports
`valid: true`. This is a logic-only QC slice; it does not claim screenshot or
visual acceptance.

## Decisions and limitations

- The production Cocos bridge is structural (`CocosRunLevelPort`); engine
  lifecycle readiness is awaited by `GameBootstrap` before save load.
- Runtime composition owns a process-local `MemoryStorageService` by default;
  a project storage adapter can be injected without changing retention code.
- Ads, audio, VFX and haptics remain explicit Null services until a platform
  integration task supplies approved adapters.
- No final handoff, visual QC, or Stage 6 work is included in this task.

## Stage boundary

Stage 5 integration is complete when this guide, the test output, and the
machine-readable receipt are committed. The next unopened gate is Gate 5;
final standalone-web packaging remains downstream work.
