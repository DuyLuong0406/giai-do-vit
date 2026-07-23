# Giai Do Vit - closed Stage 1 Gate 1 freeze record

## Current state

Stage 1 is closed and frozen at commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. Independent cycle-2 QC passed
the exact public freeze, and the developer approved Gate 1 with the sentence
`Phê duyệt Gate 1, bắt đầu Stage 2`; see
[`GATE-1-APPROVAL-20260721.md`](GATE-1-APPROVAL-20260721.md).

The pre-decision sections below preserve the truthful Stage 1 freeze sequence.
They are historical evidence, not current gate state. Current Stage 2 work is
owned by [`STAGE-2-PLAN.md`](STAGE-2-PLAN.md). The frozen catalog still reports
`runtimeApproved=false` until Stage 2 produces an independently accepted
production replacement.

| Boundary | State |
| --- | --- |
| Base inclusive shuffle correction | completed/current; `needsRevalidation=false` |
| Neutral run/catalog revalidation | completed/current; `needsRevalidation=false` |
| Project selector-authority revalidation | completed/current; `needsRevalidation=false` |
| Session progression contract | completed/current; `needsRevalidation=false` |
| Gearbox selector/Post revalidation | completed/current; `needsRevalidation=false` |
| QC cycle 1 | historical `FIX_REQUIRED`; semantics/tests PASS; findings later resolved |
| Final Project candidate | frozen at the approved Stage 1 commit |
| Final independent QC | cycle 2 **PASS 6/6; FIX_REQUIRED 0** |
| Gate 1 | **APPROVED** |
| Stage 2 | **OPEN FOR BASE LAYER AND QC PREFLIGHT ONLY** |

The immutable product decision remains
[`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md).
This freeze does not rewrite that decision or any earlier receipt.

## Exact current authority chain

The six direct dependencies of task `stage1-freeze-final-gate1-candidate` are
all completed and current-ready:

| Owner/evidence | Task manifest SHA-256 | Receipt/report SHA-256 |
| --- | --- | --- |
| Base `stage1-correct-base-shuffle-draw-source-parity` | `ff1a10906835965d4e805a649702173d462143512a777e0edf4237ff341ae449` | `c5eaf1d49f29a9976375ee6c344103f47a78353c494eb3ed869f52184cb1fa1f` |
| Neutral `stage1-revalidate-neutral-run-after-base-shuffle-parity` | `4bf1c1a0e011972c5c6840080c9dfa3c24e4a4740efc04845ad81773798e06e9` | `23584106a1f1e01a536e6959cc73f1d237c0fb5d570a4a457697707a566f1837` |
| Project `stage1-prepare-gate1-candidate` | `97676bb360036cfcc4e9134c9b2a5f894b2518ae12437d9b550ce7beceb09378` | `c2f61a0dfb890d2e61384845fc0f4fe82ffbfeacdfb91ad4fb3c30cf0455095c` |
| Gearbox `stage1-revalidate-gearbox-after-base-shuffle-parity` | `b028a4c4d1eb47f1f2120bd37e34c2e7e4853326edcc257e6b8288214976317f` | `f8d34599f464f3899ef422c2bb0eb15c984d60f14c5e511ef2deb5fe239b9a2e` |
| Session progression `stage1-refreeze-session-level-progression-from-selector-evidence` | `d827f686f4082d810c8192aea4d6bb1264e31a050b6e0a7d693a1f784dc19aa5` | `ea21d5413f961faf173d76af536dcbca2eb029223aeb9095b3b9a14e0b8cbc3d` |
| QC cycle 1 `stage1-audit-headless-gate1-coherence` | `04d00f983696664721503cff4c583b4f581644dbb29be53feb70c64bb701ed14` | report `9950cb9fd758bd17803a2be58885a330649e6b92371c46d916728c20144dc9ca`; receipt `adb76b064f83a67e9cbb95ffe56493050f09f8dc7f4a9ad32b21b526c887ca1a` |

Every manifest above has `needsRevalidation=false`. Older completed tasks that
still carry historical/superseded revalidation flags are not direct or current
authority for this candidate and are not silently promoted.

Cycle 1 remains immutable `FIX_REQUIRED`: it found `QC-S1-CTRL-001..003`.
Later stable-owner receipts resolve Neutral `001`, Project `002` and Gearbox
`003`; this freeze records the corrected chain without changing the old report.

## Frozen headless behavior

- Catalog availability is exact for indices `0..9`; no modulo, clamp,
  projection, source repeat formula or generated fallback creates another
  entry.
- Base remains independently executable with exactly
  `{ levelIndex, randomSeed }` and factual output or typed no-output errors.
- Base construction consumes the source-inclusive shuffle range `N-1..0`, one
  draw/swap per hole, with terminal `0 -> 0` and total draws
  `tripleCount + holeCount`; assignments and target queues remain unchanged.
- Preparation owns selector browse, selected label, preview, Challenge state
  and the final same-index query immediately before Base.
- Locked and invalid final states call Base zero times. Playable and
  completed/replayable states call Base once only after the final query.
- The session progression feature alone owns private state and serializes
  transitions. Current `0..8` advances one configured entry, current `9`
  completes the catalog, completed replay never advances and index `10` is
  never created.
- Post alone calls `recordPassedLevel(runId, levelIndex)`, exactly once for a
  canonical factual pass. Failure, cancellation, Base error, invalid output or
  forged/mismatched envelope calls it zero times.
- `runId` is correlation only. Persistence, a durable ledger, migration,
  reward/economy and `X2` grant behavior remain deferred.

## Final freeze verification

Run from the game Git root with `COCOS_TYPESCRIPT_RUNTIME=native`, then `tsx`:

```powershell
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\*.test.ts
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
```

Required and frozen result per runtime: Base `11/11`, Neutral `18/18`, session
progression `8/8`, Gearbox `10/10`; total `47/47`, zero failed/skipped. Also:

```powershell
npm.cmd run example
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\project-framework-learning.mjs validate --project . --checkpoint stage1-final-gate1-candidate-awaiting-qc-20260721
node tools\agent-workspace.mjs validate --project . --full --json
git -c core.safecrlf=false diff --check -- docs/README.md docs/project
```

The final freeze also requires UTF-8 decoding, local Markdown links, the six
new acceptance IDs, dependency status/hash and exact eight-file output-hash
audits to pass.

## Stage 2 handoff boundary

Read-only preparation reports no important missing Base art or geometry. The
following exact source facts are preserved for later Stage 2 Base/QC work:

- runtime visual mapping: `0 -> pink`, `1 -> yellow`, `2 -> orange`,
  `3 -> green`, `4 -> brown`;
- `Customs8` root `x=-26`;
- visible window inclusive `top..top-3`, therefore up to four layer indices;
- dynamic window inclusive `top..top-1`, therefore up to two layer indices;
- read-only conservative solver witnesses: `30/30`.

These are approved Stage 2 inputs, not accepted outputs. Production
solver/replay artifacts, runtime replay loading, game-owned resource packaging,
Cocos scenes/prefabs, the dockable Base Lab and task-specific player-visible QC
remain Stage 2 obligations. The Base producer stays blocked until the
orchestrator grants exact `extensions/base-layer-lab` ownership and independent
QC preflight `qc-stage2-base-layer-ten-levels` passes.

## Historical freeze and handoff sequence

1. Project freezes exactly the eight declared public documentation outputs and
   publishes their SHA-256 values to the orchestrator.
2. The Project task remains active. No final Project receipt is written before
   independent QC, and no public Project output changes after the freeze.
3. Stable quality control audits the exact hashes and writes only
   `docs/quality/stage1-headless-gate1-coherence-cycle2/REPORT.md` plus its
   private QC evidence.
4. A `FIX_REQUIRED` result returns each finding to its stable owner. A `PASS`
   result makes the unchanged candidate ready to present for an explicit
   developer Gate 1 decision.
5. After QC PASS hashes are supplied, Project may write its private final
   receipt only; the frozen public files remain unchanged.

Those five steps completed without rewriting frozen evidence. The explicit
developer sentence, not any test or task completion, approved Gate 1. The next
unopened gate is **Gate 2**; current execution follows `STAGE-2-PLAN.md`.
