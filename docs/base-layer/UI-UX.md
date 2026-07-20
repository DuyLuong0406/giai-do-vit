# Giải Đố Vít — Base Layer UI/UX

## Presentation status

The latest target images propose a landscape, centered-board presentation for
Levels 1–5. The original compiled build is portrait 720×1280 with Vietnamese
copy and materially different destination UI. The catalog therefore records a
target-first landscape proposal, not a claim of source identity.

Presentation remains `blocked` for implementation until replacement Gate 0
approves orientation/copy/mechanic conflicts and a later QC Resource Report maps
isolated Cocos assets. The Stage 0 config task is headless.

## Gameplay layout

The proposed 960×540 design profile has five zones:

1. top-left optional nonterminal timer and restart;
2. centered level title with optional phase dots below;
3. upper-middle tutorial copy/gesture affordance;
4. centered board root from `view.boardOrigin/boardScale`;
5. lower-middle seven-position rack with five playable and two locked positions.

Coin totals, result overlay, map, energy, settings and shop are deliberately not
part of the Base HUD. If the end-to-end product retains them, their owners
compose them outside the Base run.

The supplied PNG canvas dimensions are source-image metadata, not proven browser
viewports. Future QC must record the actual Chrome viewport, device scale,
safe-area policy and config revision.

## Input behavior

### Tap

- Tap ends only on the stable hit area of a configured live screw.
- Covered tap shows the configured rejection shake and ban cue without changing
  screw/rack/lock/phase facts.
- Accepted tap disables duplicate action for that screw, reserves a rack slot,
  transfers and commits.
- Input does not bypass the production API through direct scene mutation.

### Horizontal drag rotation

- Available only when `rotation.enabled` is true.
- Drag samples update the authoritative board angle around Z within bounds.
- Screw taps are suppressed during an active drag and until coverage recomputes.
- No inertia is proposed. A disabled config does not register the drag adapter.
- Tutorial copy `Drag to rotate` and arrows are presentation; the typed config
  defines axis/range/sensitivity.

### Exit and restart

- Exit request presents confirmation through the owning orchestration boundary.
  Dismiss resumes the same run; confirm cancels with no factual output.
- Restart, where visible, requests a fresh run using the same selected level and
  a newly supplied or explicitly fixed seed. It never edits the active snapshot.

## Tutorials and phases

Level 1 displays `Match 3 Colors`, points to a stable configured hole and
dismisses after the first triple. Level 2 displays `Drag to rotate`, targets the
board rotation control and dismisses after one valid drag. Other levels have no
implicit tutorial.

The copy keys `copy.level-title`, `copy.match-three-colors` and
`copy.drag-to-rotate` resolve through `registries.copyRefs` with English
defaults and intended-design provenance. The catalog marks localization wiring
as Stage 2 work; missing copy is a config-reference error, not silent fallback
text.

When `showPhaseDots` is true, one dot exists per configured phase. Completed
phases are green, current phase is distinctly active, and later phases are
inactive. Dot state derives from the authoritative phase index; screenshots do
not drive it.

## Timer

Levels 2–5 propose an initial `05:00` display, decrementing while the board is
interactive. Exit confirmation pauses its display. At zero it clamps and the
run continues; no failure/result/navigation is triggered. Levels 1 and 6–10
explicitly hide/disable it. This policy is deliberately separate from measured
first-clear duration.

## Numeric locks

A lock displays its current non-negative count and provides distinct decrement,
zero and unlocked feedback. The underlying typed effect is authoritative.
Level 4’s proposed count starts at 4 and gates phase completion; Level 5’s
zero-state immediately enables rotation. Exact sprite/font/animation treatment
is blocked by the target resource gap.

## Accessibility and responsive rules

- All interactive screws, rack positions, restart and exit controls require a
  minimum 44×44 CSS-pixel effective hit area after scaling.
- Color is paired with screw shape/frame and rack motion; do not rely on color
  alone for match feedback.
- Tutorial and lock copy must use localization keys and fit without truncation.
- Safe-area insets use the typed
  `safe-area.landscape-centered-v1` profile. They may reposition HUD zones but
  cannot alter board coordinates, hit topology or configured geometry.
- For non-16:9 landscape, preserve board scale uniformly and letterbox/decorate
  silence rather than stretch geometry. Portrait fallback requires a separate
  approved layout profile; it is not inferred from the old build.

## Target coverage by level

| Level | Base-visible target checkpoints | Constraint |
| ---: | --- | --- |
| 1 | `L01-TUTORIAL` | Result is Post-owned; source/target geometry conflicts are explicit. |
| 2 | `L02-ROTATE-TUTORIAL` | Still image does not prove rotation feel/range. |
| 3 | `L03-BOARD-A`, `L03-BOARD-B` | Config defines ordered phase split; legal replay must reach both. |
| 4 | `L04-BOARD` | Lock behavior comes from config, not the displayed number alone. |
| 5 | `L05-BOARD-A`, `L05-BOARD-B` | Config defines phase/rotation/zero-lock semantics. |
| 6–9 | no Base board target | `MAP-L06-L09` is outside Base; new board targets are required before visible implementation. |
| 10 | none | Full visual target must be approved from config/style before visible implementation. |

## Loading and error presentation

Catalog/hash/schema/semantic failure occurs before the board is interactive.
Base returns a typed error; the outer flow may show a developer-safe error state
but must not generate a replacement board. During a runtime fault, Base disables
input and cleans owned nodes/listeners/tweens once. Result/retry/map UI remains
outside Base ownership.

## QC obligations

Every player-visible slice must use the same packaged catalog and production API
as the game, run through Cocos Browser Preview in Google Chrome, and capture
entry/action/intermediate/result/error checkpoints with config version, seed,
viewport and scenario. Editor screenshots and manually arranged scenes cannot
pass. Visual fidelity, game feel and balancing are reviewed separately; the
20% creative-freedom value does not permit mechanic or geometry drift.
