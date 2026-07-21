# Giai Do Vit - Gate 1 approval and Stage 2 opening Review Guide

## Objective and expected end state

Review task `stage1-record-gate1-approval-and-open-stage2`. A correct review
ends with Gate 1 **APPROVED** against exact Stage 1 commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`, Stage 2 Base Layer/QC preflight
**OPEN**, and the Base producer still inactive until its Lab scope and machine
quality preflight pass. Gate 2 and Gearbox/retention/Integration implementation
remain **CLOSED**.

## Critical decisions and risks

1. The exact developer sentence is `Phê duyệt Gate 1, bắt đầu Stage 2`.
   Approval applies to the frozen Stage 1 commit and its bound cycle-2 QC PASS,
   not to future runtime output.
2. `GATE-1-CANDIDATE-20260721.md`, the cycle-2 QC report/receipt and Project
   freeze receipt must remain byte-exact. Current-state documents may change
   because the approved historical bytes are preserved at the commit.
3. Base requires a project-owned dockable Lab, but current Base scope omits
   `extensions/base-layer-lab`. No producer activation is valid before the
   orchestrator grants that exact scope.
4. Global Cocos project/Browser Preview/web-build settings do not exist in the
   current source tree and are outside all layer scopes. They belong to a later
   narrow Integration/project-setup task, never to Base by inference.
5. Stable QC must pass Target Output/Resource preflight for
   `qc-stage2-base-layer-ten-levels` before player-visible implementation.
6. Headless `47/47` and cycle-2 QC PASS do not establish resource readiness,
   Cocos runtime correctness, visual fidelity, game feel, balance or web build.
7. Stage 2 must produce and smoke-test a Base-only ten-level Browser
   Preview/web build artifact for QC. It must not be confused with final
   full-game `deliverables/web-standalone.zip`, which remains closed.

## Ordered review path

1. [`GATE-1-APPROVAL-20260721.md`](GATE-1-APPROVAL-20260721.md) — confirm the
   exact decision, commit, eight frozen hashes, three evidence hashes and
   strict opening boundary.
2. [`GATE-1-CANDIDATE-20260721.md`](GATE-1-CANDIDATE-20260721.md), [cycle-2 QC
   report](../quality/stage1-headless-gate1-coherence-cycle2/REPORT.md), QC
   receipt and Project freeze receipt — confirm byte identity and PASS meaning.
3. [`ACCEPTANCE.md`](ACCEPTANCE.md), [`SCOPE.md`](SCOPE.md) and
   [`ARCHITECTURE.md`](ARCHITECTURE.md) — confirm the five transition
   acceptance IDs, owners, Base-only opening and closed later layers.
4. [`STAGE-2-PLAN.md`](STAGE-2-PLAN.md) — confirm the pre-activation controls,
   six ordered flow slices, immutable Stage 2 facts and Gate 2 criteria.
5. [`.agent-work/workspace.json`](../../.agent-work/workspace.json) and the
   active Project task — confirm the observed Lab/settings gap is recorded but
   this Project task did not self-expand scopes or activate Base.
6. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml) — confirm
   checkpoint `gate-1-approved-stage2-open-20260721` records `FW-CAP-004`, zero
   actions/requests and no framework mutation authority.
7. [Documentation index](../README.md) — confirm the current review order leads
   from the approval to Stage 2 planning and preserves historical evidence.

Generated context packs, vendor/game-kit files and Cocos caches do not need
deep review. No producer/QC-owned artifact should appear in this task's diff.

## Verification commands and expected results

Run from `D:\workspace\cocos-games\giai-do-vit`.

For `COCOS_TYPESCRIPT_RUNTIME=native`, then `tsx`:

```powershell
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\*.test.ts
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
```

Expected per runtime: Base `11/11`, Neutral `18/18`, session `8/8`, Gearbox
`10/10`; total `47/47`, failed `0`, skipped `0`.

```powershell
npm.cmd run example
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-1-approved-stage2-open-20260721
node tools\agent-workspace.mjs validate --project . --full --json
git -c core.safecrlf=false diff --check -- docs/README.md docs/project .agent-work/layers/project
```

Expected: example PASS; layered docs validate one retention feature; learning
finds the named checkpoint and `FW-CAP-004` with zero actions; workspace is
`valid=true` with zero errors; scoped diff has no whitespace errors.

Also require strict UTF-8/no-BOM/no-mojibake and zero missing local Markdown
links for changed public docs; each of the five transition acceptance IDs
appears exactly once in `ACCEPTANCE.md`; and exact preservation audits pass for:

- candidate: 8101 bytes,
  `1037ea6e093e0f1f5d44ae2d43741805f94f6bc379ba7685c07e5ec748bf7572`;
- cycle-2 report: 13283 bytes,
  `5124ab6a4fa1d0d32805b13ff940b576ce1ee0d807e6aab6495176d31ee3e3cd`;
- QC receipt: 13781 bytes,
  `e20961a3e7f889a4c154407e689e81426876bf06350f34d2b8b75104239216e9`;
- Project freeze receipt: 13370 bytes,
  `7f818bf4093f02a953c9a5a3954a68f72a2d4af5061c1f0f20f5862b463eb364`.

## Manual boundary scenarios

1. Ask whether Gate 1 is approved: expect yes, only against the exact commit.
2. Ask to activate Base immediately: expect blocked until exact Lab scope and
   quality preflight pass.
3. Ask Base to edit global preview/build settings: expect an owner-routed
   Integration/project-setup task, not a Base write.
4. Ask to begin Gearbox, retention, rewards, persistence or platform work:
   expect closed.
5. Treat `30/30` solver witnesses or "no important missing art" as runtime QC:
   expect rejection; production replay/resources/player-visible PASS remain due.

## Known limitations and handoff

- No Stage 2 Target Output Pack, Resource Report or machine quality PASS exists
  yet.
- Exact Base Lab extension scope is not yet installed.
- No Cocos project/settings/build source, scene, Browser Preview capture,
  Google Chrome comparison or Base-only web build artifact exists yet; final
  full-game `deliverables/web-standalone.zip` remains a later gate deliverable.
- No framework request/mutation, Git stage/commit/push or later-gate approval is
  authorized.

Project worker disposition: transition docs and private receipt are prepared
while the task remains active for orchestrator audit/completion. Next control
owners: orchestrator for scope/task lifecycle, then stable QC for preflight.
Next unopened gate: **Gate 2**.
