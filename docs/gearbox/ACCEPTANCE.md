# Gearbox Stage 3 acceptance - two-phase runtime core

## Current state

- Corrected Gate 0 baseline:
  `ccef8ae43a765806a73e9452bdc178aad60ad9df`.
- Gate 1 and Gate 2: developer approved.
- Active owned task: `stage3-implement-two-phase-gearbox-core`.
- Quality mode: headless logic-only.
- Gate 3: not claimed; independent orchestrator audit remains required.

This slice implements the production headless Gearbox core, structural Base
adapter and independent GearboxLab. It adds no player-visible selector scene,
production persistence policy or retention-owned state.

## Exact acceptance set

| ID | Requirement | Executable proof |
| --- | --- | --- |
| `PRE-CON-001` | Exactly Preparation and Post. | production phase names and orchestration census |
| `PRE-CON-002` | Selector is ephemeral and launch requires a final exact same-index query. | ordered projection/query trace |
| `PRE-FIN-001` | Browse configured `0..9` without wrap or Base calls. | complete bidirectional traversal |
| `PRE-FIN-002` | Locked, stale, malformed, mismatched, invalid-scalar and unconfigured sources fail before Base. | independent zero-Base traces |
| `PRE-FIN-003` | Playable and completed-replayable invoke Base once with exact immutable input. | exact input and call census |
| `POST-CON-001` | Only the exact authorized canonical five-key envelope enters Post. | exact-object WeakMap authority plus canonical revalidation |
| `POST-CON-002` | `recordPassedLevel` is the sole progression command; Post owns no progression state. | dependency/effect census |
| `POST-FIN-001` | Canonical pass invokes the command once and validates its receipt/error. | advanced, completed and error traces |
| `POST-FIN-002` | Canonical factual failure invokes no downstream effect. | unchanged failed output, all counts zero |
| `POST-FIN-003` | Cancellation, Base error, invalid output/envelope and forgery invoke no progression command. | negative boundary matrix |
| `GBX-S3-BUSY-001` | Overlap is rejected before second arm/Base and busy always releases. | deferred Base plus all failure branches |
| `GBX-S3-OUTPUT-001` | Factual Base output remains unchanged through Post. | deep factual snapshot equality |
| `GBX-S3-COMMIT-001` | Advancing effects order command -> save -> event -> navigation. | exact ordered trace |
| `GBX-S3-FAIL-001` | Error output preserves command-commit and persistence certainty. | not-committed/indeterminate/committed and persisted facts |
| `GBX-S3-DUP-001` | Repeated exact submission reissues command; replay skips later effects. | command twice, save/event/navigation once |
| `GBX-S3-LAB-001` | Production APIs run independently in Preparation, Post and together modes. | immutable versioned Lab scenarios |
| `GBX-S3-COMPARE-001` | Comparison digest is deterministic and all ten levels execute. | label-insensitive digest plus `0..9` matrix |
| `GBX-S3-COCOS-001` | Structural adapter forwards exact scalars and revalidates real Stage 2 Base output without `cc`. | real `GameBaseLayer`/solver integration and source import census |

## Feedback 1.6 fresh Level-1 corrective

Failure oracle `F16-GBX-START-L1-001` is corrected by one shared immutable
default, `default-fresh-level-1`, with `levelIndex=0` and
`currentPlayableLevelIndex=0`.

| Scenario | Producer evidence | Result |
| --- | --- | --- |
| Cold boot | selected index `0`, display Level 1, `playable`, Challenge enabled; Level 2 is locked | **PASS** |
| Explicit Reset | component reloads the shared default and drops the prior controller plus pending result-dismiss observer | **PASS** |
| Reconstruction | two newly composed controllers independently begin at Level 1 after an earlier session browsed and advanced | **PASS** |
| Live progression | Level 1 pass advances to index `1`; Level 2 becomes playable and starts with exact input `{ levelIndex: 1, randomSeed: 18 }` | **PASS** |
| Default sync | controller runtime constant, component cold boot/Reset and dockable editor-panel JSON/input all resolve to index `0` | **PASS** |
| Bounds/persistence | `0..9` remains finite/no-wrap; Stage 5 integration and Stage 1/4 retention tests remain passing | **PASS** |

Producer evidence is under
[`../evidence/gearbox/selector-ui/feedback-1.6-start-level-one/REVIEW.md`](../evidence/gearbox/selector-ui/feedback-1.6-start-level-one/REVIEW.md).
Independent QC still owns the objective Cocos runtime and fresh-build buckets;
this section makes no screenshot or visual-fidelity claim.

## Feedback 1.9 cold-boot callout corrective

Failure oracle `F19-GBX-COLD-BOOT-CALLOUT-001` is corrected at both scene and
source boundaries:

- Cocos Skills REST set the exact serialized `StateCallout` and
  `CompletedCallout` nodes inactive, then `scene_save` and `editor_save_all`
  succeeded against the verified `giai-do-vit` Creator 3.8.8 instance.
- `onLoad()` synchronously hides both callouts and disables Challenge,
  Previous and Next before the selector becomes visible or asynchronous Base
  initialization begins.
- the first validated Level-1 projection re-enables the appropriate controls;
  later `locked` and `completed` projections remain the sole callout
  activators.

Producer evidence is under
[`../evidence/gearbox/selector-ui/feedback-1.9-cold-boot-callout-flash/REVIEW.md`](../evidence/gearbox/selector-ui/feedback-1.9-cold-boot-callout-flash/REVIEW.md).
This is source/scene/logic evidence only; it makes no screenshot or visual-QC
claim.

## Feedback 2.0 Level-1 Previous corrective

Failure oracle `F20-GBX-L1-PREVIOUS-FLASH-001` is corrected without changing
finite-selector semantics:

- Cocos Skills REST set the exact serialized `PreviousLevelButton` inactive
  and saved/flushed the scene; `NextLevelButton` remains serialized active.
- `#initializePendingSelectorPresentation()` synchronously hides Previous and
  leaves all selector controls noninteractive before selector visibility or
  asynchronous Base initialization.
- the validated projection remains the sole later owner: Level 1 projects
  `previousAvailable=false, nextAvailable=true`, while Level 2 and above
  restore Previous from `projection.arrows.previousAvailable`.

Producer evidence is under
[`../evidence/gearbox/selector-ui/feedback-2.0-level-one-previous-button/REVIEW.md`](../evidence/gearbox/selector-ui/feedback-2.0-level-one-previous-button/REVIEW.md).
This is source/scene/logic evidence only; it makes no screenshot or visual-QC
claim.

## Verification commands

Run from `D:\workspace\cocos-games\giai-do-vit`:

```powershell
node tools\run-typescript.mjs --test test\gearbox\stage3\*.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'
node tools\run-typescript.mjs --test test\gearbox\stage3\*.test.ts
Remove-Item Env:COCOS_TYPESCRIPT_RUNTIME

node tools\run-typescript.mjs --test test\contracts\*.test.ts test\base-layer\stage1\*.test.ts test\base-layer\stage2\*.test.ts test\gearbox\stage1\*.test.ts test\gearbox\stage3\*.test.ts test\retention\level-progression\stage1\*.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'
node tools\run-typescript.mjs --test test\contracts\*.test.ts test\base-layer\stage1\*.test.ts test\base-layer\stage2\*.test.ts test\gearbox\stage1\*.test.ts test\gearbox\stage3\*.test.ts test\retention\level-progression\stage1\*.test.ts
Remove-Item Env:COCOS_TYPESCRIPT_RUNTIME

npm.cmd run example
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
git -c core.safecrlf=false diff --check -- assets/app/gearbox docs/gearbox test/gearbox/stage3 .agent-work/layers/gearbox
node tools\agent-workspace.mjs validate --project . --json
```

Observed before worker handoff:

- focused Stage 3 native: `16/16` passed;
- focused Stage 3 tsx: `16/16` passed;
- complete current game regression set native: `114/114` passed;
- complete current game regression set tsx: `114/114` passed;
- `npm.cmd run example`: passed;
- layered-doc validation: passed;
- scoped `diff --check`: passed;
- workspace validation: valid with zero errors; active-output repin warnings are
  expected until orchestrator lifecycle handling;
- no test failures or skips.

## Deliberate boundaries and risks

- `ScrewPuzzleRunAuthority` proves exact-object composition provenance only. It
  is weak/process-local and is not a durable ledger or duplicate barrier.
- A thrown/malformed progression command is `indeterminate` and is not retried.
- The save port is an ordering/failure seam only. No slot, schema, migration,
  retry, repair or recovery policy exists in this slice.
- A replay skips save for that invocation; it cannot repair a prior save
  failure.
- Ordinary EventHub subscriber errors are noncritical; a publication/logger
  throw after save is reported as committed and persisted with no navigation.
- UI composition, player-visible browser QC and screenshot evidence are not in
  this headless task.

## Review Guide

### Objective and expected end state

Confirm a production headless Gearbox with exactly two phases: Preparation
alone authorizes/calls Base and mints an exact-object-authorized canonical
envelope; Post alone interprets pass and orders progression effects. All
configured levels run through an independent deterministic Lab.

### Ordered review path

1. This file: confirm scope, exact 18-ID acceptance set, results and deliberate
   non-claims.
2. [`DATA.md`](DATA.md): confirm immutable shapes, ownership and commit facts.
3. [`FLOW.md`](FLOW.md): confirm the two-phase sequence and effect ordering.
4. [`PREPARATION.md`](PREPARATION.md): confirm final authorization, Base call,
   authority registration and busy behavior.
5. [`POST.md`](POST.md): confirm authority, command certainty, replay and save
   boundary.
6. [`LAB.md`](LAB.md): confirm independent modes and digest semantics.
7. [`SelectorModel.ts`](../../assets/app/gearbox/SelectorModel.ts),
   [`ScrewPuzzlePreparationPhase.ts`](../../assets/app/gearbox/ScrewPuzzlePreparationPhase.ts),
   [`ScrewPuzzlePostPhase.ts`](../../assets/app/gearbox/ScrewPuzzlePostPhase.ts),
   [`ScrewPuzzleGearbox.ts`](../../assets/app/gearbox/ScrewPuzzleGearbox.ts) and
   [`output-context.ts`](../../assets/app/gearbox/output-context.ts): inspect
   production behavior in boundary order.
8. [`BaseLayerRunAdapter.ts`](../../assets/app/gearbox/adapters/BaseLayerRunAdapter.ts)
   and [`GearboxLab.ts`](../../assets/app/gearbox/lab/GearboxLab.ts): confirm the
   Cocos isolation seam and production-API Lab.
9. [`test/gearbox/stage3`](../../test/gearbox/stage3): run both TypeScript paths
   and inspect negative/ordering traces.
10. Private receipt
    `.agent-work/layers/gearbox/receipts/stage3-implement-two-phase-gearbox-core-20260722.json`:
    confirm hashes, verification totals, scope and lifecycle non-claims.

### Known limitations, stage commit and next gate

Generated/vendor/Cocos cache files do not require review and were not edited.
The stable Gearbox worker creates no commit and does not change task lifecycle.
There is therefore no worker stage commit to claim; the orchestrator owns the
audited snapshot/commit. Gate 3 is the next unopened gate.
