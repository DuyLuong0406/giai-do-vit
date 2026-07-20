# Giai Do Vit - Replacement Gate 0 acceptance

## Gate status

Current status is **EVIDENCE_READY / REPLACEMENT_GATE_0_PENDING**. The checks in
this document establish that a coherent ten-level design package exists. They do
not approve Gate 0, reactivate Stage 1 or prove a playable Cocos build.

Historical Gate 0 commit `9792254` and Stage 1 proposal commit `203bda5` remain
reviewable history but are not current acceptance authority.

## Current project acceptance index

| ID | Requirement | Owning evidence | Current status |
| --- | --- | --- | --- |
| `PRJ-G0-REOPEN-001` | Replacement Gate 0 explicitly supersedes the old eight-layout/repeat and portrait baseline; later stages stay closed. | [`GATE-0-CORRECTIVE.md`](GATE-0-CORRECTIVE.md), [`SCOPE.md`](SCOPE.md) | Ready for developer decision; not approved |
| `PRJ-G0-CONFIG-001` | A selected run resolves one exact, complete, validated Base-owned config entry before interaction; no modulo/default/generated/screenshot/prior-output fallback. | Base `BL-CONFIG-001/002`; [`../base-layer/LEVEL-CONFIG.md`](../base-layer/LEVEL-CONFIG.md); schema and proposed catalog | Design and semantic evidence PASS; runtime evidence pending |
| `PRJ-G0-LEVELS-001` | Exactly ten entries `level-01..level-10` exist; Levels 9/10 are explicit; source eight-layout facts remain traceable. | Reference `REF-LEVEL-001`; Base `BL-LEVEL-001/002`; [`../base-layer/LEVEL-CATALOG.md`](../base-layer/LEVEL-CATALOG.md) | Catalog evidence PASS; legal-play proof pending |
| `PRJ-G0-DURATION-001` | Ten first-clear targets total 1,800 seconds; aggregate measured median is 27-33 minutes and each level median is within +/-20%. | Base `BL-DURATION-001`; [`../base-layer/BALANCING.md`](../base-layer/BALANCING.md) | Curve/schema PASS; player cohort pending |
| `PRJ-G0-TARGETS-001` | All 15 supplied target PNGs are normalized, coverage/gaps are explicit and images are QC-only metadata. | Reference `REF-TARGET-001`; QC `QC-TARGET-001..004`; [`../quality/stage0-level-config-baseline/TARGET-OUTPUT.md`](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md) | Target inventory PASS; Cocos comparison pending |
| `PRJ-FL-G0-CORRECTIVE-001` | Project learning records the corrective semantic-audit lesson without authorizing framework mutation. | [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml), checkpoint `gate-0-corrective-20260720` | Must validate at handoff |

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

## Replacement Gate 0 pass condition

The project can request an explicit developer PASS only when:

- all six current project acceptance rows are traceable and validators are
  green;
- the ten-level model, 30-minute measurement contract, landscape target and
  Base/external ownership are explicitly accepted;
- screenshot/QC/resource/solver/balance gaps remain visible as later-stage
  obligations;
- project-learning validation passes without any framework mutation authority;
- Stage 1 stays closed until the developer's approval message is recorded.

Documentation readiness is not self-approval. The next unopened gate is the
replacement Gate 0 developer decision.
