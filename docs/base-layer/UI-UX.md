# Giải Đố Vít — Base Layer UI/UX

## Presentation status

The candidate preserves the source presentation anchor: portrait 720×1280,
Vietnamese gameplay text, the supplied plate/screw/UI families and 60 FPS boot
target. It is not runtime approved. Responsive layout, font identity, Cocos
imports and visual fidelity remain blocked until a player-visible producer task
passes Resource Report preflight and independent Chrome comparison.

The eleven user portrait PNGs are external visual targets only. They reinforce
portrait/Vietnamese/source-like composition for partial Levels 3–5 but cannot
define geometry, mechanics, viewports or runtime assets.

## Gameplay layout

The source-aligned screen contains:

1. source background and close control;
2. Vietnamese level title (`Cấp độ : N`);
3. three active colored target boxes with three holes each;
4. five temporary tray circles;
5. the complete layered plate board;
6. source progress bar and `Tiến độ N%` label;
7. an optional source `GodFinger` tutorial root where authored.

Exact node transforms and SpriteFrame mappings come from the source serialized
evidence and future project-owned imports, not from flattened screenshots.

## Input and feedback

### Tap

- A tap resolves only a live configured screw.
- A covered screw remains in its hole, changes no puzzle facts and plays the
  source rejection feedback.
- An exposed screw disables duplicate action, reserves its exact destination,
  transfers and commits or rolls back once.
- No other gameplay gesture is accepted by the source-aligned profile.

### Target boxes and temporary tray

- At initialization, the first three values of the derived target-color queue
  fill the boxes in serialized source order; replacements consume the
  remaining queue in that same serialized order.
- The first active matching-color box receives the screw when it has a free
  unreserved slot.
- Otherwise the first free temporary slot receives it.
- A third committed box screw plays full feedback, advances source progress,
  replaces the completed box and triggers compatible tray drain.
- Five settled temporary screws with no outstanding reservation produce a
  factual Base failure.

Full feedback preserves the source sequence: `[4, -8, 4]` horizontal shake
segments lasting `[0.05, 0.1, 0.05]` seconds, repeated three times; departure
from y=0 to y=500 in 0.3 s; 0.1 s delay; replacement y=500 to y=0 in 0.1 s;
then a 0.1 s activation delay. Static timings are later Browser Preview QC
targets, not visual acceptance by themselves.

### Exit

Exit request opens the owner-composed confirmation flow. Dismissal restores the
same immutable run. Confirmation returns typed cancellation and no normal Base
output. Result and navigation UI remain outside Base.

## Tutorial policy

The source layouts contain a `GodFinger` root on `Customs1`, `Customs3` and
`Customs4`. Direct entries and explicit repeats retain that source root; other
boards declare the no-tutorial profile. The Base candidate adds no instruction
copy and does not infer gestures from portrait images.

## Progress

Progress changes only on a completed target box, not on every screw. The bar is
`1 - remaining / total`; the displayed percentage is
`100 - ceil(remaining / total * 100)`. Labels are Vietnamese by default.
Progress is a Base projection of factual counts and does not unlock a level or
grant a reward.

## Responsive and accessibility boundary

The only source-backed design resolution is portrait 720×1280. A later owner
must approve viewport, DPR, safe-area treatment, scaling, hit areas, font
fallback and color-accessibility treatment. PNG canvas dimensions are not
browser viewports. No candidate rule may stretch board geometry or alter
coverage topology to fit a device.

## External comparison coverage

Quality-owned mapping may use:

- original runtime evidence for generic loading, boards, transfer, rejection,
  tray drain, box replacement, progress, terminal and exit behavior;
- portrait gameplay samples for partial visible Level 3 and Level 4 states;
- portrait selector/result samples for Levels 3–5, with result portions owned
  by Gearbox Post;
- explicit gaps for Level 5 gameplay and Levels 6–10 portrait composition.

Those identifiers are deliberately absent from runtime configuration. Future
captures must come from the production API in Cocos Browser Preview opened in
Google Chrome, with exact catalog version/digest, seed, viewport and scenario.

## Result ownership

First-clear `X2`, victory/failure panels, confetti, continue/back actions,
reward transaction, save and navigation begin after the factual Base terminal.
Base neither configures nor renders them.
