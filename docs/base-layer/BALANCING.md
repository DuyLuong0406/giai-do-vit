# Giải Đố Vít — Base Layer balancing

## Status

The ten first-clear values are a **provisional, unmeasured tuning hypothesis**.
They help test the product intent of approximately thirty minutes; they are not
runtime limits and cannot cause pass or failure. Corrected Gate 0 approved this
curve only as the Stage 1 contract baseline; changing it now requires a new
catalog version/revision and later evidence.

## Fixed source-aligned values

| ID | Setting | Value | Authority |
| --- | --- | --- | --- |
| `BAL-001` | Match group | 3 equal-color screws | compiled-build static evidence |
| `BAL-002` | Palette | yellow, green, pink, orange, brown | compiled-build static evidence |
| `BAL-003` | Destination capacity | 3 active boxes × 3 slots; 5 temporary slots | static plus observed runtime |
| `BAL-004` | Color construction | complete triples for the whole board, Fisher–Yates, reverse hole traversal | compiled-build static evidence |
| `BAL-005` | Random source | injected uint32 seed with Mulberry32 normalization; fresh production seed allowed | project normalization |
| `BAL-006` | Input | tap only; covered screw rejects | static plus observed runtime |
| `BAL-007` | View | portrait 720×1280, Vietnamese, source target 60 FPS | static plus observed runtime |
| `BAL-008` | Plate lifecycle | visible top-window 3, dynamic top-window 1, poll 1 s, remove below Y −900 | compiled-build static evidence |
| `BAL-009` | Target-color queue | emit on each color occurrence 1, 4, 7… in reverse assignment traversal; first three initialize serialized boxes, remaining values replace in that order | compiled-build static evidence |

## Provisional ten-board curve

Time is measured from the first frame when the validated board accepts input to
the settled Base pass. Loading, selection and result acknowledgement are
reported separately.

| Level | Full board | Plates | Holes | Triples | Expected seconds |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | `Customs1` | 4 | 15 | 5 | 75 |
| 2 | `Customs2` | 6 | 24 | 8 | 105 |
| 3 | `Customs3` | 15 | 57 | 19 | 200 |
| 4 | `Customs4` | 13 | 48 | 16 | 175 |
| 5 | `Customs5` | 11 | 39 | 13 | 150 |
| 6 | `Customs6` | 13 | 48 | 16 | 175 |
| 7 | `Customs7` | 18 | 69 | 23 | 235 |
| 8 | `Customs8` | 24 | 93 | 31 | 310 |
| 9 | explicit `Customs3` repeat | 15 | 57 | 19 | 200 |
| 10 | explicit `Customs4` repeat | 13 | 48 | 16 | 175 |
| **Total** | **10 boards** | **132** | **498** | **166** | **1,800** |

The non-monotonic values follow board size and the direct product target; they
are hypotheses, not measured difficulty labels.

## Required measurement protocol

Duration acceptance requires all of the following later evidence:

- at least five qualified players familiar with tap-based mobile puzzles;
- each player runs all ten entries with all three declared seeds: `0`,
  `305419896` and `3735928559`;
- failures, retries, cancellations and incomplete attempts remain in the raw
  record rather than being silently discarded;
- record per-level duration, total duration, seed, retry count and terminal
  outcome;
- report median plus P25/P75 for every entry and aggregate;
- accept the product target only if the measured aggregate result is within
  1,620–1,980 seconds (27–33 minutes) under the approved statistic;
- preserve raw anonymized run records and the catalog/version/digest used.

No current playtest satisfies this protocol. The candidate therefore remains
`provisional-unmeasured` regardless of its exact 1,800-second sum.

## Determinism and solvability

For fixed seed, catalog digest and runtime version, color generation must be
byte-repeatable. Every configured hole count is divisible by three and the
validator confirms per-color counts remain multiples of three for ten boards ×
three seeds. It also confirms 30 derived target queues: each has
`holeCount / 3` entries, the correct per-color multiplicity, its first three
entries as the initial active boxes and its remainder as the replacement
queue.

That proves inventory compatibility only. It does not prove a legal tap order
under coverage, active-box colors and five temporary slots. Stage 2 still needs
an approved legal replay or deterministic solver for every entry and declared
seed before runtime activation.
