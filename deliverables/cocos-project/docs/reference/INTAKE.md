# Giải Đố Vít — Reference intake

## Input status

### Provider archive provenance revalidation — 2026-07-20

- Package: `giai-do-vit-provider-archive-20260720`, schema 1, version `1.0.0`; validator result `valid-with-gaps`, 0 errors, 0 warnings.
- Immutable artifact: `inputs/game-reference-archive-20260720/archive/giai-do-vit__1079.zip`, 4,690,453 bytes, SHA-256 `2204f538ece872e2b608cb51d14bd2d3c7868ae57b1ecac9b99b9c1bef75d631`.
- Safe temporary extraction and per-file comparison found **99/99 exact matches** against the canonical payload under `inputs/game-reference`, with zero unsafe paths, mismatches, archive-only paths, or canonical-only payload paths.
- [Archive verification](evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md) pins the method, machine evidence, and impact decision.
- `inputs/game-reference` remains the immutable working extraction. The archive adds provider provenance but changes no original source/config/layout/runtime conclusion. That archive-equivalence decision does not preserve downstream decisions later invalidated by supplement withdrawal; those require separate revalidation.

### Stage 0 authority correction after supplement withdrawal — 2026-07-20

- The former supplement was withdrawn and is absent. It must not be recreated. Its package identity, fifteen screenshots, hashes, aliases, coverage, and all interpretations derived only from them have no current authority.
- The derived `docs/reference/evidence/targets-20260720` records were removed. Historical task/receipt/failure records remain audit history only.
- Direct developer intent survives independently as approximate scope: about ten explicit config-loaded levels and about thirty minutes of first-clear play. This is not approval of exactly ten entries, a level-ID range, catalog version/hash, layout reuse, per-level timing, mechanics, or a terminal progression rule.
- Eleven separately provided portrait PNGs are normalized at [user-portrait-targets-20260720](evidence/user-portrait-targets-20260720/README.md). Integrity is 11/11 byte/dimension/SHA-256 matches with eleven unique hashes.
- Portrait authority is `visual-reference`, usage `reference-and-qc-only`. Coverage is partial selectors/gameplay/results for levels 3–5; level 5 has no gameplay and `USER-PORTRAIT-004` contains browser chrome. No image is level config, complete/exact geometry, a behavior trace, persistence proof, or production art.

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
| `user-portrait-targets-20260720` | art-visual / provided, partial | visual-reference | reference-and-QC-only | Bounded player-visible target comparison | 11 PNGs integrity-verified; partial levels 3–5 only; never config/geometry/assets. |

The compiled JavaScript inside `original-playable-build` is executable-build evidence, not original authoring source. Static formulas remain `inferred (compiled-build static)` with reproducible anchors even when a matching runtime checkpoint exists.

## Package census

- Provider archive: 99 payload files under `giai-do-vit__1079/`, all byte/hash-equivalent to the 99 canonical payload files; comparison-set SHA-256 `46a3916d7a8b25936db181d2b7e24d9e0658667663af3068785d03e72fe656a0`.

- Package tree: 102 files, `reference-tree-v1` SHA-256 `f50e0a1d3faca4e6417400bbbd147b58d3518ca09476a2689d8507f2378dff90`.
- Declared playable-build tree: 83 files, `reference-tree-v1` SHA-256 `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`.
- Declared art tree: 76 files, `reference-tree-v1` SHA-256 `6bca6c682302f78092525968703b23be178a5eaf927a0398726c9ce29739d6d7`.
- Complete per-file census: [product/FILE-CENSUS.md](product/FILE-CENSUS.md); reproducible method: [product/EXTRACTION-NOTES.md](product/EXTRACTION-NOTES.md).
- Runtime export: 66 tracked source artifacts passed byte/hash/signature validation; 62 canonical JPEGs plus one console log were persisted after omitting two exact duplicate root JPEGs.

## Stage 0 reference acceptance records

| ID | Definition | Pass criteria | Evidence | Status |
| --- | --- | --- | --- | --- |
| `REF-ARCHIVE-001` | Pin and safely handle the immutable provider archive. | Package validates non-invalid; rights/authority, path, size, SHA-256, entry prefix and safe temporary extraction boundary are recorded. | [provider archive verification](evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md), archive package manifest/rights. | **PASS** — artifact identity and safety boundary pinned. |
| `REF-ARCHIVE-EQUIV-001` | Prove archive payload equivalence to the canonical extraction. | Every normalized archive file matches by relative path, bytes and SHA-256; no unsafe or unpaired path exists. | [verification.json](evidence/provider-archive-20260720/verification.json). | **PASS** — 99/99 exact; all issue counts 0. |
| `REF-ARCHIVE-IMPACT-001` | Determine whether the new archive changes normalized conclusions or completed downstream history. | Working extraction and conclusion impact are explicit; invalidation occurs only if content differs. | [provider archive verification](evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md), [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md). | **PASS (historical archive check)** — archive equivalence alone changed no conclusion; later supplement-withdrawal invalidations are separate. |
| `REF-WITHDRAW-001` | Remove the withdrawn supplement from current authority. | Raw supplement stays absent; derived target README/manifest are deleted; no package identity, hash, alias, coverage, or mechanic from it remains live. | This file; [SOURCES.md](SOURCES.md); [CONFLICTS.md](CONFLICTS.md); withdrawal failure evidence. | **PASS** — withdrawn material is historical only and was not recreated. |
| `REF-RUNTIME-QC-001` | Preserve the exact original runtime evidence boundary. | Build hash and 720×1280 DPR1 setup remain pinned; `REF-RT-001..011` are bounded visual/game-feel evidence and `REF-RT-012` is console-only. | [runtime manifest](evidence/runtime/capture-manifest.json); [RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md). | **PASS** — authority and claim limits are explicit. |
| `REF-NEW-TARGET-001` | Normalize the eleven new portrait images. | 11/11 paths, bytes, dimensions and SHA-256 values match; unique hashes and per-image observation/unknown fields are recorded; pixels are forbidden as config/assets. | [portrait README](evidence/user-portrait-targets-20260720/README.md); [portrait manifest](evidence/user-portrait-targets-20260720/manifest.json). | **PASS** — 11 verified unique PNGs, Reference/QC-only. |
| `REF-SOURCE-RETAIN-001` | Retain the immutable compiled-build level baseline. | Eight layouts, exact per-layout counts, 104 plates, 393 holes, and post-level-8 formula/sequence remain compiled-build evidence. | [LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md); [source-layout-census.json](base-layer/source-layout-census.json). | **PASS** — source facts retained without catalog approval. |
| `REF-USER-INTENT-001` | Bound the surviving direct product intent. | About ten levels/about thirty minutes/config-only loading are recorded as approximate; no exact catalog, timing table, geometry, mechanic, or digest is approved. | [LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md); [PORTING.md](PORTING.md). | **PASS** — intent and non-approval boundary are explicit. |
| `REF-COVERAGE-GAP-001` | Record portrait coverage gaps. | Partial levels 3–5, no level-5 gameplay, absent levels 1–2/6+, board clipping/occlusion, and browser chrome are explicit. | [portrait README](evidence/user-portrait-targets-20260720/README.md); [base visual audit](base-layer/VISUAL-AUDIT.md). | **PASS** — no gap is silently promoted to parity. |
| `REF-CONFLICT-WITHDRAW-001` | Supersede conflicts derived from withdrawn evidence. | Historical `REF-CON-010..017` are invalidated; surviving source/intent/portrait conflicts are current and bounded. | [CONFLICTS.md](CONFLICTS.md). | **PASS for authority hygiene** — product decisions remain pending. |
| `REF-DOWNSTREAM-001` | Prevent Reference from blessing invalidated downstream decisions. | No exact ten-entry catalog/hash, level mapping, timing table, phase/mechanic/UI extension, or Stage 1 contract is approved by Reference. | [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md); [REVIEW-GUIDE.md](REVIEW-GUIDE.md). | **PASS for Reference ownership** — downstream revalidation remains outside this task. |
| `REF-CONFIG-001` | Census every configuration surface recoverable from the original build. | Build/bundle/gameplay/layout/progression/presentation/media/runtime/vendor surfaces have a disposition; source 60 FPS remains factual; no output/image is config. | [base-layer/CONFIG-CENSUS.md](base-layer/CONFIG-CENSUS.md), [base-layer/source-config-census.json](base-layer/source-config-census.json). | **PASS** — complete normalized census with authority boundary. |
| `REF-ELEMENT-001` | Map every Base Layer element to configuration ownership. | Source-backed, runtime-only, non-Base boundary, and portrait-evidence surfaces are separated; each executable source element has a config source/owner. | [base-layer/ELEMENT-CONFIG-MAP.md](base-layer/ELEMENT-CONFIG-MAP.md). | **PASS** — images add no executable element or asset. |
| `REF-LEVEL-001` | Establish level count/config evidence and config-only loading boundary. | Eight source layouts/repeat formula are exact; approximate product intent, portrait gaps, missing project config, and no-output/image rule are explicit. | [base-layer/LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md), [base-layer/source-layout-census.json](base-layer/source-layout-census.json), [base-layer/source-layouts](base-layer/source-layouts). | **PASS for reference ownership** — project catalog authoring/approval remains downstream. |
| `REF-INTAKE-001` | Validate and bound the provider package, rights and artifact authority. | Validator is non-invalid with 0 errors; artifact categories, rights, gaps and unclassified paths are recorded; raw package unchanged. | This file; `inputs/game-reference/manifest.yaml`; rights declaration. | **PASS** — `valid-with-gaps`, 0 errors, 0 warnings. |
| `REF-ANALYSIS-001` | Produce a layer-normalized handoff for the compiled build plus bounded portrait evidence. | Product, Base, Gearbox and confirmed retention behavior are anchored; runtime/portrait claim limits are explicit; no build code is promoted to original source. | [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md), [base-layer/MECHANICS.md](base-layer/MECHANICS.md), [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). | **PASS** — static/runtime analysis retained and portrait evidence bounded. |
| `REF-COVERAGE-001` | Account for every original package file and relevant runtime/evidence surface. | 102 package paths; valid SHA-256/size; no `OTHER`; capture export inventoried; 11 portrait files integrity-verified with gaps declared. | [product/file-census.json](product/file-census.json), [product/FILE-CENSUS.md](product/FILE-CENSUS.md), [runtime manifest](evidence/runtime/capture-manifest.json), [portrait manifest](evidence/user-portrait-targets-20260720/manifest.json). | **PASS** — original package/runtime integrity plus separate portrait ledger. |
| `REF-FLOW-001` | Capture the original player-visible flow and runtime ordering. | `REF-RT-001..011` captured/bounded; `REF-RT-012` is console-only; normal run, results, failure, exit, and observed SDK isolation are reconciled without using portrait stills as transitions. | [product/RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md), [product/GAME-FLOW.md](product/GAME-FLOW.md), [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). | **PASS WITH DECLARED CONSTRAINTS** — race, storage, timing/portal facets remain unobserved. |
| `REF-ASSET-001` | Reconcile player-visible elements to supplied reusable art/audio. | Static 61 PNG/61 SpriteFrame and seven-audio mapping complete; portrait PNGs are comparison evidence, not assets; typography/audio limits stay explicit. | [base-layer/ASSET-AUDIT.md](base-layer/ASSET-AUDIT.md), [base-layer/VISUAL-AUDIT.md](base-layer/VISUAL-AUDIT.md), [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). | **PASS WITH DECLARED CONSTRAINTS** — production inventory unchanged; audio mix not captured. |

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
| `REF-GAP-006` | Portrait target coverage is partial and non-uniform. | Level 5 has no gameplay; levels 1–2/6+ are absent; one frame includes browser chrome and others clip/obscure boards. | **Carried QC gap** — compare only per-image visible claims after an approved crop/scale/scenario; never infer config, geometry, transitions, or assets. |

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
| 100% observable gameplay recreation | static mechanic anchors + `REF-RT-001..011`; `REF-RT-012` console-only | Core flow and representative visible behavior are bounded; hidden/source identity, audio mix and unobserved races are not claimed. |
| Reuse all supplied production media | declared art + rights + asset audits | Required for mapped elements; no generated replacement authorized. |
| Standalone Cocos delivery | direct developer instruction + portal error isolation | Game-owned behavior must run without portal/vendor services. |
| Approximate content intent | direct developer instruction | About ten config-loaded levels/about thirty minutes are goals only; exact catalog, timing, geometry, and mechanics are pending. |
| New portrait comparisons | `USER-PORTRAIT-001..011` | Partial levels 3–5 visual/QC targets only; no level-5 gameplay and no config/asset authority. |

## Decisions required before Stage 1

1. Approve `exact-observable-clone` as parity against documented observable checkpoints and later measured Cocos QC tolerances, not unverifiable hidden/source identity.
2. Accept the constraint register in [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md) as test obligations, not as evidence that the original behavior was observed.
3. Confirm portal auth, ranking, ads and external wallet behavior remain outside the baseline standalone web clone unless separately scoped.
4. Approve the proposed `visual-approved` modes; until then every player-visible layer remains blocked.
5. Approve an exact project catalog separately: count, stable IDs, ordering, mapping/reuse of the eight source layouts, any new layout data, and progression terminal behavior. The current “about ten” instruction does not decide them.
6. Require every playable entry to be loaded from validated project config and fail explicitly when missing; forbid screenshot, runtime-output, generated-geometry, or implicit modulo-repeat fallback.
7. Approve the approximately thirty-minute first-clear goal as a playtest/content budget only after measurement; do not turn it into an exact total, per-level table, or countdown without separate design evidence.
8. Approve per-checkpoint QC normalization for `USER-PORTRAIT-*`, especially browser-chrome crop `004` and clipped/obscured boards; accept that level-5 gameplay and levels 1–2/6+ lack portrait targets.
