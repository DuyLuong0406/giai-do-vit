# GearboxLab - independent Stage 3 runtime lab

## Purpose

[`GearboxLab.ts`](../../assets/app/gearbox/lab/GearboxLab.ts) exercises the
same typed production `SelectorModel`, Preparation, Post and full
`ScrewPuzzleGearbox` APIs without a scene, browser, UI or concrete persistence
system. Quality mode is headless: deterministic logic and traces are the
acceptance evidence; no screenshot claim is made.

## Scenarios and modes

Every scenario is explicit, versioned, detached and frozen. It supplies:

- `scenarioId` (record label only);
- one configured `levelIndex` in `0..9`;
- one uint32 `randomSeed`;
- one valid isolated progression fixture; and
- the deterministic Base outcome fixture used by the lab runtime.

The lab runs three modes:

1. `preparation`: selector authorization through the production Preparation
   boundary;
2. `post`: an authority-owned canonical envelope through production Post;
3. `together`: the generic production Gearbox orchestration.

Post-only mode may mint its canonical envelope through its own runtime
authority fixture. It does not bypass production Post validation.

## Trace and comparison digest

The recorder captures ordered query, Base, command, save, event and navigation
facts plus the projection/result. Each returned record retains the complete
scenario including `scenarioId`.

The comparison digest uses a stable normalized object containing mode,
gameplay-relevant scenario facts, projection, result and ordered trace. It
excludes only `scenarioId`. Consequences proved by tests:

- same gameplay scenario and seed with different labels => equal digest;
- level `0` versus level `7` => unequal digest;
- every configured level `0..9` executes through the same runtime factory.

## Executable matrix

| Acceptance | Proof |
| --- | --- |
| `GBX-S3-LAB-001` | immutable versioned scenarios run Preparation, Post and full Gearbox separately |
| `GBX-S3-COMPARE-001` | stable digest semantics and all ten configured levels |
| `GBX-S3-COCOS-001` | real Stage 2 `GameBaseLayer` output crosses the structural adapter and is revalidated |

Stage 3 focused tests:

```powershell
node tools\run-typescript.mjs --test test\gearbox\stage3\*.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'
node tools\run-typescript.mjs --test test\gearbox\stage3\*.test.ts
Remove-Item Env:COCOS_TYPESCRIPT_RUNTIME
```

Expected on each runtime: `16/16` passed, zero failed/skipped.

The accepted Stage 1 finite contract traces remain mandatory regression tests;
the Stage 3 lab does not replace their ten selector/command boundary proofs.
