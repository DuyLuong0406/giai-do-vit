# Feedback 1.2 Base Layer review guide

## Objective and expected end state

Review the corrective Base Layer slice as a receiver-safe, deterministic and
buildable Cocos implementation. Expected state: the producer task is complete,
logic-only QC is `passed`, all ten levels preserve their typed Base/Gearbox
flow, and the standalone Web Mobile build boots from `GearboxLab.scene`.

## Critical decisions and risks

- Exit confirmation is invoked on its concrete presentation receiver so
  `this` is preserved; cancel and confirmed-exit remain distinct outcomes.
- Supplied result VFX loads in deterministic key order, runs only on victory
  and tears down every child timeline.
- The isolated build includes current tracked and untracked corrective assets.
  Creator CLI exit code `36` is accepted only with a completion marker, zero
  fatal errors and a complete audited artifact.
- QC mode is logic-only. Visual fidelity remains developer-confirmed and is
  not implied by this PASS.

## Ordered review path

1. **Gate evidence:** read
   [VERIFICATION.md](./VERIFICATION.md), then
   [OBJECTIVE-BUILD-AND-BOOT.txt](./OBJECTIVE-BUILD-AND-BOOT.txt),
   [logic/test-output.txt](./logic/test-output.txt) and
   [runtime/runtime-trace.json](./runtime/runtime-trace.json). Confirm three
   independent evidence buckets and zero open findings.
2. **Contracts and data ownership:** review
   `assets/app/gameplay/presentation/CocosBaseScenePorts.ts` and
   `assets/app/gameplay/presentation/CocosBaseRunDriver.ts`. Confirm the typed
   presentation/run boundary, receiver-safe exit request and unchanged Base
   result ownership.
3. **Behavior and implementation:** review
   `assets/app/gameplay/presentation/CocosBaseLayerComponent.ts`,
   `assets/app/gameplay/lab/BaseLayerLab.scene` and
   `assets/app/gameplay/resources/feedback/`. Confirm responsive projection,
   native motion lifecycle, terminal resources and deterministic one-shot VFX.
4. **Tests:** review
   `test/base-layer/stage2/cocos-adapters.test.ts`,
   `test/base-layer/stage2/cocos-components.test.ts` and
   `test/gearbox/stage3/cocos-gearbox-lab-source-contract.test.ts`. Confirm
   they exercise production paths, including the concrete exit receiver and
   exact VFX contract.
5. **Next decision:** perform the developer-owned visual confirmation on the
   final Web build, then let the orchestrator create the project snapshot and
   commit.

## Verification

Run from the project root:

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts test/gearbox/stage3/*.test.ts
npm.cmd run example
npm.cmd run test:game-art
node tools/agent-workspace.mjs validate --project . --full --json
```

Expected results: 83/83 focused tests pass; the example reports score 100,
target reached, three actions and 250 soft coins; 13/13 game-art tests pass;
workspace validation returns `valid: true` with zero errors and warnings.

Runtime check: on the exact Cocos Creator 3.8.8 project, call Cocos Skills
`/health`, then authenticated `debug_get_errors(limit=500)`; expect project
`giai-do-vit` and zero errors. In the in-app Browser, boot the final artifact,
enter and exit playable levels 1-6, then confirm levels 7-10 stay locked and
emit no challenge request.

## Limitations, exclusions and status

- Known limitation: no screenshot, visual fidelity, typography, animation-feel
  or pixel-parity PASS exists; developer visual confirmation is still required.
- Generated Cocos caches (`library`, `temp`, `local`), copied framework/vendor
  sources and minified build internals do not need deep review. Verify the
  recorded build digest and entry/settings facts instead.
- Stage commit: **8467d3d500e8fddb11e1bca64015e3bb1e04e6d4**.
- Status: Feedback 1.2 Base producer task complete; logic-only QC passed with
  zero findings. Next gate is the separate developer visual confirmation; this
  guide does not open a later project gate.
