# Stage 0 level-config target output baseline

## Status and authority

This is the QC-owned target catalog for the reopened Stage 0. It is **not** a
Cocos implementation capture, a runtime configuration source, a resource
preflight pass, or a player-visible `PASS` verdict.

- Producer scopes affected later: Base Layer level loading/presentation,
  Gearbox result and selection presentation, and level progression.
- Source: supplemental package
  `giai-do-vit-level-targets-20260720`, artifact
  `level-output-target-screenshots`.
- Authority: `visual-reference`, supplied with a developer intended-design
  brief. The images become product targets only if the replacement Gate 0
  approves the conflicts recorded below.
- Effective presentation freedom: 20%, only where every approved reference is
  silent. It never changes mechanics, level data, flow, timing, balance,
  economy, text meaning, hit areas or required visual identity.
- Exact file metadata and duplicate aliases are machine-readable in
  [TARGET-MANIFEST.json](TARGET-MANIFEST.json).

The hard boundary is:

```text
immutable screenshots -> observable QC checks
approved level config  -> Cocos level construction
actual Cocos run        -> factual run output and Chrome evidence
```

Pixels, OCR results, captured object positions and visible output must never be
read at runtime or converted implicitly into level configuration. A level is
valid only when its approved configuration can construct it without any target
image or previous `RunOutput`.

## Acceptance for this catalog

| ID | Stage 0 result |
| --- | --- |
| `QC-TARGET-001` | All 15 supplied PNGs have a stable ID, exact path, byte count, dimensions and SHA-256; images 12–14 are explicitly preserved as one byte-identical group. |
| `QC-TARGET-002` | Direct target coverage is mapped for Levels 1–5 and progression-map-only coverage for Levels 6–9; Level 10 is explicitly recorded as having no supplied image. |
| `QC-TARGET-003` | A future ten-level QC matrix requires visual fidelity, game feel and balancing evidence from Cocos Browser Preview in Google Chrome. |
| `QC-TARGET-004` | Reference targets are separated from runtime resources/configuration; unresolved resource and baseline conflicts remain blocked rather than being called ready. |

## Target checkpoints

The pixel sizes below are immutable **source-image canvas sizes**, not proof of
the browser viewport that produced them. All 15 canvases are landscape; the
underlying browser dimensions, device scale factor and any prior crop are
unknown.

| Target ID | Artifact | Source canvas | Observable checkpoint |
| --- | --- | --- | --- |
| `L01-TUTORIAL` | `IMG-TGT-001` | 966×545 | Centered `Level 1`; `Match 3 Colors`; vertical wood piece with three cyan screws; hand on lower screw; a single seven-position row with five visibly open and two visibly locked positions; milestone locks below. |
| `L01-RESULT` | `IMG-TGT-002` | 1194×543 | Dimmed board; `Epic!`; heart-eyes face over radial rays; green `+50` coin action. |
| `L02-ROTATE-TUTORIAL` | `IMG-TGT-003` | 958×541 | Timer `04:58`, restart, `Level 2`, coin total `50`; `Drag to rotate`; layered wood/metal assembly, horizontal arrows and hand; tray/milestones. |
| `L02-RESULT` | `IMG-TGT-004` | 1194×543 | Same result composition family as Level 1 with heart-eyes face and `+50`. |
| `L03-BOARD-A` | `IMG-TGT-005` | 960×539 | Timer `04:54`, coin `100`, one green/one gray progress dot; vertical wood plus translucent inset plate and colored screws. |
| `L03-BOARD-B` | `IMG-TGT-006` | 965×541 | Later state at `04:29`, two green progress dots; remaining translucent U-shaped plate with orange/cyan screws. |
| `L03-RESULT` | `IMG-TGT-007` | 959×537 | `Epic!`, star-eyes face, radial rays and `+50`. |
| `L04-BOARD` | `IMG-TGT-008` | 970×542 | Timer `04:40`, coin `150`, two green progress dots; purple/blue linked assembly, yellow screws and gray numeric lock marked `4`. |
| `L04-RESULT` | `IMG-TGT-009` | 964×537 | `Epic!`, kiss face, radial rays and `+50`. |
| `L05-BOARD-A` | `IMG-TGT-010` | 958×536 | Timer `03:41`, coin `200`, one green/one gray dot; wood pyramid, gray frame and numeric lock marked `0`; two yellow tray pieces; bottom booster count `2`. |
| `L05-BOARD-B` | `IMG-TGT-011` | 962×542 | Later state at `03:04`, two green dots; reoriented pyramid/frame assembly with several colored screws visible around the frame. |
| `L05-RESULT` | `IMG-TGT-012` | 968×541 | `Epic!`, star-eyes face, radial rays, `+50`, and faint prior-board imagery at the sides. `IMG-TGT-013` and `IMG-TGT-014` are exact duplicate aliases, not extra states. |
| `MAP-L06-L09` | `IMG-TGT-015` | 967×529 | Progression map with Level 6 active/green, Level 7 red `HARD`, Levels 8–9 gray/locked, central `PLAY`, energy/currency/settings header and Shop/Start footer. It proves no gameplay board for Levels 6–9. |
| `L10-NO-IMAGE` | none | none | The requested ten-level catalog has no supplied image for Level 10. Its target must come from approved GD/config and reused style rules, with any deliberate choices documented. |

### Duplicate finding

`IMG-TGT-012`, `IMG-TGT-013` and `IMG-TGT-014` each contain 73,829 bytes,
measure 968×541, and share SHA-256
`a1a9cc342f936940154b05a1f44fe29413f875f005e20193dd5798b5cd36c5e2`.
They count as three supplied artifacts but only one distinct visual checkpoint.

## Entry, action, result and error states

| Flow slice | Entry | Action evidence | Required result evidence | Missing/error evidence |
| --- | --- | --- | --- | --- |
| Level 1 | `L01-TUTORIAL` | Still image indicates tapping the lower screw and matching three colors; it does not establish response time or full rules. | `L01-RESULT` after the approved config is solved. | No failure, blocked tap or retry target was supplied. |
| Level 2 | `L02-ROTATE-TUTORIAL` | Still image explicitly indicates horizontal drag-to-rotate; actual gesture mapping, angular range and easing must come from approved GD/config. | `L02-RESULT`. | No invalid-drag, limit or failure target was supplied. |
| Level 3 | `L03-BOARD-A` | Approved play must reach `L03-BOARD-B` through legal actions; images establish state order only, not elapsed-time rules. | `L03-RESULT`. | No failure target was supplied. |
| Level 4 | `L04-BOARD` | Numeric lock and linked colored structure must behave according to approved configuration; the still does not define lock semantics. | `L04-RESULT`. | No unlocked intermediate or failure target was supplied. |
| Level 5 | `L05-BOARD-A` | Legal play must reach `L05-BOARD-B`; the two captures indicate a substantial orientation/visibility change but do not define its implementation. | Canonical `L05-RESULT`; duplicate aliases prove no extra result variant. | No failure target was supplied. |
| Progression | Map checkpoint after the approved prior clear state. | Selection/Play behavior must be defined by Gearbox/progression contracts. | `MAP-L06-L09` composition. | Locked click, Level 10 node and alternate map states were not supplied. |

No still image establishes animation duration, easing, hit area, haptics, audio,
physics, frame ordering, countdown failure or randomization. Future criteria for
those properties must cite approved owning specifications and runtime evidence.

## Target-versus-compiled-bundle conflicts

The original playable package and these new screenshots are different evidence
authorities. The screenshots are developer-supplied intended visual/product
targets pending replacement Gate 0; they are not retroactively labelled as
facts observed from the compiled package.

| Topic | New target screenshots | Original compiled reference evidence | Gate 0 requirement |
| --- | --- | --- | --- |
| Tray/targets | One seven-position tray row, five visibly open and two visibly locked; no three colored target boxes shown. | Three active color target boxes plus a separate five-slot temporary tray. | Approve which mechanic is canonical and update config/acceptance; visual similarity cannot reconcile it. |
| Time | Gameplay frames show values such as `04:58`, `04:54`, `04:29`, `04:40`, `03:41`, `03:04`. | Base documentation records no normal countdown loss or time-based difficulty. | Decide whether the label is a timer, what it controls, and its config/terminal semantics. A still image cannot authorize a timeout. |
| Input | Level 2 says `Drag to rotate`. | Compiled flow is tap-an-exposed-screw; no drag-to-rotate input rule was established. | Approve rotation as a configured mechanic or remove it from the product target. |
| Locks/boosters | Numeric locks `4`/`0`, milestone locks and a booster count `2` are visible. | No matching Base mechanic/config was established. | Define ownership and exact behavior/config or mark as decorative/out of scope. |
| Copy | English `Level`, `Match 3 Colors`, `Drag to rotate`, `Epic!`. | Captured build renders Vietnamese selector, board, result and exit copy. | Approve localization/copy authority. |
| Result/economy | Green `+50` coin action and running coin totals `50/100/150/200`. | Compiled build exposes `C_CustomsReward`/first-clear handoff value `2`; it proves no wallet or coin economy. | Do not infer a wallet. Approve presentation-only copy or add an owned economy contract/config explicitly. |
| Progression bounds | Map directly pictures Levels 6–9, with Level 7 hard and 8–9 locked. | Compiled selector browses display Levels 1–51 and accepts the evidenced initialized display Level 52 state. | Approve the ten-level product bound and migration/progression consequences. |
| Orientation | Every new target file is landscape. | Current project scope says portrait design resolution 720×1280. | Approve a viewport/orientation contract and safe-area behavior before runtime preflight. |

## Capture and comparison protocol

1. Preserve every source image full-frame and unchanged. Any diagnostic crop
   must record its rectangle and link back to the full source; it cannot replace
   the target.
2. Source canvas dimensions are comparison metadata, not an inferred browser
   viewport. Before implementation, project/GD owners must approve the Cocos
   Browser Preview viewport, orientation, scale and safe areas.
3. Run the approved level config through the same production Base API used by
   the game and the Base development Lab. A screenshot mock or manually arranged
   scene is not actual evidence.
4. Open the Cocos Browser Preview URL in Google Chrome. Record Chrome version,
   URL, viewport, device scale factor, level config ID/revision, seed, input
   scenario and capture time.
5. Capture entry, action/intermediate, result and all required error checkpoints.
   Keep reference, target and actual evidence in separate paths.
6. Compare visual fidelity, game feel and balancing independently. No raw pixel
   difference threshold is invented; approved layout/timing/balance tolerances
   must come from owning specs.
7. Return `FIX_REQUIRED` for any required mismatch. Only a current Chrome round
   with all required dimensions passing can return `PASS`.

## Future ten-level QC matrix

The developer target is ten authored/configured levels and about 30 minutes of
total first-clear gameplay. Thirty minutes across ten levels implies an
arithmetic planning mean near three minutes per level, but it is **not** a
per-level limit and is not a countdown rule. The Base/GD owner must approve the
measurement protocol and numeric acceptance band. The 20% creative-freedom
value must not be reused as a 24–36 minute balance tolerance.

| Level | Direct visual reference | Visual-fidelity review | Game-feel review | Balancing review |
| --- | --- | --- | --- | --- |
| 1 | Tutorial + result | Tutorial hierarchy, wood plate, cyan screws, tray/milestones, result overlay. | Tap responsiveness, tutorial gating and feedback from approved spec. | First-clear duration plus configured objective/complexity contribution to aggregate session. |
| 2 | Rotation tutorial + result | Layered assembly, drag instruction/arrows, HUD and result. | Drag sampling, rotation range/easing, screw interaction and feedback from approved spec. | Duration, move/interaction burden and failure pressure from config. |
| 3 | Two board states + result | Both staged plate compositions, progress dots, HUD and result. | State transition ordering, responsiveness, plate reveal/motion and feedback. | Duration and configured staged complexity. |
| 4 | Board + result | Linked colored assembly, numeric lock, HUD and result. | Lock response/unlock sequence and interaction feedback from approved spec. | Duration and configured lock burden. |
| 5 | Two board states + result | Pyramid/frame states, tray/booster, HUD and result. | Orientation/visibility transition, interaction response and result transition. | Duration and configured multi-state complexity. |
| 6 | Progression-map node only | Map node/status plus a new approved board target derived from config/style contract. | Complete production interaction scenario; no still-image timing oracle exists. | First-clear duration and difficulty progression. |
| 7 | Progression-map hard node only | Red `HARD` node/map state plus approved board target. | Complete production interaction scenario and hard-level feedback. | First-clear duration and evidence that hard designation is reflected by approved metrics. |
| 8 | Progression-map locked node only | Locked map node plus approved board target after unlock. | Locked selection and later playable interaction scenarios. | First-clear duration after unlock and curve continuity. |
| 9 | Progression-map locked node only | Locked map node plus approved board target after unlock. | Locked selection and later playable interaction scenarios. | First-clear duration after unlock and curve continuity. |
| 10 | No supplied image | Entire target must be approved from config, reused style contract and deliberate-change record. | Complete production scenario including entry, interaction, result and errors. | First-clear duration and final aggregate/curve contribution. |

For balance validation, time starts when a configured board becomes interactive
and stops when the factual terminal state commits; loading, selector and result
acknowledgement are recorded separately. QC must report each Level 1–10 duration,
the sum, mean and retry/failure context. Until GD approves a concrete test
cohort/seed set and acceptance band around 30:00, the balancing verdict is
`BLOCKED`, not silently passed.
