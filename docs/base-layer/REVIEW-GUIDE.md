# Review Guide — Stage 1 config-driven Base contract

## Objective and expected end state

Confirm that Base has consumed the completed Neutral replacement and is
`FIX_READY` for independent Stage 1 audit. The expected end state is:

- exactly ten approved catalog entries resolve with exact packaged-byte
  catalog and level-definition integrity;
- Base reuses Neutral catalog identities, digest brands and error shapes rather
  than declaring parallel authorities;
- a verified catalog, matching immutable snapshot identity and seeded start
  facts create one canonical output-validation context before interaction;
- terminal output is bound to all nine identity fields, configured phase count,
  palette order/IDs and seeded totals;
- success is exactly frozen `{ output, outputValidationContext }`, and the same
  context validates an exact five-key completed envelope without being embedded
  in input, output or envelope;
- preliminary history is preserved and a current final Base receipt records the
  consumed Neutral receipt and current hashes;
- Gate 1, Stage 2 runtime, solver/legal replay and player-visible QC remain
  unopened.

This review does not approve a Cocos implementation, solvability, visual
fidelity, game feel or balance.

## Critical decisions and risks

1. The source has eight layouts while the approved product catalog has ten
   explicit entries. Levels 9/10 deliberately reuse `Customs2`/`Customs3`; no
   runtime modulo/default/generated entry is permitted.
2. Catalog `1.0.1-gate0-approved` uses per-phase complete-triple inventories and
   one stream continued in configured phase order. Triple-count compatibility
   is not an action-order solver certificate.
3. Exact manifest and level-resource bytes are hashed independently before
   parsing. Mutation or newline drift fails before interaction.
4. `createLevelCatalogContract()` also obtains the canonical Neutral summary.
   Structural Base catalog clones cannot resolve or authorize a context.
5. `createRunOutputValidationContextFromSnapshot()` checks the approved private
   status plus the nine cross-layer identity fields, then canonicalizes only
   phase count and ordered palette totals captured from the seeded frozen start
   state. It never derives totals from terminal output and leaks no geometry.
6. Neutral context errors are mapped to Base `invalid-level-config` with
   invariant/path/cause. Base aliases Neutral error interfaces and does not
   expose `invalid-run-output-validation-context` from `run()`.
7. The context is validation evidence, not a new input/output field. Only the
   canonical two-key Base success wrapper carries it; the completed envelope
   retains exactly five keys.
8. Result reactions, `+50`, coins, map, energy, shop, progression and navigation
   remain outside Base and unauthorized unless their stable owners approve them.

## Ordered review path

Review decision-bearing files in this order, which intentionally differs from
implementation order:

1. [ACCEPTANCE.md](ACCEPTANCE.md) — confirm all `BL-*` statuses, current
   12-test/20-test evidence, `FIX_READY` disposition and deferred runtime/QC.
2. [INPUT-OUTPUT.md](INPUT-OUTPUT.md) and [DATA.md](DATA.md) — confirm exact
   RunInput, frozen-start authority, nine-field identity, context isolation,
   factual output and typed pre-interaction errors.
3. [Base catalog contract](../../assets/app/gameplay/contracts/level-catalog.ts)
   — confirm Neutral imports/re-exports, exact manifest/resource validation,
   canonical-summary proof, exact lookup and the Base-to-Neutral context bridge.
4. [TECH.md](TECH.md), [LEVEL-CONFIG.md](LEVEL-CONFIG.md) and
   [LEVEL-CATALOG.md](LEVEL-CATALOG.md) — confirm packaged-resource boundary,
   deterministic phase-local construction and exact ten-level data.
5. [focused Base test](../../test/base-layer/stage1/level-catalog-contract.test.ts)
   — confirm the original eight cases remain plus four bridge cases: Level 1
   seed 0 `0/3/0/0/0`; Level 3 seed 0 two phases, 57 screws and
   `15/24/12/6/0`; mismatch rejections; exact wrapper/envelope isolation.
6. [Neutral contract documentation](../contracts/STAGE-1-CONTRACTS.md),
   [Neutral test](../../test/contracts/stage1-contracts.test.ts) and
   [Neutral receipt](../../.agent-work/layers/neutral-contracts/receipts/stage1-replace-config-driven-neutral-run-contract-20260720.json)
   — confirm Base consumes the current 20-test canonical context/wrapper surface
   without editing it.
7. [LAB.md](LAB.md) and this guide — confirm future production-API scenarios,
   evidence capture and the unopened next stage.
8. The preserved preliminary receipt and current final receipt under
   `.agent-work/layers/base-layer/receipts/` — confirm history was not rewritten,
   hashes are current and no lifecycle/gate/commit action is claimed.

Generated Cocos caches, raw reference packages and vendor/engine bundles do not
need deep review and must remain unchanged.

## Verification

Run from the game Git root:

```powershell
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
npm.cmd run example
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --full --json
```

Expected results:

- Neutral: `20 passed`, `0 failed`;
- Base: `12 passed`, `0 failed`;
- catalog: `valid=true`, AJV 2020-12 PASS, approved version/status, digest
  `db31f8a709fa71877686700040f7e48846bfb476d75b79d0fa189bb7e45ee255`,
  10 levels, 13 phases, 1,800 seconds and 1,521 semantic assertions;
- example: successful game-local vertical-slice fixture;
- layered docs: PASS;
- full workspace: `valid=true`, zero errors; active-output repin warnings may
  remain until the orchestrator reviews/completes the active task.

Also run:

```powershell
git diff --check -- docs/base-layer assets/app/gameplay test/base-layer .agent-work/layers/base-layer
```

Expected: no whitespace errors; working-copy line-ending notices are
informational.

Manual checks:

1. Compare the Base resolved identity to Neutral context `resolvedLevel` and
   confirm exactly nine fields/digests match; private `status` does not cross.
2. Confirm Level 1/3 seed-0 totals match the values above and were calculated
   before output exists.
3. Corrupt catalog/definition digest, phase count, palette membership/order or
   total and confirm failure before a wrapper/envelope is accepted.
4. Inspect input, output, context, wrapper and envelope keys; confirm geometry/
   definition are absent and context appears only in the two-key wrapper.
5. Confirm errors, cancellation and runtime faults cannot form normal output or
   a completed envelope.

## Known limitations and out-of-scope work

- No Base runtime, Cocos scene, implemented Lab, solver/legal replay, Browser
  Preview capture, Chrome comparison or standalone build is produced here.
- Target-only rack/HUD/lock/phase-dot resources, font/copy, actual landscape
  viewport and Levels 6–10 board targets remain future resource/QC blockers.
- Cocos 2-to-3 physics, collision ordering, transfer easing, simultaneous input,
  audio mix, performance and measured player-duration evidence remain Stage 2.
- Gearbox and finite ten-level progression still require their own stable-owner
  revalidation. Economy/energy/shop/result/map decisions remain pending.
- Private scratch validators are evidence helpers and cannot be imported by the
  shipping runtime.

## History, stage commit and next gate

Historical Gate 0 commit `9792254`, unapproved Stage 1 proposal commit
`203bda5` and the preliminary Base receipt remain immutable audit history. This
worker stages or commits nothing and does not complete task lifecycle.

Next unopened project gate: **Gate 1**. Stage 2 Base implementation may not
activate until all Stage 1 owners pass independent coherence review and the
developer explicitly approves Gate 1.
