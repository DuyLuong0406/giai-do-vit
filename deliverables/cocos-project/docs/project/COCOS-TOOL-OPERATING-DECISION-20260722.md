# Giai Do Vit - Cocos tool operating decision

## Decision

This is the durable developer-authored operating rule for all future and
resumed tasks in this project, effective `2026-07-22`.

| Concern | Required behavior |
| --- | --- |
| Cocos project identity | Before any Cocos mutation, use the project-pinned Cocos Skills REST `/health` endpoint and require the exact `giai-do-vit` project identity. |
| Scene, node and component work | Use Cocos Skills REST. Do not hand-edit serialized `.scene` or `.prefab` data. |
| Asset and import work | Use Cocos Skills REST asset/import operations. Do not invent UUIDs or hand-author Cocos metadata as a fallback. |
| Console and build work | Use Cocos Skills REST console/build operations and preserve objective command/result evidence. |
| Web runtime inspection | Use the Codex in-app Browser for objective boot, input, route, console/runtime-error and machine-readable state checks. |
| Screenshot QC | Prohibited for Codex. Browser screenshots are not captured or submitted as QC evidence. |
| Subjective review | Codex does not turn visual/game-feel/balance judgment into QC evidence; the producer still implements and checks visual fidelity, while the developer only performs final confirmation. |
| Computer Use | Disabled unless the developer explicitly re-enables it for one named action. Authorization expires after that action. |
| Missing Cocos Skills API | First compose supported Cocos Skills REST operations (including asset creation/import plus scene/node/component wiring). Do not delegate editor execution to the developer or bypass the API by hand-editing scene serialization. A manual action is an exceptional, explicitly approved fallback only when no supported skill route exists. |

This decision supersedes any older Project planning text that names automatic
Creator-GUI, Chrome-current-tab or Computer Use fallback behavior. Historical
receipts remain truthful descriptions of their own checkpoints and are not
rewritten.

The later Project adoption
[`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md)
supersedes only this document's former claim that the machine contract could
not represent logic-only evidence. All REST/Browser/no-screenshot/no-subjective/
Computer Use-disabled rules here remain current.

## Manual-action protocol

When a required operation is absent from Cocos Skills REST:

1. Re-check the supported REST skill catalog and compose an equivalent
   operation from `asset_create`/`asset_refresh`, scene, node, component and UI
   skills before considering any manual fallback.
2. If no supported skill route exists, stop before mutating scene, prefab, asset
   metadata or desktop and report the exact capability gap; do not silently ask
   the developer to execute editor work.
3. A manual action may proceed only after the developer explicitly approves that
   one named exception. Do not bundle unrelated GUI actions.
4. Re-run `/health` when project identity matters, then verify the resulting
   state through Cocos Skills REST or the Codex in-app Browser when an objective
   web check exists.
5. If the result cannot be verified, record it as unavailable or pending. Do
   not infer success and do not proceed to dependent mutations.

An explicit one-action Computer Use authorization must identify that same
single action. It ends immediately after the action succeeds, fails or is
cancelled; another action requires new explicit developer authorization.

## Verified Web-build regression and bounded fallback

On `2026-07-22`, after the project-pinned extension identified the active
`giai-do-vit` Creator project, `POST /skill/build_start` returned the exact
error `Build failed to start: Message does not exist: builder - build`. The
REST request therefore did not start the required Web build. This is recorded
as a pinned Skills For Cocos capability regression, not as permission to change
the shared framework or bypass Creator project state.

The permitted fallback for this regression is exactly one explicit manual
Creator **Build** action using the already selected Web Mobile settings and
saved startup scene. Computer Use, shell-driven GUI control and hand-edited
scene/prefab serialization remain prohibited. After the developer reports that
the action finished, Codex may verify only objective build artifacts, console
state and web runtime behavior through Cocos Skills REST and the Codex in-app
Browser. It must not capture screenshots, make a subjective visual judgment or
promote the manual action/runtime smoke result into QC `PASS` or Gate 2
approval. The developer reported the requested rebuild complete; downstream
objective runtime verification remains a separate checkpoint.

## Quality and gate truth boundary

This rule controls tool operation. The separate 2026-07-23 adoption now
selects a machine-supported `logic-only` evidence mode; this historical tool
decision still does not itself mutate a task, quality check, workspace or
framework file. In particular:

- Cocos Skills REST results and in-app Browser runtime checks are objective
  evidence inputs only;
- independent QC still requires distinct logic, runtime and build artifacts;
- no missing screenshot or subjective review is converted into a logic-only
  PASS;
- no manual user action or project snapshot is itself a QC verdict; and
- the already-approved Gate 2 history is not rewritten by this later mode
  adoption.

Workspace/check reconfiguration belongs to the orchestrator and QC through the
official control-plane commands, not to this document or a producer.

## Acceptance oracle

| ID | Result | Required evidence |
| --- | --- | --- |
| `PRJ-OPS-COCOS-SKILLS-001` | **PASS (policy)** | The project policy requires Cocos Skills REST for scene/node/component/asset/console/build and exact `/health` identity before mutation. |
| `PRJ-OPS-BROWSER-SMOKE-001` | **PASS (policy)** | The Codex in-app Browser is limited to objective web smoke/runtime checks; screenshot QC and subjective judgments are prohibited. |
| `PRJ-OPS-COMPUTER-USE-001` | **PASS (policy)** | Computer Use is disabled by default and may be re-enabled only for one explicitly named action, after which authorization expires. |
| `PRJ-OPS-MANUAL-FALLBACK-001` | **PASS (policy)** | A missing Cocos Skills API produces one narrow manual user request, not scene-JSON editing or machine takeover. |
| `PRJ-OPS-QC-TRUTH-001` | **PASS (truth boundary)** | The rule itself claims no machine QC PASS, task completion, gate decision or framework mutation; later logic-only adoption is separate authority. |
| `PRJ-FL-COCOS-TOOL-POLICY-001` | **PASS (non-final learning checkpoint)** | Project learning checkpoint `stage2-cocos-tool-operating-policy-20260722` reuses `FW-CAP-005` and `FW-CAP-006` without creating a new root cause or framework request. |

## Completion Review Guide

### Objective and expected end state

Future agents receive one unambiguous project-core operating rule: Cocos
mutations go through Cocos Skills REST, objective web checks go through the
Codex in-app Browser, Computer Use stays off by default, and missing APIs become
one manual user action. The expected end state is policy persistence only; QC
mode selection is owned by the later adoption record.

### Critical decisions and risks

- Project identity verification precedes every Cocos mutation.
- A missing API is a capability boundary, not permission to edit serialized
  scene data or control the desktop.
- Objective Browser evidence cannot be promoted into screenshot or subjective
  QC evidence.
- Older planning text may describe historical fallbacks; this decision has
  precedence for future agent operation without rewriting history.
- Logic-only machine support comes only from the later SHA-pinned adoption;
  this operating rule never substitutes for QC evidence.

### Ordered review path

1. [`QUALITY-POLICY.md`](QUALITY-POLICY.md): confirm the rule is in the
   `project-core` policy source used by future hydration.
2. This decision: confirm the exact REST/Browser/Computer Use/manual-action
   boundaries and the QC truth boundary.
3. [`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md):
   confirm the selected machine mode does not weaken this tool boundary.
4. [`ACCEPTANCE.md`](ACCEPTANCE.md): confirm all six policy acceptance IDs are
   indexed without claiming a QC or gate result.
5. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml): confirm the
   task checkpoint reuses the two existing capability gaps and creates no
   framework authorization.

### Verification

Run from the game Git root:

```powershell
node tools/project-framework-learning.mjs validate --project . --checkpoint stage2-cocos-tool-operating-policy-20260722
node tools/agent-workspace.mjs validate --project . --json
```

Both commands must exit `0`. The workspace result must remain valid and no
tool result/manual action may be rewritten as a QC or gate verdict.

### Limitations and handoff

This task does not add a missing Cocos Skills API, launch Creator, construct a
scene, run a web build or perform visual review. No files under `docs/quality`,
`.agent-work/quality`, another layer, or the shared framework need deep review
for this operating-policy record. The later adoption consumes only a bounded
game-local control-plane patch. The next unopened gate is **Gate 3** and the
next unopened stage is **Stage 4**.
