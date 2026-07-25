# Stage 3 Gearbox Review Guide

## Objective

Verify the exact two-phase Gearbox flow on Cocos Creator 3.8.8: Preparation
authorizes one configured level and creates immutable `RunInput`; the
production Base adapter runs once; Post preserves factual `RunOutput`, then
invokes typed progression/save/event ports in order without owning retention
rules. The same APIs must remain runnable through GearboxLab. For Feedback 1.6,
every shipped cold boot, explicit Reset and component reconstruction must start
from display Level 1, while clearing Level 1 still unlocks and runs Level 2 in
the same session. For Feedback 1.9, no locked/completed callout may appear
before the first validated selector projection.
For Feedback 2.0, the Level-1 Previous button must also remain hidden from the
first renderable selector frame, while Next stays available and later
projections restore Previous for Levels 2–10.

## Review order

1. Gate evidence: `docs/quality/stage3-implement-selector-ui-and-cocos-gearbox-lab/rounds/02/VERIFICATION.md` and its logic/runtime/build artifacts.
2. Contracts and ownership: `docs/gearbox/PREPARATION.md`, `POST.md`, `DATA.md`,
   `FLOW.md`, and the neutral Base contracts under `assets/app/gameplay/config`.
3. Behavior: `assets/app/gameplay/gearbox` and the production bridge/Lab
   components under `assets/app/gameplay/presentation` and
   `extensions/gearbox-lab`.
4. Feedback 1.6 behavior: `assets/app/gearbox/lab/GearboxLabController.ts`,
   `assets/app/gearbox/lab/CocosGearboxLabComponent.ts` and
   `extensions/gearbox-lab/dist/panels/default/index.js`; confirm their one
   shared Level-1 default and fresh controller replacement.
5. Tests and producer trace:
   `test/gearbox/stage3/cocos-gearbox-lab-controller.test.ts`,
   `test/gearbox/stage3/cocos-gearbox-lab-source-contract.test.ts` and
   `docs/evidence/gearbox/selector-ui/feedback-1.6-start-level-one`.
6. Feedback 1.9 evidence:
   `docs/evidence/gearbox/selector-ui/feedback-1.9-cold-boot-callout-flash`;
   confirm both serialized callouts are inactive and the synchronous pending
   initializer precedes selector visibility and async initialization.
7. Feedback 2.0 evidence:
   `docs/evidence/gearbox/selector-ui/feedback-2.0-level-one-previous-button`;
   confirm serialized Previous is inactive, serialized Next remains active,
   pending initialization hides Previous, and validated projections own both
   navigation nodes thereafter.
8. Independent QC: inspect the current Feedback logic/runtime/build round;
   producer evidence must not substitute for QC-owned Cocos/runtime/build
   artifacts.
9. Next-stage boundary: Stage 4 remains unopened until explicit Gate 3
   approval; no production persistence or reward ownership is introduced here.

## Required verification

```powershell
node tools/run-typescript.mjs --test --test-isolation=none test/gearbox/stage3/*.test.ts
node tools/run-typescript.mjs --test --test-isolation=none test/integration/stage5/*.test.ts test/retention/level-progression/stage1/*.test.ts test/retention/level-progression/stage4/*.test.ts
node tools/agent-workspace.mjs validate --project . --full
node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .
node tools/project-framework-learning.mjs validate --project . --checkpoint gate-3
```

Expected current producer results are 30/30 Stage 3 and 21/21 relevant
integration/retention tests passing. Independent QC must additionally prove a
fresh Web Mobile boot emits `GIAI_DO_VIT_BASE_LAB_READY` and
`GIAI_DO_VIT_GEARBOX_LAB:READY` at selected index `0` with no fresh runtime
error, pre-ready state-callout activation or pre-ready Previous-button
activation. QC is logic-only: screenshots and visual PASS claims are out of
scope.

## Risks and limitations

The Cocos Skills build message is unavailable in the supplied extension; the
verified CLI build is therefore recorded as the build evidence. The injected
save port is a Lab/fake trace seam only. Stage 4 retention, durable
persistence, rewards, responsive polish and visual comparison remain outside
this gate. Feedback 1.6 deliberately overrides the reference's observed
highest-unlocked startup only for the shipped fresh Lab session; it does not
erase progression inside a session or mutate the production persistence
contract.

## Snapshot and next gate

The Stage 3 fix is committed at the exact commit recorded by the QC round-2
report. An exact-commit snapshot must be generated from that clean commit.
The next unopened gate is Gate 3; do not open Stage 4 from this guide.
