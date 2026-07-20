# Giai Do Vit - Replacement Gate 0 acceptance and Stage 1 activation

## Gate status

Current status is **REPLACEMENT_GATE_0_APPROVED / STAGE_1_ACTIVE**. The exact
developer decision and approved full commit are recorded in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md). Stage 1 is active
for contract revalidation only. Gate 1, Stage 2, runtime implementation and a
playable Cocos claim remain closed.

Historical Gate 0 commit `9792254` and Stage 1 proposal commit `203bda5` remain
reviewable history but are not current acceptance authority.

## Current project acceptance index

| ID | Requirement | Owning evidence | Current status |
| --- | --- | --- | --- |
| `PRJ-G0-REOPEN-001` | Replacement Gate 0 explicitly supersedes the old eight-layout/repeat and portrait baseline; later gates stay closed. | [`GATE-0-CORRECTIVE.md`](GATE-0-CORRECTIVE.md), [`SCOPE.md`](SCOPE.md) | **APPROVED** as replacement Gate 0 baseline |
| `PRJ-G0-CONFIG-001` | A selected run resolves one exact, complete, validated Base-owned config entry before interaction; no modulo/default/generated/screenshot/prior-output fallback. | Base `BL-CONFIG-001/002`; [`../base-layer/LEVEL-CONFIG.md`](../base-layer/LEVEL-CONFIG.md); schema and proposed catalog | Gate 0 design approved; Stage 1 contract revalidation active; runtime evidence pending |
| `PRJ-G0-LEVELS-001` | Exactly ten entries `level-01..level-10` exist; Levels 9/10 are explicit; source eight-layout facts remain traceable. | Reference `REF-LEVEL-001`; Base `BL-LEVEL-001/002`; [`../base-layer/LEVEL-CATALOG.md`](../base-layer/LEVEL-CATALOG.md) | Gate 0 catalog approved; legal-play proof pending |
| `PRJ-G0-DURATION-001` | Ten first-clear targets total 1,800 seconds; aggregate measured median is 27-33 minutes and each level median is within +/-20%. | Base `BL-DURATION-001`; [`../base-layer/BALANCING.md`](../base-layer/BALANCING.md) | Gate 0 measurement contract approved; player cohort pending |
| `PRJ-G0-TARGETS-001` | All 15 supplied target PNGs are normalized, coverage/gaps are explicit and images are QC-only metadata. | Reference `REF-TARGET-001`; QC `QC-TARGET-001..004`; [`../quality/stage0-level-config-baseline/TARGET-OUTPUT.md`](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md) | Gate 0 evidence role approved; Cocos comparison pending |
| `PRJ-FL-G0-CORRECTIVE-001` | Project learning records the corrective semantic-audit lesson without authorizing framework mutation. | [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml), checkpoint `gate-0-corrective-20260720` | Historical corrective checkpoint must remain valid |
| `PRJ-G0-APPROVAL-001` | Persist the exact developer approval sentence, actual recording time and approved full baseline commit. | [`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md) | **PASS** |
| `PRJ-S1-ACTIVATION-001` | Activate Stage 1 only for ordered contract revalidation while Gate 1, Stage 2 and runtime implementation remain closed. | Approval record; [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md) | **ACTIVE** |
| `PRJ-S1-HISTORY-001` | Preserve all historical/invalidated tasks and commits without reviving them as current authority. | Approval record; task/receipt history | **PASS** |
| `PRJ-S1-META-DECISION-001` | Keep economy, energy, shop, wallet/coin rewards, hard badges, result/map mechanics and negative legacy `C_Screw` policy pending unless separately approved or deferred. | Approval record; [`SCOPE.md`](SCOPE.md); [`ARCHITECTURE.md`](ARCHITECTURE.md) | **DECISION PENDING / NOT AUTHORIZED** |
| `PRJ-FL-G0-APPROVAL-001` | Record approval as a pure developer decision/state transition with no new framework learning or mutation authority. | [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml), checkpoint `gate-0-corrective-approved-20260720` | **PASS** — evidence-backed checkpoint validation recorded in the project receipt |

## Config-driven acceptance detail

`PRJ-G0-CONFIG-001` and `PRJ-G0-LEVELS-001` require all of the following:

1. Catalog version is `1.0.1-gate0-proposed` with ten unique contiguous indices
   `0..9`, ten stable IDs and ten matching display numbers.
2. The catalog expands 13 ordered phases, 122 configured phase plate instances
   and 462 holes from eight content-addressed source layouts.
3. Every registry and level-local reference resolves; schema shapes are closed;
   hashes, transforms, capacities and IDs satisfy the semantic validator.
4. Levels 9 and 10 explicitly reference `Customs2` and `Customs3`. No selection
   branch derives them from modulo arithmetic.
5. A run starts only if the selected level is unlocked and exact config lookup
   succeeds. A progression frontier above index 9 cannot create a level.
6. Resolution yields a detached immutable `LevelDefinition` snapshot and digest
   before deterministic construction and before interaction.
7. Stage 0 docs/inputs/screenshots are not production config sources. The Cocos
   project packages its approved game-owned catalog.
8. Missing, invalid or integrity-failed config produces a typed pre-interaction
   error and leaves no partial playable board.
9. Per-phase complete triples and phase-local Fisher-Yates use one PRNG stream
   continued in configured phase order. Whole-level shuffle/slicing is rejected.
10. All 39 declared phase/seed inventories are triple-count-compatible. This is
    explicitly not a solvability claim.

The current semantic validator reports: AJV draft 2020-12 PASS, ten levels,
13 phases, eight source layouts, 1,800 expected seconds, three declared seeds,
39 phase-inventory checks and 1,518 semantic assertions.

## Duration acceptance detail

The target curve is `90, 120, 180, 180, 210, 180, 210, 240, 180, 210` seconds.
Measurement starts at first interactive input and ends at the factual first-clear
terminal. It excludes loading, menus and post-result dwell.

Final balance acceptance requires at least five qualified players, declared
seeds `0`, `305419896` and `3735928559`, per-level median within `+/-20%`, and
aggregate median `1,620..1,980` seconds. A visible display timer in Levels 2-5
clamps at zero and continues; it never creates a fail/timeout result.

## Target-output acceptance detail

- 15 input PNGs are represented by stable target records.
- 13 distinct file hashes exist; target images 12-14 are byte-identical.
- Gameplay/result coverage exists for Levels 1-5.
- Only map coverage exists for Levels 6-9.
- No supplied Level 10 image exists.
- Canvas pixel dimensions do not establish the browser viewport.
- Target images cannot provide geometry, runtime config, OCR-derived copy or
  mechanic behavior.

The Stage 0 QC Resource Report is correctly blocked/not started for future Cocos
production. It must not be upgraded to PASS before actual project resources are
mapped, imported and verified.

## Evidence deliberately deferred to later stages

| Evidence | Why it is not a Gate 0 PASS | Required owner/stage |
| --- | --- | --- |
| Solver or legal replay for all ten levels | Triple-compatible color counts do not prove legal solvability. | Base Stage 2 before level activation |
| Player cohort and 30-minute result | A design curve is not measured playtime. | Base/balance Stage 2 plus independent QC |
| Production Resource Report PASS | No Cocos resource set or imports exist for this replacement yet. | QC preflight before each visible slice |
| Cocos Browser Preview in Google Chrome | No replacement implementation exists. | Every player-visible implementation task |
| Visual fidelity and responsive layout PASS | PNG targets lack actual Cocos comparison and some level coverage. | Independent QC loop |
| Game-feel, physics, audio and timing PASS | Static config/reference analysis cannot establish feel or mix. | Independent QC loop |
| Economy, energy and shop behavior | Screenshots show presentation but no approved owned feature specification. | Separate Stage 1 owner or explicit defer |

## Historical Stage 1 acceptance IDs

The following IDs are retained so review history remains auditable. They are not
current passes under the replacement baseline.

| Historical ID | Current disposition | Required next action |
| --- | --- | --- |
| `PRJ-S1-SCOPE-001` | Superseded/needs revalidation | Reconcile ten explicit levels, landscape target and target-first scope after Gate 0 approval. |
| `PRJ-S1-ARCH-001` | Superseded/needs revalidation | Replace eight-layout/source-repeat assumptions with exact catalog lookup and new ownership. |
| `PRJ-S1-ACCEPT-001` | Invalidated as current authority | Rebuild cross-owner acceptance against the approved Base config/output boundary. |
| `PRJ-S1-PLAN-001` | Superseded | Execute the ordered revalidation plan in [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md) only after approval. |
| `PRJ-FL-G1-001` | Historical checkpoint only | Preserve `gate-1` learning history; do not treat it as approval of the replacement contracts. |

The prior Base revalidation task is invalidated for the new baseline. Existing
Gearbox and progression artifacts carry `needsRevalidation: true`. Historical
neutral/Base/Gearbox/progression outputs remain useful inputs but cannot open
Stage 2.

## Approved Gate 0 and next exit condition

The prior approval condition is satisfied by the exact developer sentence and
full commit recorded in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md). Screenshot,
resource, solver, balance and runtime gaps remain later-stage obligations and
were not converted into PASS claims.

Stage 1 contract revalidation is now active. Gate 1 remains closed until current
stable owners complete their ordered contracts/tests, meta-feature decisions are
approved or deferred, an independent coherence audit passes, the Gate 1
project-learning checkpoint validates and the developer explicitly approves
Gate 1. Stage 2 and runtime implementation remain closed.
