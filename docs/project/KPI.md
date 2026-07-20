# Giai Do Vit - KPI and measurable targets

## Status

These are targets from the corrected Gate 0 design baseline approved at full
commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`, not runtime results. The
catalog remains `runtimeApproved=false`; Stage 1 is active only for ordered
contract refreeze, while Gate 1, Stage 2 and runtime remain closed. No Cocos
implementation, solver/legal replay, Chrome comparison or player-duration
cohort has passed.

## Configuration integrity targets

| Metric | Approved Gate 0 design baseline | Current evidence |
| --- | ---: | --- |
| Config version | `2.0.0-gate0-candidate-source-aligned` | Present |
| Canonical digest | `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52` | PASS |
| Runtime approved | `false` | PASS |
| Explicit complete boards | 10 (`0..9`) | Present |
| Board mapping | `C1,C2,C3,C4,C5,C6,C7,C8,C3,C4` | Present |
| Unique source layouts | 8 | Hash-bounded |
| Unique source plates / holes / triples | 104 / 393 / 131 | PASS |
| Configured plates / holes / triples | 132 / 498 / 166 | PASS |
| Declared deterministic seeds | 3 | Present |
| Seeded complete-board checks | 30 | PASS |
| Seeded target-queue checks | 30 | PASS |
| Base audio cues | 5 | PASS |
| Semantic negative probes | 4 | PASS |
| Semantic assertions | 964 | PASS |
| Schema validation | strict AJV closed shape | PASS |
| Modulo/formula/default/generated lookup paths | 0 | Required |
| Screenshot/OCR/scene/prior-output config paths | 0 | Required |

Validator identities:

- schema SHA-256:
  `79c16dbbdfaecd91db5f918e1ece6d8823abed018c4d5009cb8de855307e3ab3`;
- catalog file SHA-256:
  `3bab8442e93b2bdcbffa2e7c0e3388b7849ffec82051a5ee3bc422e6afd90050`.

Schema and semantic PASS establish candidate configuration integrity only.
They do not approve runtime, prove a legal tap sequence or prove that every seed
can be cleared. Before Stage 2 activation, every approved board/revision must
receive a solver proof or deterministic legal replay across the required seed
matrix.

## Provisional first-clear duration hypothesis

| Level | Candidate target | Status |
| ---: | ---: | --- |
| 1 | 75 s | provisional, unmeasured |
| 2 | 105 s | provisional, unmeasured |
| 3 | 200 s | provisional, unmeasured |
| 4 | 175 s | provisional, unmeasured |
| 5 | 150 s | provisional, unmeasured |
| 6 | 175 s | provisional, unmeasured |
| 7 | 235 s | provisional, unmeasured |
| 8 | 310 s | provisional, unmeasured |
| 9 | 200 s | provisional, unmeasured |
| 10 | 175 s | provisional, unmeasured |
| **Candidate total** | **1,800 s / 30:00** | **arithmetic hypothesis only** |

Later aggregate acceptance is 1,620-1,980 seconds (27:00-33:00), and requires:

- at least five qualified players;
- every player to run all three declared seeds `0`, `305419896` and
  `3735928559`;
- catalog version, digest, level revision, seed, build and browser/device
  profile recorded with every attempt;
- measurement from interactive-board-ready to settled Base pass;
- failures, retries and cancellations retained in the dataset rather than
  excluded or reported only as successful clears;
- per-level and aggregate distributions reported alongside the acceptance
  decision.

The values above are not measured source facts, not a per-board countdown and
not a terminal condition. Runtime time-limit behavior is forbidden by this
candidate.

## Source-aligned mechanic KPIs

- Primary gameplay gesture count: one (`tap`).
- Active target boxes: exactly three.
- Slots per target box: exactly three.
- Temporary tray slots: exactly five.
- Color palette entries: five.
- Whole-board color inventory: every color count remains divisible by three.
- Target queue: derived from reverse assigned traversal occurrences 1, 4, 7,
  and so on; never separately randomized.
- Failed covered taps: zero puzzle mutation.
- Missing/invalid/integrity-failing catalog entries: zero interactive nodes.
- Base result payload: zero reward, progression, save, route or UI instruction
  fields.
- Base audio cues: background, booster-collect, fly-back, treasure-click and
  ban; win/lose remain Post-owned.

## Player-visible evidence and quality targets

Current catalog evidence:

- `REF-RT-001..011`: bounded original-runtime visual/game-feel targets;
- `REF-RT-012`: console-only, `visualTarget=false`;
- `USER-PORTRAIT-001..011`: eleven unique, hash-bounded portrait targets;
- portrait target counts for Levels 1-10:
  `0, 0, 5, 4, 2, 0, 0, 0, 0, 0`;
- Level 5 gameplay portrait coverage: zero;
- `USER-PORTRAIT-004`: comparison blocked pending a provenance-recorded crop
  that preserves the source PNG.

Quality state:

| Metric | Current value |
| --- | --- |
| Reference catalog integrity | PASS |
| Production resource preflight | `BLOCKED_NOT_STARTED` |
| Machine quality check | absent |
| Cocos Browser Preview reviewed | no |
| Google Chrome comparison PASS | no |
| Player-visible Gate 0/implementation PASS | no |

Every later player-visible slice must have a task-specific Target Output Pack
and Resource Report before activation, then actual Cocos Browser Preview
evidence in Google Chrome at a recorded config/digest/seed/scenario/viewport.
The QC owner must independently compare visual fidelity, game feel and balance;
zero open critical/high `FIX_REQUIRED` findings are allowed at a gate.

The default 20% creative freedom applies only to presentation details on which
all authorized references are silent. It is not a fidelity, mechanic, timing or
balance tolerance.

## Runtime and package targets

- Cocos Creator version: 3.8.8.
- Source-aligned design profile: portrait `720 x 1280`, Vietnamese, 60 FPS.
- Responsive/safe-area viewports: task-specific and QC-approved later; PNG
  native dimensions are not browser viewports.
- Identical valid candidate input intent `{ levelIndex, randomSeed }`, approved
  catalog digest and runtime version must later produce identical initial build,
  assignment and target-queue traces.
- Production runtime reads zero files from `docs`, `inputs`, `.agent-work` or an
  external framework checkout.
- Runtime resource paths remain null until approved import/preflight.
- Final deliverables, only after Gate 5, remain
  `deliverables/cocos-project/` and `deliverables/web-standalone.zip`.

No numeric package-size ceiling or formal frame-time percentile is currently
evidenced. Record actual values during later validation rather than inventing a
Gate 0 threshold.

## Unopened product metrics

DAU, retention rate, ads, monetization, currency, energy, shop conversion,
badge/map progression and remote-service KPIs are not approved. Any later
feature must receive its own stable owner, balancing surface and acceptance
evidence before implementation.
