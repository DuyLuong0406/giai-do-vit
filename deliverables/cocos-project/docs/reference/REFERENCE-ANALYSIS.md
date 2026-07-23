# Giải Đố Vít — Stage 0 reference analysis

## Corrected conclusion — authority rebased 2026-07-20

The former supplement was withdrawn and is absent. Its package identity, fifteen screenshots, hashes, aliases, coverage, and all interpretations derived only from it have no current authority. The immutable original package and runtime evidence remain unchanged.

The corrected reference conclusion is:

- the compiled build has **8 authored layouts**, 104 plate instances and 393 holes;
- the exact post-level-8 source formula is `curIndex > 7 ? curIndex % 7 + 1 : curIndex` into the zero-based `Customs1..8` array, so displayed levels 9–15 use `Customs3, Customs4, Customs5, Customs6, Customs7, Customs8, Customs2`, then repeat that order;
- direct product intent is **approximately ten config-loaded levels** and approximately **thirty minutes of first-clear play**; no exact catalog, mapping, per-level timing, geometry, mechanic, digest, or terminal level is approved;
- complete source config, Base element mapping, and exact per-layout data remain in [CONFIG-CENSUS.md](base-layer/CONFIG-CENSUS.md), [ELEMENT-CONFIG-MAP.md](base-layer/ELEMENT-CONFIG-MAP.md), and [LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md);
- eleven unique portrait PNGs are bounded Reference/QC-only targets in [user-portrait-targets-20260720](evidence/user-portrait-targets-20260720/README.md): partial levels 3–5, no level-5 gameplay, and one browser-chrome capture;
- the source boot target remains **60 FPS**; effective runtime FPS and formal tolerance remain unmeasured;
- every future run must load an immutable validated level definition from approved project config; screenshots, runtime output, and prior output cannot select, construct, or asset-source a level.

Corrected status: `REFERENCE_AUTHORITY_REBASE_COMPLETE / CORRECTED_GATE_0_REVIEW_PENDING`
Correction date: 2026-07-20

### Provider archive revalidation

The later provider artifact `giai-do-vit__1079.zip` is pinned at 4,690,453 bytes and SHA-256 `2204f538ece872e2b608cb51d14bd2d3c7868ae57b1ecac9b99b9c1bef75d631`. A path-safe temporary extraction compared all 99 archive files with the canonical `inputs/game-reference` payload by normalized relative path, byte length, and SHA-256: 99 exact matches, zero unsafe paths, mismatches, archive-only paths, or canonical-only payload paths. See [provider archive verification](evidence/provider-archive-20260720/ARCHIVE-VERIFICATION.md).

Impact: the archive proves provider provenance for the already analyzed bytes. It adds no new mechanic, config, layout, asset, or runtime behavior; every surviving source conclusion above remains unchanged. `inputs/game-reference` remains the working extraction.

Correction acceptance records, including `REF-WITHDRAW-001`, `REF-RUNTIME-QC-001`, `REF-NEW-TARGET-001`, `REF-SOURCE-RETAIN-001`, `REF-USER-INTENT-001`, `REF-COVERAGE-GAP-001`, `REF-CONFLICT-WITHDRAW-001`, and `REF-DOWNSTREAM-001`, are recorded in [INTAKE.md](INTAKE.md). Their pass status closes Reference-owned authority hygiene only; it does not authorize an exact project catalog or Stage 1.

## Decision and status

Static analysis and Google Chrome runtime reconciliation are complete for the supplied immutable package. The declared build/art roots are fully hash-catalogued; all 12 runtime checkpoints are closed by observation or an explicit constrained-unobservable disposition. The reference slice is ready to present for developer Gate 0 approval.

Status: `STATIC_AND_RUNTIME_ANALYSIS_COMPLETE / GATE_0_APPROVAL_PENDING`  
Analysis date: 2026-07-17  
Launch target: portrait Cocos web-mobile build, `index.html` → scene `helloworld`, design 720×1280, configured target 60 FPS.

This status does not approve Stage 0 or open Stage 1. It means the reference-owned evidence blocker is closed without converting unavailable audio, storage, concurrency or hidden-source facts into claims.

## Identity, rights and fidelity policy

- Package validator: `valid-with-gaps`, 0 errors, 0 warnings.
- Package tree (`reference-tree-v1`): `f50e0a1d3faca4e6417400bbbd147b58d3518ca09476a2689d8507f2378dff90`.
- Declared playable-build tree: `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`.
- Declared art tree: `6bca6c682302f78092525968703b23be178a5eaf927a0398726c9ce29739d6d7`.
- Main compiled bundle: `3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907`.
- Rights: porting, analysis and reuse of supplied code/assets/audio/font are approved for this project. AI image generation is not authorized.
- Fidelity: exact observable behavior and supplied-art reuse. Compiled code is evidence, not editable authoring source.

See [INTAKE.md](INTAKE.md), [SOURCES.md](SOURCES.md), [product/FILE-CENSUS.md](product/FILE-CENSUS.md), [product/EXTRACTION-NOTES.md](product/EXTRACTION-NOTES.md) and [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md).

## Supplied data and coverage

The provider supplied a compiled Cocos web build and native/serialized assets, but no authoring source, GD, authored user flow or product URL. The 102-file package census classifies every file. Runtime evidence adds 12 checkpoint records: 62 canonical JPEGs and one console log after exact duplicate removal. All 66 source-inventory artifacts passed byte/hash/signature validation. A separate user portrait set adds 11 integrity-verified PNGs with partial visual coverage only; it is not part of the original package or `REF-RT`.

Coverage details:

- product boot, flow, visual direction and runtime closure: [product/GAME-FLOW.md](product/GAME-FLOW.md), [product/RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md);
- Base Layer behavior, mechanics, balance, flow, visual and asset audits: [base-layer/BEHAVIOR.md](base-layer/BEHAVIOR.md);
- Gearbox Preparation/Post: [gearbox/PREPARATION.md](gearbox/PREPARATION.md), [gearbox/POST.md](gearbox/POST.md);
- retention: [retention/README.md](retention/README.md);
- conflicts and claim boundaries: [CONFLICTS.md](CONFLICTS.md).

## Base Layer summary

The player removes colored screws from layered plates. A higher plate rejects taps on a covered screw. An accepted screw moves to the first matching active color box, otherwise to the first temporary slot. Three screws complete a color box; a replacement enters and compatible temporary screws drain. The run passes when all per-color counts reach zero, fails when all five temporary slots are committed with no outstanding reservation, and cancels after confirmed exit.

Runtime capture directly supports clean level 1/2 boards, matching transfer, covered rejection, tray routing, before/after auto-drain, box completion/replacement, visible progress/pass, sequential fifth-screw failure and exit routing. Exact simultaneous reservations, plate physics response, formal easing/timing tolerances and audio playback remain constrained-unobservable.

Eight authored layouts contain 4/6/15/13/11/13/18/24 plates and 15/24/57/48/39/48/69/93 holes. Colors are generated in triples across five numeric Cocos 2 enum colors, then globally Fisher–Yates shuffled. The level 2 serialized overlap structure is reconciled in [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md#level-2-layout-reconciliation). After displayed level 8, the exact source sequence begins level 9=`Customs3`, level 10=`Customs4`, through level 14=`Customs8`, level 15=`Customs2`, then repeats; this is not approval of a project catalog.

## End-to-end flow

Observed flow is loading → level selection (Preparation) → Base Layer → result interpretation (Post) → selection. Runtime evidence shows readable selector/board/result Vietnamese text, first-clear `X2`, in-session level 2 unlock, replay without the first-clear panel, failure action returning to the highest-unlocked selector rather than direct retry, and exit cancel/confirm routing.

Static call paths additionally establish scalar `C_Screw` persistence, external `C_GameEnd(2)` on first clear and no equivalent replay event. No storage/event instrumentation was used, so reload persistence, parser edge cases and event absence/order remain static-only. Portal services are outside the standalone core; observed VNG game-info errors did not block selector/gameplay.

## Feature catalog

| Feature ID | Purpose | Owning layer | Classification | Current presentation mode | Evidence / confidence | Target stage |
| --- | --- | --- | --- | --- | --- | --- |
| `screw-puzzle-run` | Sort screws, release plates, pass/fail | Base Layer | core | blocked pending Gate 0 | static high + representative runtime; declared timing/physics/race constraints | Stage 2 |
| `level-selection` | Select an unlocked level and form run input | Gearbox Preparation | orchestration | blocked pending Gate 0 | selector bounds/lock/launch screens observed; storage injection static-only | Stage 3 |
| `run-results` | Interpret pass/fail/cancel and route actions | Gearbox Post | orchestration | blocked pending Gate 0 | first/replay/fail/exit presentations and routes observed | Stage 3 |
| `level-progression` | Persist highest unlocked index as scalar decimal text | Retention | simple | blocked pending Gate 0 | in-session unlock/replay observed; reload/parser edges static-only | Stage 4 |
| `first-clear-handoff` | Notify external reward value 2 | Platform capability | integration | headless until separately scoped | compiled static / medium; no wallet proven | Stage 5 |

Recommended after developer approval: `visual-approved` for Base Layer, Gearbox and level-progression player-facing states; portal integration remains optional/headless.

## Mechanic and balancing coverage

`REF-MEC-001`…`REF-MEC-010` cover layout mapping, color generation, overlap rejection, destination/reservation, movement, box replacement, tray drain, failure, plate physics and progress/pass. `REF-BAL-001`…`REF-BAL-011` record resolution, frame-rate setting, capacities and compiled tween/physics thresholds.

Runtime moves several semantic paths from “static only” to “static plus observed representative flow.” It does not turn single-run relative samples into formal tolerances or statistics. Preserve the compiled triple-balanced shuffle and test it statistically; instrument simultaneous taps, reservations, queued drain, terminal commit and plate physics in the Cocos implementation.

## Element and art coverage

All 61 native PNG files and seven audio files are catalogued; bundle metadata maps the PNGs one-to-one to 61 SpriteFrames. Runtime screens reconcile selector, level title, boxes/tray, layered plates, progress, first/replay/failure result panels and exit modal with the supplied families. Preserve canvas, trim, offsets and cap insets.

The eleven portrait PNGs visibly reinforce selector/gameplay/result styling for labeled levels 3–5, but are comparison evidence only. They cannot be imported, traced into geometry, or used to claim UUID/native linkage, font identity, responsive rules, mechanics, transitions, or transactions. Level 5 has no gameplay target; one image includes browser chrome and several clip/obscure the board.

No standalone font exists. The screenshots prove the rendered glyph appearance at the captured viewport, not font identity, fallback stack or responsive behavior. Exact audio clip semantics are statically mapped, but playback timing, volume, overlap and looping were not audibly captured. Undeclared portal images remain forbidden and generated replacements are not authorized.

## Framework example selection map

Examples are architecture patterns only, selected from the pinned project snapshot.

| Requirement | Target | Candidate | Reusable pattern | Do not copy |
| --- | --- | --- | --- | --- |
| Immutable run input/factual output | Stage 2 Base Layer | `examples/vertical-slice/gameplay/ScoreBaseLayer.ts` | typed boundary and invalid-input result | scoring mechanics/data |
| Selection to run input | Stage 3 Preparation | `examples/vertical-slice/gearbox/ScorePreparationPhase.ts` | optional UI choice and immutable input | score-specific choice |
| Result interpretation | Stage 3 Post | `examples/vertical-slice/gearbox/ScorePostPhase.ts` | typed command invocation from factual output | reward/scoring policy |
| Integrated proof | Stage 5 | `examples/vertical-slice/run.ts` | Preparation → Base → Post wiring | concrete feature composition |

No retention example is selected: level progression needs a minimal project-owned feature, not a renamed battle-pass implementation.

## Gaps, conflicts and risks

1. The package lacks authoring source, design/user-flow docs and product URL. Intent beyond compiled behavior cannot be claimed.
2. Audio playback/mix, font identity, exact easing/cadence, safe-area and responsive variants remain unavailable.
3. True sub-frame input/reservation ordering and modal pause/input blocking were not tested.
4. Plate collision/fall response was not isolated by the runtime trace and Cocos 2→3 physics can drift.
5. Randomization uses `Math.random` with no exposed seed; preserve algorithm/distribution and inject a test source.
6. `C_Screw` uses `parseInt(value) || 0`; negative/numeric-prefix cases are unsanitized and were not runtime-injected.
7. Arrow handlers stop at index 50 while initialization/progression is not clamped; display level 52 remains static-only.
8. First-clear capture proves only in-session unlock, not reload persistence or exact save/event order.
9. Portal evidence covers observed VNG game-info errors only, not every network/auth/ads/loading-overlay failure.
10. External reward emission proves no wallet ownership; treating it as an owned grant would invent scope.
11. Portrait evidence is partial and still-image-only: no level-5 gameplay, levels 1–2/6+ absent, browser chrome in `004`, and clipped/obscured boards.

## Gate recommendation

The corrected reference slice is ready to present for developer Gate 0 review. `REF-INTAKE-001`, `REF-ANALYSIS-001`, `REF-COVERAGE-001`, and the withdrawal/rebase acceptance records pass; `REF-FLOW-001` and `REF-ASSET-001` pass with declared constraints under the exact-observable policy. No Reference-owned authority-hygiene blocker remains.

Overall Gate 0 remains open until the developer explicitly approves the fidelity interpretation, constraint register, exact project catalog/content decisions, and proposed presentation modes, and until project-owned Gate 0 obligations outside `docs/reference` are revalidated. Stage 1 must not start from this report alone; invalidated downstream catalog/mechanic decisions receive no approval from Reference.

## Review guide

Use [REVIEW-GUIDE.md](REVIEW-GUIDE.md). It gives the ordered decision-bearing review path, exact verification commands, expected results, known limitations and next unopened gate.
