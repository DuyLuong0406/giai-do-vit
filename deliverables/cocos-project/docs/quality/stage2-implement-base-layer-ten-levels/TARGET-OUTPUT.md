# Stage 2 Base Layer — Target Output Pack

## Pre-implementation verdict

**TARGET READY.** This pack defines the independently testable, player-visible
target for producer task `stage2-implement-base-layer-ten-levels`, owned by the
stable `base-layer-agent`, under quality check
`qc-stage2-base-layer-ten-levels`. It does not approve implementation output.
Actual acceptance still requires Cocos Browser Preview evidence captured in
Google Chrome and a later QC round with no open findings.

The effective `creative_freedom_percent` is **20%**. It permits minor
presentation polish only; it is not a visual, timing, mechanics or balance
tolerance.

## Authority and exclusions

Target authority, in descending order:

1. the validated canonical package under `inputs/game-reference`, its compiled
   main pack and its exact UUID/native-file links;
2. original runtime checkpoints `REF-RT-003..011` described by
   [RUNTIME-EVIDENCE.md](../../reference/product/RUNTIME-EVIDENCE.md) and bound
   by the [capture manifest](../../reference/evidence/runtime/capture-manifest.json);
3. the bounded Level 3/4 gameplay stills in the
   [portrait manifest](../../reference/evidence/user-portrait-targets-20260720/manifest.json);
4. the approved project-owned ten-entry catalog and Base contracts under
   `docs/base-layer`.

`game-reference-supplement-20260720` is withdrawn and excluded. No screenshot,
OCR, captured output, source repeat formula, modulo lookup or generated default
may become executable level data. Portrait images are comparison targets only
and must never ship as art.

## Target runtime profile

| Field | Required target |
| --- | --- |
| Runtime | Cocos Creator 3.8.8 Browser Preview through the pinned project extension |
| Evidence browser | Google Chrome; preview URL queried from the extension, never guessed |
| Primary viewport | `720 × 1280`, portrait, DPR `1` |
| Frame target | 60 FPS |
| Locale | Vietnamese |
| Input | tap only; no drag or rotation |
| Run input | exact immutable `{ levelIndex, randomSeed }` |
| Required seeds | `0`, `305419896` (`0x12345678`), `3735928559` (`0xdeadbeef`) |
| Config identity | exact ten-entry catalog; no runtime fallback |
| Lab | dockable Base Layer Lab using the same production API and adapters |

Responsive layouts may preserve the source design space, but the primary
acceptance capture is the exact profile above. No responsive safe-area rule is
invented from absent evidence.

## Required flow slices and observable checkpoints

### S2-BL-00 — Loader, builder, solver and Lab

- Selecting one exact configured index and seed resolves only that entry,
  validates schema/integrity/referenced layout, constructs the complete board
  and exposes seed plus replay checksum.
- Missing, malformed or integrity-failing config terminates before interaction
  with the typed Stage 1 error; no partial board, generated default or previous
  output is shown.
- The Lab must exercise the same production loader, domain, run controller and
  presentation adapter as the game path.
- Legal solver/replay evidence must cover all ten levels × all three seeds;
  read-only `30/30` planning witnesses are not production acceptance.

### S2-BL-01 — Board entry

- The full portrait gameplay view appears at `720 × 1280`: pale cyan
  background, close control, centered `Cấp độ N` label, three target boxes,
  five-slot tray, exact source board and progress presentation.
- Levels `1..10` load as complete explicit boards:
  `Customs1..Customs8`, then explicit `Customs3` and `Customs4` repeats.
- Level 3 entry must be compared with `USER-PORTRAIT-002`; Level 4 entry with
  `USER-PORTRAIT-007`. `REF-RT-003` is the clean Level 1/2 composition target.
- At entry the correct screws, plate ordering, coverage and target queue are
  derived from the injected seed. No selector, lock state, `X2`, reward or
  result panel appears inside Base.

### S2-BL-02 — Covered rejection and accepted transfer

- A covered screw is not removed and mutates no puzzle state. It performs the
  source horizontal rejection pattern and plays `ban`; compare `REF-RT-005`.
- A legal tap reserves exactly one destination before source removal, lifts and
  scales the screw, spins it, flies to the reserved target/tray slot, settles,
  commits once and plays the mapped opening/flight cues; compare `REF-RT-004`.
- Duplicate taps, late callbacks, failed transfer and cancellation cannot
  double-commit. Reservation failure rolls back without orphaning a screw.

### S2-BL-03 — Boxes, tray, drain and progress

- Exactly three active boxes have three slots each. The first active matching
  color with a free unreserved slot wins; otherwise the first free tray slot
  among exactly five is reserved.
- Completing a target box runs its shake/depart/replacement sequence, updates
  progress once and drains compatible tray screws transactionally; compare
  `REF-RT-006` and `REF-RT-007`.
- Progress updates only for a completed three-screw target box. `REF-RT-008`
  supplies the observable 40/60/80/final sequence for Level 1. Level 3 stills
  at 0/31/84 and Level 4 at 0/68 are bounded composition/progress comparisons,
  not sources for numeric config.

### S2-BL-04 — Terminal and exit/cancel facts

- Pass occurs only after all remaining color counts are nonpositive and every
  transaction is settled. Base returns factual `passed` output and stops before
  any Gearbox result/reward panel.
- Failure occurs only when all five tray slots are committed, no reservation is
  outstanding and transactions are settled. Base returns factual `failed`
  output and stops before the source failure modal (`REF-RT-010`).
- Close requests exit through the typed Base boundary. Resume leaves the exact
  run intact; confirmed exit returns typed cancellation with no normal run
  output. The source modal itself belongs to Gearbox (`REF-RT-011`).
- All terminal paths settle once. Late callbacks and repeated requests cannot
  change an already settled result.

### S2-BL-05 — Ten-level matrix, replay, performance and Base-only web smoke

- Run and replay all `10 × 3 = 30` level/seed cases through production APIs.
  Each replay must preserve the configuration identity, action trace and final
  checksum.
- Smoke-test a Stage 2 Base-only web build for boot, exact level loading, tap,
  rejection, target/tray transfer and terminal facts. It is QC evidence only,
  not `deliverables/web-standalone.zip`.
- Record frame-time/performance facts and verify no visible layer/plate is lost
  when Level 8 reaches the maximum source complexity.

## Frozen visual geometry

All coordinates are in the source `720 × 1280` design space.

| Element | Required serialized geometry |
| --- | --- |
| Root / background | root `(360,640)`, size `720×1280`; background `720×1280` |
| HUD panel | `(0,415)`, `720×550` |
| Target container | `(0,-34.265)`, `524×200` |
| Target boxes | x `[-178,0,178]`, node `168×100`, frame `84×240` |
| Box holes | `(-40,-26)`, `(40,-26)`, `(0,26)`, each `40×40` |
| Tray | `(0,-213.51)`, `336×40`; slot x `[-128,-64,0,64,128]`, each `40×40` |
| Close | `(-311.933,163.205)`, `70×70` |
| Level-title background | `(0,132.238)`, `200×40` |
| Progress | `(278.305,-214.864)`, `148×96`; bar child `(0,-48)`, anchor `(0.5,0)`; label `(-11,-37.591)` |
| Game content | `(0,-163.187)` |

The eight layout JSON files under `docs/reference/base-layer/source-layouts`
own complete plate positions, rotations, scales, layer order and the Level 8
root x-offset `-26`. Screenshots never override them.

## Frozen visual color binding

The Stage 1 logical palette IDs remain immutable, but presentation must bind
their source enum to the actual decoded source frames below. The older semantic
labels in `docs/reference/base-layer/ASSET-AUDIT.md` do not override this
direct UUID/image result.

| Source enum | Frozen logical ID | Visible screw | Screw frame | Target frame |
| ---: | --- | --- | --- | --- |
| 0 | `yellow` | pink | `pz_1` / asset 70 | `di_1` / asset 67 |
| 1 | `green` | yellow | `pz_2` / asset 73 | `di_2` / asset 77 |
| 2 | `pink` | orange | `pz_3` / asset 69 | `di_3` / asset 29 |
| 3 | `orange` | green | `pz_4` / asset 25 | `di_4` / asset 27 |
| 4 | `brown` | brown | `pz_5` / asset 57 | `di_5` / asset 39 |

`di_6` / asset 8 is the supplied cyan/unassigned fallback frame. It must be
imported because it belongs to the serialized Base family, but cannot replace
one of the five frozen runtime bindings.

## Game-feel target

| Behavior | Required value / observable result |
| --- | --- |
| Transfer lift/rotate | `0.4 s`, scale `1.5`, spin `360°` |
| Transfer speed | distance / `2400` design-units per second |
| Settle | `0.2 s` |
| Covered rejection | x `[-3,0,3,0]`, `0.05 s` per segment, repeat `3` |
| Full-box shake | offsets `[4,-8,4]`, durations `[0.05,0.1,0.05]`, repeat `3` |
| Completed box departure | y `0→500` in `0.3 s` |
| Replacement | delay `0.1 s`; y `500→0` in `0.1 s`; activation `0.1 s` |
| Layer maintenance | every `1 s`; destroy below local y `-900` |
| Visibility | inclusive `top..top-3` = four layers |
| Dynamics | inclusive `top..top-1` = two layers |

Input response, easing, collision feel, audio overlap and final mix are judged
from current Chrome evidence. No numeric tolerance exists beyond the approved
values; QC must not invent one.

## Balance and deterministic outcomes

- Ten configured boards total 132 plates, 498 holes and 166 triples.
- Whole-board colors are constructed as complete triples, selected from the
  five-value logical palette, Fisher–Yates shuffled with injected
  `mulberry32-v1-project-normalization`, then assigned in reverse runtime-hole
  traversal.
- Target queue emits colors at per-color occurrences 1, 4, 7 and so on in the
  same traversal. The first three initialize the serialized box order.
- Progress bar = `1 - remainingScrews / totalScrews`.
- Progress label = `100 - ceil(remainingScrews / totalScrews * 100)`.
- The five-slot committed/no-reservation condition is the only tray-full
  failure. Provisional per-level seconds sum to 1,800 but create no timer.
- The later 27–33 minute target needs at least five qualified players × all
  three seeds, including retries/failures/cancellations; it cannot pass at this
  preflight or from the 1,800-second hypothesis alone.

## Required Chrome evidence per QC round

For each applicable flow slice, capture distinct target/reference and actual
evidence. At minimum:

1. clean entry for Levels 1, 2, 3, 4 and the highest-complexity Level 8;
2. one covered rejection sequence;
3. accepted matching transfer: before, lift, flight, insert and settle;
4. nonmatching transfer and tray settle;
5. compatible tray drain plus target-box completion/replacement;
6. progress checkpoints and last Base frame before Gearbox Post;
7. full-tray factual failure before Gearbox modal;
8. exit request, resume and confirmed Base cancellation;
9. loader error state; and
10. one proof record for every level/seed replay, with focused screenshots for
    visually unique source layouts.

Comparison must report visual fidelity, game feel and balancing separately.
Editor screenshots are supplemental only.

## Allowed and forbidden deviations

Allowed within 20% creative freedom:

- non-mechanical organization of Lab controls and diagnostic overlays;
- invisible code/runtime optimizations that preserve exact observable output;
- small responsive padding outside the primary profile when source-safe and
  separately QC-verified.

Forbidden:

- changing complete geometry, plate ordering, colors, art identity, target or
  tray capacity, timing, input, config, seed, formulas, balance or flow;
- flattening screenshots into UI, inventing assets or silently substituting
  important art/audio/font;
- adding selector/progression, rewards, `X2`, result panels, navigation,
  persistence, ads, analytics or platform side effects to Base;
- claiming a source win/lose modal or result audio as Base output; or
- using withdrawn-supplement landscape/timer/drag/rack/lock/meta behavior.

## Pre-implementation acceptance mapping

| QC acceptance ID | Preflight evidence |
| --- | --- |
| `QC-S2-PREFLIGHT-TARGET-001` | Observable entry/action/result/error targets and all six Stage 2 slices are defined above. |
| `QC-S2-PREFLIGHT-RESOURCE-001` | `RESOURCE-REPORT.md` and `RESOURCE-MANIFEST.json` close the required Base inventory with no important missing item. |
| `QC-S2-PREFLIGHT-GEOMETRY-001` | Source UI and plate/layout geometry are frozen without screenshot reconstruction. |
| `QC-S2-PREFLIGHT-AUTHORITY-001` | Canonical package/runtime/portrait/config precedence and withdrawn-supplement exclusion are explicit. |
| `QC-S2-PREFLIGHT-BOUNDARY-001` | Base-only terminal facts, ownership exclusions and Stage 2 web-evidence boundary are explicit. |

Preflight result expected after machine validation: **ready-for-implementation**.
Player-visible verdict remains **NOT YET REVIEWED**.

