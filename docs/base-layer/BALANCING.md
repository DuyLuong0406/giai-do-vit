# Giải Đố Vít — Base Layer balancing

## Balance authority

All approved Gate 0 values are versioned in
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json).
Reference values retain `REF-BAL-*` provenance; the ten-level duration curve,
unified rack, rotation, locks, phases and target-first landscape composition are
approved target-first project decisions; their provenance remains explicit.

`expectedFirstClearSeconds` is a measurement target. It is never copied into a
countdown and is not a pass/fail rule.

## Fixed values

| ID | Setting | Value | Provenance / acceptance |
| --- | --- | --- | --- |
| `BAL-001` | Match group | 3 screws of one color | Target-first project proposal, compatible with source triple generation. |
| `BAL-002` | Palette | 5 source IDs: yellow, green, pink, orange, brown | Compiled-build static evidence. Target color rendering still needs asset/QC reconciliation. |
| `BAL-003` | Rack | 7 visible positions: 5 playable + 2 locked | Target-first project proposal. Full five playable slots with no pending triple fails. |
| `BAL-004` | Random algorithm | One `mulberry32-v1` stream; for each configured phase, one draw per triple plus phase-local Fisher–Yates draws; continue stream across phases | Project-added deterministic equivalent for one-phase layouts plus corrective per-phase scope for multi-phase entries. |
| `BAL-005` | Transfer | 0.4 s lift, 1.5 scale, 360°, 2400 units/s, 0.2 s settle | Source-compatible static evidence; no formal visual tolerance until Stage 2 QC. |
| `BAL-006` | Covered rejection | x `[-3,0,3,0]`, 0.05 s each, repeat 3 | Source-compatible static evidence; exact Cocos feel requires QC. |
| `BAL-007` | Rotation | `-180..180°`, `0.35°/px`, no inertia | Project proposal for Levels 2, 5 and 9. |
| `BAL-008` | Optional display countdown | 300 s, Levels 2–5, clamp at zero and continue | Project proposal based on target HUD; deliberately nonterminal. |
| `BAL-009` | Source boot target | 60 FPS | Compiled-build static evidence. No authored 30 FPS setting exists. |

## Ten-level first-clear curve

Time begins on the first frame when the fully validated board accepts input and
ends when the factual terminal state commits. Loading, selector time, result
acknowledgement and time spent outside the run are recorded separately.

| Level | Explicit geometry | Difficulty | Target seconds | Target time |
| ---: | --- | --- | ---: | ---: |
| 1 | one explicit 3-hole selection from `Customs1` | tutorial | 90 | 1:30 |
| 2 | full `Customs2` + rotation | tutorial | 120 | 2:00 |
| 3 | `Customs3` split 21/36 holes | medium | 180 | 3:00 |
| 4 | `Customs4` split 12/36 holes + lock 4 | medium | 180 | 3:00 |
| 5 | `Customs5` split 21/18 holes + rotation/zero lock | medium | 210 | 3:30 |
| 6 | full `Customs6` | medium | 180 | 3:00 |
| 7 | full `Customs7` | hard | 210 | 3:30 |
| 8 | full `Customs8` | hard | 240 | 4:00 |
| 9 | explicit `Customs2` reuse + rotation | medium | 180 | 3:00 |
| 10 | explicit `Customs3` reuse | hard | 210 | 3:30 |
| **Total** | 10 explicit entries | — | **1,800** | **30:00** |

The curve is deliberately non-monotonic where a mechanic is introduced or a
large source layout is reused. Stage 2 play evidence may justify a catalog
revision; changing the numbers requires a new config version and review.

## Measurement protocol and numeric band

Protocol `first-clear-interactive-to-terminal-v1` uses at least five qualified
players familiar with tap/drag mobile puzzles. Each player plays Levels 1–10 in
order with seed set `0`, `305419896`, and `3735928559` distributed across the
cohort. The first completed clear is measured; retries, failures, cancellations
and hints are recorded rather than discarded.

- Per-level median acceptance: target ±20%.
- Aggregate cohort median acceptance: 1,620–1,980 seconds (27:00–33:00), a
  deliberate ±10% product band around 30:00.
- Report each level median, P25/P75, failure/retry count, seed and aggregate.
- Any timer display is reported separately and never substitutes for measured
  play duration.

The project’s 20% creative-freedom policy concerns presentation where references
are silent. It is not the aggregate balance tolerance; the numeric bands above
are independently defined.

## Triple-count compatibility, solvability and capacity

Every phase has a positive hole count divisible by three. Revision 2 generates
and shuffles complete triples independently inside each phase while consuming
one stream in configured phase order. The semantic validator simulates all 13
phases for seeds `0`, `305419896` and `3735928559` and checks each per-color
count is divisible by three. This closes the confirmed global-scope defect in
which Level 3 seed 0 phase 1 received counts `2/4/6/5/4`.

That result is **triple-count compatibility**, not action-order solvability.
Schema/hash/reference/color-count validity cannot prove that coverage, random
order, locks and the five playable rack slots admit a legal clear. Stage 2
still requires a deterministic solver or approved legal replay for every
catalog entry and declared seed. Activation fails if any phase is unreachable,
a lock cannot reach zero, a required reference cannot resolve, or the rack rule
produces an unavoidable loss under the approved solution fixture.
