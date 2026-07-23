# S1-NC-CONFIG-DRIVEN-DRIFT

## Failure

The completed neutral task `stage1-correct-neutral-output-accounting` is no
longer valid against the developer-approved replacement Gate 0 baseline at
commit `e5a2543e94b8f0280d21ae821a60a69c37292784`.

The historical contract in `assets/app/contracts/base-run.ts` still exposes:

- the source-only `Customs1..8` layout domain;
- `resolvedLayoutId` rather than the exact configured level/catalog identity;
- fixed five-color `remainingByColor` accounting;
- source target-box and temporary-tray counters;
- `passed/all-screws-cleared` and `failed/temporary-tray-full` terminal reasons.

The approved ten-level Base baseline instead requires exact catalog lookup for
indices `0..9`, explicit `level-01..level-10` identities, dynamic configured
palette accounting, ordered phase facts, settled five-position rack failure,
and typed lookup/validation/integrity errors. Indices `10` and `51` must be
reported as not configured; no modulo, default, generated, screenshot, OCR,
scene-capture, or prior-output fallback is allowed.

## Evidence

- `docs/project/GATE-0-APPROVAL-20260720.md`
- `docs/project/STAGE-1-PLAN.md`
- `docs/base-layer/INPUT-OUTPUT.md`
- `docs/base-layer/LEVEL-CONFIG.md`
- `docs/base-layer/config/level-catalog.proposed.json`
- `assets/app/gameplay/contracts/level-catalog.ts`
- `.agent-work/requests/stage1-config-driven-run-contract-20260720.json`
- `assets/app/contracts/base-run.ts`
- `docs/contracts/STAGE-1-CONTRACTS.md`
- `test/contracts/stage1-contracts.test.ts`

## Required correction

Preserve the historical completed task as invalidated and route the accepted
Base request to the stable `neutral-contracts-agent`. Replace the stale public
surface without compatibility aliases, keep RunInput exactly
`{ levelIndex, randomSeed }`, expose only neutral catalog identity/availability,
and validate a factual immutable RunOutput with exact conservation and terminal
invariants. Revalidate the completed-run envelope and game-local typed Base
error boundary. Do not edit the pinned game-kit snapshot.

## Scope and gate effect

This is a headless Stage 1 contract correction. It opens no Stage 2 runtime,
gameplay, reward, economy, energy, shop, map, result-presentation, navigation,
or player-visible QC work. Gate 1 remains unopened until all downstream owners
are revalidated and the independent coherence audit passes.
