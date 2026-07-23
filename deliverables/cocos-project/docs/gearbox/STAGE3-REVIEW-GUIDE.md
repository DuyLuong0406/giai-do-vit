# Stage 3 Gearbox Review Guide

## Objective

Verify the exact two-phase Gearbox flow on Cocos Creator 3.8.8: Preparation
authorizes one configured level and creates immutable `RunInput`; the
production Base adapter runs once; Post preserves factual `RunOutput`, then
invokes typed progression/save/event ports in order without owning retention
rules. The same APIs must remain runnable through GearboxLab.

## Review order

1. Gate evidence: `docs/quality/stage3-implement-selector-ui-and-cocos-gearbox-lab/rounds/02/VERIFICATION.md` and its logic/runtime/build artifacts.
2. Contracts and ownership: `docs/gearbox/PREPARATION.md`, `POST.md`, `DATA.md`,
   `FLOW.md`, and the neutral Base contracts under `assets/app/gameplay/config`.
3. Behavior: `assets/app/gameplay/gearbox` and the production bridge/Lab
   components under `assets/app/gameplay/presentation` and
   `extensions/gearbox-lab`.
4. Tests and traces: `test/gearbox/stage3/*.test.ts` plus the round-2 trace.
5. Next-stage boundary: Stage 4 remains unopened until explicit Gate 3
   approval; no production persistence or reward ownership is introduced here.

## Required verification

```powershell
node tools/run-typescript.mjs --test test/gearbox/stage3/*.test.ts
node tools/agent-workspace.mjs validate --project . --full
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/project-framework-learning.mjs validate --project . --checkpoint gate-3
```

Expected results are 26/26 Stage 3 tests passing, workspace/layered-doc/
framework-learning validators passing, and a fresh Web Mobile boot that emits
`GIAI_DO_VIT_BASE_LAB_READY` and `GIAI_DO_VIT_GEARBOX_LAB:READY` with no fresh
runtime error. QC is logic-only: screenshots and visual PASS claims are out
of scope.

## Risks and limitations

The Cocos Skills build message is unavailable in the supplied extension; the
verified CLI build is therefore recorded as the build evidence. The injected
save port is a Lab/fake trace seam only. Stage 4 retention, durable
persistence, rewards, responsive polish and visual comparison remain outside
this gate.

## Snapshot and next gate

The Stage 3 fix is committed at the exact commit recorded by the QC round-2
report. An exact-commit snapshot must be generated from that clean commit.
The next unopened gate is Gate 3; do not open Stage 4 from this guide.
