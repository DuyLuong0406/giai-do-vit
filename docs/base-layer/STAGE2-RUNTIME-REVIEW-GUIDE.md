# Stage 2 Base runtime — Review Guide (logic smoke passed; Gate 2 pending)

## Objective and expected end state

Review the independently runnable, config-driven Base Layer for all ten configured
levels. The final 2026-07-22 15:02 Web Mobile build boots and passes the approved
logic-only browser smoke. Source tests and the Cocos compiler pass. This guide
does not claim visual acceptance, QC PASS, task completion or Gate 2 approval.

## Critical decisions and risks

- `levelIndex` and `randomSeed` are the complete immutable run input. Boards,
  tutorial roots and resources resolve from approved config, never prior output.
- The `base-runtime` Asset Bundle loads 22 SpriteFrames, five AudioClips and two
  JsonAssets, then verifies the exact 29-artifact closure fail-closed.
- Non-array iterables are materialized with `Array.from` so the Cocos web
  downlevel transform cannot collapse Set or Map iterators into one element.
- The reference bundle config and eight unique source layouts use narrow,
  fail-closed serializers. They restore approved source property order and exact
  bytes without changing values, array order, activation digests or level data.
- Levels 9 and 10 reuse layouts 3 and 4 through explicit catalog entries.
- The keyboard Lab delegates only to production selection, run and cancellation
  APIs. It does not fabricate gameplay output.

## Factual browser logic evidence

The final Web Mobile build produced this logic-only result:

- Boot trace: `loading → ready → running`.
- No `GIAI_DO_VIT_BASE_LAB_ERROR` marker and no console error.
- One physical canvas tap on level 1 left the run in `running` with no error.
- Auto-start cancellation emitted `cancelling → ready`.
- Levels 1–10 each emitted `SELECTION`, `RUN`, `running`, `CANCEL_REQUEST`, then
  `COMPLETION ok=false errorCode=cancelled` through the typed Base boundary.
- Aggregate production-harness result: `PASS 10/10`.

No screenshot was captured and no visual comparison was performed. That is
intentional under the approved logic-only QC mode and is not visual acceptance.

## Ordered review path

1. This guide — confirm the runtime result and the explicit Gate/QC non-claims.
2. [Runtime receipt](../../.agent-work/layers/base-layer/receipts/stage2-implement-base-layer-ten-levels-20260722.json)
   — review correction history and the exact browser trace.
3. [Runtime config](../../assets/app/gameplay/config/runtime-config.ts) — review
   ten-level activation, integrity checks and narrow serializers.
4. [Component](../../assets/app/gameplay/presentation/CocosBaseLayerComponent.ts)
   and [run driver](../../assets/app/gameplay/presentation/CocosBaseRunDriver.ts)
   — review bundle loading, production composition and typed cleanup.
5. [Scene ports](../../assets/app/gameplay/presentation/CocosBaseScenePorts.ts)
   and [Lab component](../../assets/app/gameplay/lab/BaseLayerLabComponent.ts) —
   review player input projection and production-only Lab delegation.
6. [Stage 2 tests](../../test/base-layer/stage2) — review config, adapter,
   resource, domain, solver/replay and serialization regressions.

## Verification

Run from the game Git root:

```powershell
node tools/run-typescript.mjs --test test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
node tools/run-typescript.mjs --test test/base-layer/stage2/cocos-components.test.ts test/base-layer/stage2/runtime-config.test.ts test/base-layer/stage2/cocos-import-contract.test.ts
```

Expected results:

- Full Base suite: `62/62`.
- Solver/replay: `30/30`, `maximumExpanded=93`, `maximumBeam=1`.
- Focused layout/config/activation/import suite: `16/16`.
- Cocos Creator 3.8.8 TypeScript compiler: no Base errors with ES2022/DOM.
- Browser production harness: `PASS 10/10`, with zero Base/console errors.

## Known limitations and next boundary

- Browser runs were cancelled through the typed production boundary; ten full
  browser board clears were not used as evidence. Deterministic completion is
  covered by the 30-case solver/replay matrix and production driver tests.
- Visual fidelity and screenshots are outside the approved logic-only QC rule.
- Gate 2 remains unopened until explicit developer approval. The stable Base
  writer does not stage, commit, complete the task or self-approve the gate.
- After approval, the orchestrator must repin affected context packs, close the
  Base task and create the requested independent project snapshot.
