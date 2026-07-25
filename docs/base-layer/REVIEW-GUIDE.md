# Review Guide — Corrective Stage 1 Base shuffle source parity

## Current corrective addendum: Feedback 1.8

Review [FEEDBACK-1.8-CORRECTIVE.md](FEEDBACK-1.8-CORRECTIVE.md), then
`isPlatePresentationVisible()` in `CocosBaseRunDriver.ts`, the plate loop and
diagnostics in `CocosBaseScenePorts.ts`, and the F18 adapter/component tests.

Confirm that:

1. presentation activity depends only on `plate.lifecycle !== 'removed'`;
2. no `visiblePlateIds.has(plate.id)` result gates `Node.active`;
3. `visibleBySnapshot` remains a legacy-band diagnostic only;
4. Levels 1–10 project `4, 6, 15, 13, 11, 13, 18, 24, 15, 13` active plates,
   including Level 3 at `15/15` despite its legacy `8/15` band; and
5. domain visibility data, `top..top-1` dynamics, true-overlap coverage,
   hierarchy and screw/hole/box/tray transactions remain unchanged.

Root's focused F18 run passes `4/4`. Complete Base and solver/replay
regressions, Cocos runtime smoke, Web Mobile build and player-visible QC remain
pending and must not be inferred from that focused result.

## Earlier corrective addendum: Feedback 1.5

Review the current replacement/occlusion correction before the historical
Stage 1 material below:

1. Read [FEEDBACK-1.5-CORRECTIVE.md](FEEDBACK-1.5-CORRECTIVE.md) and the linked
   failure record.
2. In `CocosBaseScenePorts.ts`, confirm the `replacing` guard precedes every
   box frame, active-state and transform write.
3. In `ScrewPuzzleDomain.ts`, confirm `beginTap()` and `legalTapIds()` use only
   active strictly-higher coverage blockers, with no global top-band gate.
4. Confirm plate node activity comes exactly from `visiblePlateIds`, while
   `dynamicPlateIds` remains independent and Plate -> Hole -> Screw parenting
   is preserved.
5. Run the focused F15 tests and the complete 10x3 solver/replay matrix.

Expected producer results are 44/44 focused tests, 79/79 complete Base tests,
and 30/30 solved replay cases. These are logic/source facts; live visual QC and
Gate 2 remain outside the producer claim.

## Objective and expected end state

Review the corrective Base-owned `BL-CON-003` change against compiled
`C_Customs.shuffle` and the corrected-Gate-0-approved baseline at commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`. The testable end state is:

- catalog schema/data stay byte-identical to the approved
  `2.0.0-gate0-candidate-source-aligned` candidate;
- workflow state is corrected Gate 0 **APPROVED** and Stage 1
  **ACTIVE — CONTRACT REFREEZE ONLY**, while catalog facts remain
  `status=candidate-awaiting-gate0-approval` and `runtimeApproved=false`;
- one Base-owned module validates the canonical catalog digest, exact ten
  revision-3 entries, source-versus-proposal provenance, immutable two-key
  input, deterministic whole-board start facts, factual pass/fail output and
  typed no-output errors;
- Base imports no parked Neutral authority and no withdrawn multi-step,
  holding-area or target-only semantics survive;
- the shuffle consumes `holeCount` draws/swaps, including the final
  `index=0`, `swapIndex=0` no-op, so total construction draws are exactly
  `tripleCount + holeCount`;
- assignments, target queues and pinned digests remain unchanged for seeds
  `0`, `0x12345678` and `0xdeadbeef`, with no later RNG consumption;
- the exact ten-level catalog, logical palette IDs and all public Base/Neutral
  contracts stay unchanged; only `BL-CON-003` is corrected; and
- the worker handoff is `FIX_READY` with Gate 1, Stage 2, runtime and
  player-visible work still closed.

## Critical decisions and risks

1. Workflow approval and artifact lifecycle are separate facts. Corrected Gate
   0 permits this refreeze but cannot silently promote a candidate to runtime.
2. The exact order is `level-01..10` →
   `Customs1..8,Customs3,Customs4`. The final two are explicit catalog objects,
   not a runtime repeat formula.
3. Configured totals are 132 plates/498 holes/166 triples; unique source totals
   remain 8 layouts/104 plates/393 holes/131 triples.
4. Catalog digesting removes only the root `catalogDigest`, recursively sorts
   object keys and preserves array order. Formatting/key order are irrelevant;
   semantic and array-order drift fail. Source-layout hashes still bind exact
   evidence bytes.
5. `RunInput` has exactly `levelIndex` and `randomSeed`. Production seed
   generation happens before input creation; no config or downstream decision
   crosses the request.
6. Compiled `C_Customs.shuffle` visits `N - 1` through `0`. The last draw is
   always a `0 <-> 0` no-op but remains part of the observable PRNG/swap trace.
   Mulberry32, logical palette IDs, reverse traversal and occurrence 1,4,7…
   queue derivation otherwise remain unchanged. This proves inventory/source
   parity, not legal tap order or solvability.
7. Normal output contains only frozen identity, board/color/destination and
   settled transaction facts. Cancellation and five other error families carry
   no output. Reward, first-clear `X2`, save, progression, routing and result UI
   remain downstream.
8. This Base module is an ordered handoff, not the final neutral cross-layer
   authority. The stable Neutral owner must refreeze that authority separately
   from the Base receipt; the three parked Neutral WIP files remain non-current.
9. Runtime resources, Cocos behavior, player-visible fidelity and measured
   duration remain unproved. Passing headless tests cannot open Stage 2.

## Ordered review path

Review in decision order, not implementation order:

1. [Corrective failure evidence](../../.agent-work/layers/base-layer/failures/stage1-base-shuffle-draw-source-parity-20260721.md),
   [Corrected Gate 0 approval](../project/GATE-0-CORRECTED-APPROVAL-20260720.md)
   and [Stage 1 plan](../project/STAGE-1-PLAN.md) — confirm exact commit,
   owner order and closed later gates.
2. [ACCEPTANCE.md](ACCEPTANCE.md) — confirm `BL-CON-003` now records the
   inclusive source loop while all other acceptance disposition is unchanged.
3. [`level-catalog.ts`](../../assets/app/gameplay/contracts/level-catalog.ts) —
   confirm the only behavior change is `index >= 0` and `swapCount=N`; catalog,
   input/output/error behavior and Base-only imports stay intact.
4. [Focused contract test](../../test/base-layer/stage1/level-catalog-contract.test.ts)
   — confirm all ten levels × three seeds prove `N` shuffle draws/swaps,
   terminal `0 <-> 0`, source-oracle sequence parity, pinned Level 8 digests
   and unchanged pass/failure/cancel coverage.
5. [LEVEL-CATALOG.md](LEVEL-CATALOG.md),
   [LEVEL-CONFIG.md](LEVEL-CONFIG.md), the
   [schema](config/level-config.schema.json) and
   [candidate JSON](config/level-catalog.proposed.json) — confirm exact identity,
   mappings, hashes, counts, provenance, null runtime paths and provisional
   duration.
6. [INPUT-OUTPUT.md](INPUT-OUTPUT.md), [DATA.md](DATA.md) and
   [TECH.md](TECH.md) — confirm ownership, immutable boundaries, no Neutral WIP
   dependency and no runtime authorization.
7. [GD.md](GD.md), [MECHANICS.md](MECHANICS.md),
   [BALANCING.md](BALANCING.md), [ELEMENTS.md](ELEMENTS.md),
   [UI-UX.md](UI-UX.md) and [LAB.md](LAB.md) — confirm player promise and
   future runtime/QC oracles remain aligned without claiming implementation.
8. Private Base receipt — confirm hashes, exact verification results,
   repository isolation, active lifecycle, `FIX_READY` status and explicit
   project-learning handoff.

Raw reference inputs, generated context packs/Cocos caches, copied game-kit
code and the three parked Neutral/progression WIP files do not need deep review
and must remain unchanged by this worker.

## Verification commands and expected results

Run from the game Git root:

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node --test --test-isolation=none .agent-work\layers\base-layer\scratch\level-catalog.test.mjs
$env:COCOS_TYPESCRIPT_RUNTIME = 'native'
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME = 'tsx'
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\session-progression-contract.test.ts
npm.cmd run example
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --json
git -c core.safecrlf=false diff --check -- assets/app/gameplay/contracts/level-catalog.ts test/base-layer/stage1/level-catalog-contract.test.ts docs/base-layer .agent-work/layers/base-layer
```

Expected:

- catalog validator `valid=true`, 964 assertions, canonical digest
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`,
  10 boards, configured 132/498/166, source 8/104/393/131, 30 board checks,
  30 queue checks, five Base cues and four negative probes;
- private catalog test `1 passed / 0 failed`;
- focused TypeScript contract test `11 passed / 0 failed` under both native
  transform-types and the tsx fallback;
- downstream Neutral `18/18`, Gearbox `10/10`, progression `8/8`, and example
  integration PASS without contract/catalog changes;
- layered docs PASS;
- workspace `valid=true` with zero errors; orchestrator-owned active-output
  repin warnings may remain while the task is active;
- no whitespace errors; and
- no changes outside task-owned Base paths/private Base state, apart from
  pre-existing orchestrator bookkeeping and parked foreign WIP.

Also scan task-owned Base output for the superseded catalog version/revision,
withdrawn multi-step and holding-area semantics, packaged-byte catalog hashing,
synthetic per-entry digests and imports from the parked shared-contract folder.
Expected: zero active stale matches.

## Manual review scenarios

1. Reformat/reorder object keys and confirm the canonical digest is unchanged;
   change a duration or swap two levels and confirm integrity failure.
2. Add a third input field, omit a key or pass a non-uint32 seed; confirm
   `invalid-input` before lookup.
3. Resolve index 10 and confirm `level-not-found` with no substitute.
4. Run every level twice for each declared seed; confirm total draws equal
   `tripleCount + holeCount`, shuffle swaps equal `holeCount`, the final step is
   `0 <-> 0`, and assignments/queues/digests remain pinned.
5. Add reward/progression/route data to a pass; confirm exact output-shape
   rejection.
6. Change a failure from five to four tray commits or leave a reservation
   active; confirm terminal rejection.
7. Confirm exit and verify `cancelled` plus idempotent-cleanup facts with no
   normal output.

## Known limitations and out-of-scope work

- No runtime Base, Cocos scene, production Lab, resource import, Browser Preview
  capture or standalone build is produced.
- No Neutral shared-contract refreeze or cross-owner coherence result exists
  yet; parked WIP is neither validated nor revived.
- No solver/legal replay proves that all seeded boards are playable.
- No five-player × three-seed measured duration cohort exists.
- Candidate asset/audio runtime paths remain null; Resource Report and
  independent Chrome QC remain later work.
- Cocos contacts, plate physics, motion, simultaneous reservations, audio,
  responsive layout and game feel remain Stage 2/QC evidence work.
- The audited source-enum-to-visual-frame binding remains a Stage 2 runtime
  resource concern; this correction does not rename or reorder logical palette
  IDs.
- The schema and candidate JSON are intentionally unchanged because the
  corrected Gate 0 baseline already approved their exact bytes.

## Handoff and next gate

The stage commit is **pending orchestrator review**. This worker does not stage,
commit, complete the task, refresh context packs or activate Neutral. The
orchestrator must first route the coherent-deliverable framework-learning
checkpoint to the stable project agent, then accept this Base receipt and route
the stable Neutral owner. The next unopened gate is **Gate 1**, which remains
closed until the full Base → Neutral → Gearbox → finite-progression chain,
independent coherence evidence and explicit developer approval exist.

## Feedback 1.6 corrective review addendum

Review [FEEDBACK-1.6-CORRECTIVE.md](FEEDBACK-1.6-CORRECTIVE.md), then
`CocosBaseScenePorts.ts`, `CocosBaseRunDriver.ts`, the adapter/component
source-contract tests, and finally the catalog plus solver/replay tests.

The implementation must keep one runtime-only `TemporaryTrayBackdropRoot`,
with only `TemporaryTray` and `TrayHole:0..4` below `BoardRoot`. Board screws
retain `Plate -> Hole -> Screw`; flying/tray-settled screws and target boxes
remain in `HudRoot`; active result/exit overlays remain last. No serialized
scene edit is part of this corrective.

The production diagnostic checkpoint is available without default logging:

```js
globalThis.__GIAI_DO_VIT_BASE_LAB__.diagnostics().renderOrder
```

Expect three ordered background indices before the backdrop, then board, HUD
and any active overlay; five backdrop-parented slot rows; three HUD-parented
target-box controls; and `invariant=true`. This automated review is logic-only
and cannot claim subjective visual fidelity for incomplete reference coverage.

## Feedback 1.7 stale-screw replacement review

Review [FEEDBACK-1.7-CORRECTIVE.md](FEEDBACK-1.7-CORRECTIVE.md), then the
`animateReplacementTransition()` implementation in `CocosBaseScenePorts.ts`,
the pure ownership helpers in `CocosBaseRunDriver.ts`, and the F17 adapter plus
component source-contract checks.

Confirm the post-departure critical section has no `await` between:

1. exact-identity destination retirement;
2. old screw-node deactivation; and
3. the start of the replacement delay.

Hold replacement entry while forcing generic synchronization and confirm no
old target-box screw becomes active. Then review both terminal branches:

- success: all captured old mappings remain absent;
- failure: exact captured destination identities, positions and active states
  are restored, while unrelated/newer mappings are untouched.

Expected automated evidence is focused `4/4`, complete adapter/component
`33/33`, complete Base `84/84`, and solver/replay `3/3` with `30/30` configured
level/seed cases solved (`maximumExpanded=93`, `maximumBeam=1`). Runtime visual
approval still requires an independent Cocos preview/build smoke.
