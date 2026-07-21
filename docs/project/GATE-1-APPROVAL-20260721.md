# Giai Do Vit - Gate 1 approval and Stage 2 opening

## Decision

| Field | Value |
| --- | --- |
| Gate | **Gate 1** |
| Decision | **APPROVED** |
| Exact developer sentence | `Phê duyệt Gate 1, bắt đầu Stage 2` |
| Decision date | `2026-07-21` |
| Persisted at | `2026-07-21T21:19:24.2586031+07:00` |
| Approved Stage 1 commit | `ba4a01108ec6bde3dc27d75dcf6785948abc1e8b` |
| Commit time | `2026-07-21T21:09:20+07:00` |
| Commit subject | `feat: freeze Stage 1 game contracts` |

The sentence above approves only the exact frozen Stage 1 headless contract
baseline at the named commit. It opens Stage 2 Base Layer planning and the
independent QC preflight required for its player-visible implementation. It
does not approve any Stage 2 output in advance.

## Frozen public candidate approved

These are the eight public Project files frozen at the approved commit. The
candidate file remains immutable. Other current-state Project documents may
change after this decision; their approved pre-decision bytes remain preserved
by the commit and by the Project freeze receipt.

| Path | Bytes | SHA-256 at approved commit |
| --- | ---: | --- |
| `docs/project/SCOPE.md` | 14800 | `3f64afb619edc29c6116c564c1e80eebd6fef37613c778b448771b8306032662` |
| `docs/project/ARCHITECTURE.md` | 11584 | `3e3b9ee42c7075962ca6767213d52973e8dd01e814b6ba261077c41b0f517df7` |
| `docs/project/ACCEPTANCE.md` | 22554 | `ece883b96ad530d97be10e9f2e2079d23080107467eef61470473b91c9426366` |
| `docs/project/STAGE-1-PLAN.md` | 7655 | `97d7772b22d415a9a4f76d8e323771a081b4c68e85cdd63b7430ece0e178c4aa` |
| `docs/project/GATE-1-CANDIDATE-20260721.md` | 8101 | `1037ea6e093e0f1f5d44ae2d43741805f94f6bc379ba7685c07e5ec748bf7572` |
| `docs/project/REVIEW-GUIDE.md` | 7821 | `c96e4334a96889d4147448e3433170b7efedbb37a807da32e907c2cba10742a5` |
| `docs/project/FRAMEWORK-IMPROVEMENTS.yaml` | 80672 | `4cdd0427051e65c9a412d48866d25e1f1de66916f77b14eb2b6ca166f5f20ea1` |
| `docs/README.md` | 6403 | `1321226fd4c78b35cdd791a7db9cac740ce42a441c8890f4ad032c99d6357462` |

The immutable selector decision remains
[`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md)
at SHA-256
`91dec6e7e4c40993125c4d9036443526fcb02abcd96ae5cc2e29f8135d702704`.

## Independent QC and freeze evidence

| Evidence | Bytes | SHA-256 | Result |
| --- | ---: | --- | --- |
| [`../quality/stage1-headless-gate1-coherence-cycle2/REPORT.md`](../quality/stage1-headless-gate1-coherence-cycle2/REPORT.md) | 13283 | `5124ab6a4fa1d0d32805b13ff940b576ce1ee0d807e6aab6495176d31ee3e3cd` | **PASS 6/6; FIX_REQUIRED 0** |
| `.agent-work/layers/quality-control/receipts/stage1-audit-headless-gate1-coherence-cycle2-20260721.json` | 13781 | `e20961a3e7f889a4c154407e689e81426876bf06350f34d2b8b75104239216e9` | **PASS** |
| `.agent-work/layers/project/receipts/stage1-freeze-final-gate1-candidate-20260721.json` | 13370 | `7f818bf4093f02a953c9a5a3954a68f72a2d4af5061c1f0f20f5862b463eb364` | **READY_FOR_DEVELOPER_GATE1_DECISION** |

The cycle-2 evidence proves the frozen headless candidate was coherent and
unchanged. It is not player-visible QC and cannot be reused as Stage 2 visual,
game-feel, balancing, runtime or standalone-web acceptance.

## Exact Stage 2 opening boundary

**OPEN now:**

- Stage 2 Base Layer planning, task/control-plane preparation and independent
  QC Target Output/Resource preflight;
- owner-routed implementation of the independently runnable ten-level Base
  Layer only after its machine quality check is ready for implementation; and
- the production solver, deterministic replay evidence, Cocos runtime adapter,
  Base Lab, resources, player-visible Base slices and a smoke-tested Base-only
  Browser Preview/web build artifact needed for Gate 2.

**Still CLOSED:**

- Gate 2 and every later gate;
- Gearbox runtime integration, Preparation/Post UI and result coordination;
- retention implementation beyond the frozen headless session contract;
- platform/vendor integration, persistence, rewards, economy, ads, analytics,
  ranking, shop and remote services;
- final full-game integration, acceptance of
  `deliverables/web-standalone.zip` and final handoff;
- any framework repository mutation.

The catalog's frozen `runtimeApproved=false` describes the Stage 1 artifact; it
is not silently flipped by this approval. Stage 2 must create and independently
accept production runtime resources before any runtime-approved replacement is
published.

## Stage 2 facts that must not drift

- no important Base art or geometry is currently reported missing;
- runtime visual mapping is exactly `0 pink`, `1 yellow`, `2 orange`,
  `3 green`, `4 brown`;
- `Customs8` root position uses `x = -26`;
- the visible inclusive window is `top..top-3`, exactly four layers;
- the dynamic inclusive window is `top..top-1`, exactly two layers; and
- the conservative read-only solver has `30/30` witnesses, but production
  solver, replay package and runtime loading remain Stage 2 obligations.

## Required ownership and QC preflight before Base activation

The current workspace assigns Base only `assets/app/gameplay`,
`docs/base-layer` and `test/base-layer`. The mandatory project-owned dockable
Lab therefore has no writable owner at `extensions/base-layer-lab`. Root Cocos
project/build settings are also absent and outside all current layer scopes.

Before producer task `stage2-implement-base-layer-ten-levels` may activate, the
orchestrator must:

1. add only `extensions/base-layer-lab` to the stable Base Layer owner's scope;
2. keep Base runtime adapters/fixtures under `assets/app/gameplay`, with Base
   docs and tests in their existing scopes;
3. route any project-wide Cocos project, Browser Preview or web-build settings
   to a narrow Integration/project-setup task with explicit exact paths after
   those paths exist; Base must not own global build configuration, while the
   Base-only Stage 2 web artifact remains a required QC output; and
4. require stable QC to create and pass the pre-implementation Target Output
   Pack, Resource Report and machine quality state for
   `qc-stage2-base-layer-ten-levels` under
   `docs/quality/stage2-implement-base-layer-ten-levels/`.

This approval record does not itself change `.agent-work/workspace.json`,
activate a producer, or grant Integration work. Those are orchestrator-owned
control-plane actions.

## Review Guide

Objective: verify that the exact Stage 1 commit is approved and that only Base
Layer/QC preflight is open. Review this record first, then the immutable
candidate, cycle-2 QC report and two bound receipts. Confirm every hash above,
the exact developer sentence, and the open/closed boundary. Next review
[`STAGE-2-PLAN.md`](STAGE-2-PLAN.md), [`ACCEPTANCE.md`](ACCEPTANCE.md) and
[`ARCHITECTURE.md`](ARCHITECTURE.md); confirm the Lab/global-settings ownership
gap blocks producer activation until orchestrator correction and QC preflight.

Expected end state: Gate 1 is **APPROVED**; Stage 2 Base Layer and QC preflight
are **OPEN**; `stage2-implement-base-layer-ten-levels` is not active yet; Gate
2, Gearbox, retention, Integration implementation and later work remain
**CLOSED**. No framework request, framework write, Git stage or commit is
authorized by this record.
