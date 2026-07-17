# Giải Đố Vít — Reference intake

## Input status

- Validator command from the game Git root: `node tools/validate-reference-package.mjs --package inputs/game-reference --json`
- Result on 2026-07-17: `valid-with-gaps` (0 errors, 0 warnings).
- Package: `giai-do-vit-web-reference`, schema 1, version `1.0.0`.
- Approved fidelity label: `exact-observable-clone`.
- Supplied production art/audio/font reuse: approved; every mapped declared production asset must be reused.
- AI image generation: not authorized and not needed for this clone.
- Runtime evidence: captured in Google Chrome at 720×1280 and normalized under [evidence/runtime](evidence/runtime/README.md).

`valid-with-gaps` permits evidence extraction because the manifest truthfully marks missing original source/GD/user-flow/product-link categories. It never authorizes an `exact-source` claim.

## Artifact inventory and authority

| Artifact | Category/status | Authority | Usage | Destination | Readiness |
| --- | --- | --- | --- | --- | --- |
| `original-source-code` | source-code / missing | none | none | none | Exact-source claims are forbidden. |
| `original-game-design` | game-design / missing | none | none | none | Intent cannot be distinguished from compiled behavior except by developer decision. |
| `original-user-flow` | user-flow / missing | none | none | none | Flow is reconstructed from the declared build and reconciled with runtime capture. |
| `original-visual-assets` | art-visual / provided, completeness unknown | visual-reference | production-approved | Base Layer and selection/result presentation | 61 PNG/61 SpriteFrame and seven audio files mapped; representative runtime screens reconciled. |
| `original-product-link` | product-link / missing | none | none | none | Portal behavior is not a product authority. |
| `original-playable-build` | playable-build / provided, completeness unknown | current-implementation | porting-approved | Product, Base Layer, Gearbox and progression evidence | Static analysis plus 12 runtime checkpoints complete with declared constraints. |

The compiled JavaScript inside `original-playable-build` is executable-build evidence, not original authoring source. Static formulas remain `inferred (compiled-build static)` with reproducible anchors even when a matching runtime checkpoint exists.

## Package census

- Package tree: 102 files, `reference-tree-v1` SHA-256 `f50e0a1d3faca4e6417400bbbd147b58d3518ca09476a2689d8507f2378dff90`.
- Declared playable-build tree: 83 files, `reference-tree-v1` SHA-256 `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`.
- Declared art tree: 76 files, `reference-tree-v1` SHA-256 `6bca6c682302f78092525968703b23be178a5eaf927a0398726c9ce29739d6d7`.
- Complete per-file census: [product/FILE-CENSUS.md](product/FILE-CENSUS.md); reproducible method: [product/EXTRACTION-NOTES.md](product/EXTRACTION-NOTES.md).
- Runtime export: 66 tracked source artifacts passed byte/hash/signature validation; 62 canonical JPEGs plus one console log were persisted after omitting two exact duplicate root JPEGs.

## Stage 0 reference acceptance records

| ID | Definition | Pass criteria | Evidence | Status |
| --- | --- | --- | --- | --- |
| `REF-INTAKE-001` | Validate and bound the provider package, rights and artifact authority. | Validator is non-invalid with 0 errors; artifact categories, rights, gaps and unclassified paths are recorded; raw package unchanged. | This file; `inputs/game-reference/manifest.yaml`; rights declaration. | **PASS** — `valid-with-gaps`, 0 errors, 0 warnings. |
| `REF-ANALYSIS-001` | Produce a layer-normalized handoff for the complete compiled build. | Product, Base Layer, Gearbox and confirmed retention behavior are anchored; runtime reconciliation and claim limits are explicit; no build code is promoted to original source. | [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md), [base-layer/MECHANICS.md](base-layer/MECHANICS.md), [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). | **PASS** — static and runtime reconciliation complete. |
| `REF-COVERAGE-001` | Account for every supplied file and relevant runtime/module surface. | 102 unique package paths; valid SHA-256/size; no `OTHER`; all surfaces have dispositions; capture export independently inventoried. | [product/file-census.json](product/file-census.json), [product/FILE-CENSUS.md](product/FILE-CENSUS.md), [evidence/runtime/capture-manifest.json](evidence/runtime/capture-manifest.json). | **PASS** — 102/102 package files plus runtime export integrity. |
| `REF-FLOW-001` | Capture the complete player-visible flow and runtime ordering. | `REF-RT-001..012` captured or explicitly constrained-unobservable; normal run, first clear, replay, failure-to-selector, exit and observed SDK-error isolation reconciled without overclaim. | [product/RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md), [product/GAME-FLOW.md](product/GAME-FLOW.md), [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). | **PASS WITH DECLARED CONSTRAINTS** — every checkpoint closed; sub-frame race, storage injection and some timing/portal facets remain explicitly unobserved. |
| `REF-ASSET-001` | Reconcile player-visible elements to supplied reusable art/audio. | Static 61 PNG/61 SpriteFrame and seven-audio mapping complete; representative screens/states reconciled; unavailable typography identity, cadence and audible mix explicitly bounded rather than guessed. | [base-layer/ASSET-AUDIT.md](base-layer/ASSET-AUDIT.md), [base-layer/VISUAL-AUDIT.md](base-layer/VISUAL-AUDIT.md), [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). | **PASS WITH DECLARED CONSTRAINTS** — visual screen coverage captured; audio playback/mix not audibly captured. |

## Unclassified evidence

The following supplied paths remain outside every declared artifact location and are non-authoritative:

- `launcher.json`
- `metadata.json`
- `download-report.json`
- every file below `web/` except `web/game.choingay.vn/screw-puzzle/**`

They describe a portal mirror, advertising/SDK dependencies and a prior download/runtime report. They are inventory context only, never mechanic, balance or visual-identity proof.

## Gaps and closure status

| ID | Gap | Effect | Stage 0 disposition |
| --- | --- | --- | --- |
| `REF-GAP-001` | No original source, GD or authored user flow. | Exact-source fidelity is impossible. | **Permanent constraint** — keep `exact-observable-clone`; compiled anchors are never relabeled source. |
| `REF-GAP-002` | Browser evidence was initially unavailable. | Previously blocked all player-visible runtime reconciliation. | **Closed** — Chrome checkpoint set captured and independently integrity-audited. |
| `REF-GAP-003` | Art artifact completeness is declared `unknown`. | Supplied files may not prove every hidden/original authoring asset. | **Closed with constraints** — representative visible screens map to supplied art; audio mix/cadence and font identity remain unavailable. |
| `REF-GAP-004` | Reference is Cocos 2-era while target is Creator 3.8.8. | Physics, collision order, transforms and tweens cannot be transplanted blindly. | **Carried risk** — reproduce semantics and compare actual Cocos Preview at every player-visible slice. |
| `REF-GAP-005` | User requests “100%” with only observable build evidence. | Hidden state/nondeterministic executions cannot be proven identical. | **Developer decision pending** — approve parity at documented observable checkpoints plus explicit constraints, never hidden/source identity. |

There is no rights blocker for porting or reuse of the supplied code/assets/audio/font for this project.

## Feature classification

| Feature | Layer | Classification | Reason |
| --- | --- | --- | --- |
| Screw-sorting puzzle run | Base Layer | base activity | Independent run with immutable level/layout input and factual pass/fail/progress output. |
| Level selection and result routing | Gearbox | two-phase orchestration | Preparation chooses an unlocked level; Post interprets pass/fail, saves, rewards and returns. |
| Level progression | retention / `level-progression` | `simple` | One scalar highest-unlocked index; arrow browsing is bounded while initialization/progression is not. |
| First-clear reward handoff | Gearbox/platform boundary | integration, not owned retention | Build emits reward value 2 but contains no wallet/inventory state. |
| Portal auth/ranking/ads SDK | platform/vendor | excluded from baseline | No core screw-puzzle call path requires these services; observed SDK errors did not block play. |

## Presentation readiness

| Layer | Current mode | Recommendation after developer Gate 0 approval |
| --- | --- | --- |
| Base Layer | `blocked` — approval pending | `visual-approved`; use captured board/motion/result evidence, with dedicated QC for physics, timing, audio and simultaneous input. |
| Gearbox selection/result UI | `blocked` — approval pending | `visual-approved`; selector, first-clear, replay, failure and exit states are captured. |
| `level-progression` | `blocked` — approval pending | `visual-approved`; visible lock/unlock/replay states are captured, while storage edge cases remain headless tests. |
| Vendor/platform adapters | `headless` for baseline | remain optional platform contracts; do not reproduce unapproved portal behavior. |

No mode changes automatically. The developer must approve the Stage 0 reference conclusion and declared constraints.

## Requirement traceability

| Requirement | Evidence | Current conclusion |
| --- | --- | --- |
| Web build | declared playable build + [runtime evidence](product/RUNTIME-EVIDENCE.md) | Portrait Cocos web-mobile build observed at 720×1280; settings target 60 FPS. |
| 100% observable gameplay recreation | static mechanic anchors + `REF-RT-001..012` | Core flow and representative visible behavior are bounded; hidden/source identity, audio mix and unobserved races are not claimed. |
| Reuse all supplied production media | declared art + rights + asset audits | Required for mapped elements; no generated replacement authorized. |
| Standalone Cocos delivery | user brief + portal error isolation | Game-owned behavior must run without portal/vendor services. |

## Decisions required before Stage 1

1. Approve `exact-observable-clone` as parity against documented observable checkpoints and later measured Cocos QC tolerances, not unverifiable hidden/source identity.
2. Accept the constraint register in [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md) as test obligations, not as evidence that the original behavior was observed.
3. Confirm portal auth, ranking, ads and external wallet behavior remain outside the baseline standalone web clone unless separately scoped.
4. Approve the proposed `visual-approved` modes; until then every player-visible layer remains blocked.
