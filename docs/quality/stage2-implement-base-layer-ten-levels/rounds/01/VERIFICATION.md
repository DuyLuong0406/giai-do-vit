# Stage 2 Base logic-only verification — Round 01

| Field | Value |
| --- | --- |
| Quality check | `qc-stage2-base-layer-ten-levels` |
| Producer task / layer | `stage2-implement-base-layer-ten-levels` / `base-layer` |
| Evidence mode | `logic-only` |
| Verdict | **PASS** |
| Manual visual-review owner | `developer` |

## Objective and expected end state

Independently verify the config-driven ten-level Base Layer through deterministic
logic, the production Cocos Lab runtime boundary, and the pinned standalone web
build. PASS requires all three objective buckets to pass with separate hashed
evidence and without any screenshot or subjective quality claim.

## Objective results

| Bucket | Scenario | Machine result | Evidence / SHA-256 | Verdict |
| --- | --- | --- | --- | --- |
| Logic | `S2-LOGIC-BASE-62` | Native `62/62`; tsx `62/62`; independent solver/replay `3/3`; matrix `30/30`, `maximumExpanded=93`, `maximumBeam=1`; zero failed or skipped tests. | `logic/test-output.txt` / `f3d3873c237eafaca7a081b764d61650d97f001dfe36702644a0f573ae554f86` | **PASS** |
| Runtime | `S2-RUNTIME-BRIDGE-10` | Codex in-app Browser reached `loading -> ready -> running`; all configured Levels 1–10 traversed Lab selection/run/cancel and returned typed `cancelled` completions; `trackedByLab` was true for all ten; marker and console errors were zero. | `runtime/runtime-trace.json` / `6b08cc2b693b3e1a2dddc57e72caed2aab12b3b32a00bb1168b75c75007c0336` | **PASS** |
| Build | `S2-BUILD-EXISTING-WEB-MOBILE` | Reused build has 123 files, 8,520,079 bytes and pinned tree SHA-256 `0aa28d8f0fbd6859be215e51c3b3727a2deeaf0ee75bb94394eca58623f0a434`; Cocos 3.8.8 launches `BaseLayerLab.scene`; required HTTP entries and objective standalone boot passed. | `build/build-and-boot.txt` / `745622ffcc038e082b33b4bbcd15dac20c2fd0ef907bbdaaa328fd191ea43687` | **PASS** |

## Acceptance disposition

- `QC-S2-MODE-TRANSITION-001`: PASS — the official quality manifest selects
  `logic-only`, pins the approved transition artifacts and retains no legacy
  review round or finding.
- `QC-S2-LOGIC-PLAN-001`: PASS — the verification plan and execution preflight
  define all required commands, machine facts, failure criteria and evidence
  routes.
- `QC-S2-LOGIC-001`: PASS — both TypeScript runtimes and the independent
  solver/replay rerun meet the exact counts and matrix invariants.
- `QC-S2-RUNTIME-001`: PASS — the production Lab-to-Base route covers all ten
  configured levels and the typed cancellation boundary with zero runtime
  errors.
- `QC-S2-BUILD-001`: PASS — the exact existing build identity, Cocos metadata,
  HTTP entries and standalone boot all match the pinned contract.
- `QC-S2-MANUAL-BOUNDARY-001`: PASS — this round contains only text/JSON/Markdown
  evidence. No screenshot, viewport record, visual comparison, game-feel verdict
  or balancing verdict exists; the developer remains the manual-review owner.

## Reproduction

1. Run the complete Base test command with
   `COCOS_TYPESCRIPT_RUNTIME=native`, repeat with `tsx`, then run
   `test/base-layer/stage2/solver-replay.test.ts` independently.
2. Serve the unchanged `build/web-mobile` directory and exercise Levels 1–10
   through the Base Layer Lab keyboard route, starting and cancelling each run.
3. Recompute the build digest with
   `relative-path-tab-size-tab-sha256-lf-v1`: normalized relative path, byte
   length and lowercase file SHA-256 separated by tabs, PowerShell path sort,
   LF rows plus one final LF, then SHA-256 over UTF-8 without BOM.

## Boundaries and limitations

- Runtime smoke validates boot and typed start/cancel behavior; it does not play
  ten full boards. Deterministic completion is covered by the independent
  30-case solver/replay matrix.
- QC reused the pinned existing build and did not rebuild or mutate it.
- Visual fidelity and manual appearance remain outside logic-only QC and are not
  implied by this PASS.
