# Level progression - semantic elements

## Ownership decision

The feature owns semantic state and transition facts only. The Stage 1
headless contract creates no concrete Cocos element. Gearbox owns every future
selector element and maps it from the Neutral capability.

## Semantic inventory

| Semantic element | Typed source | Exact value | Owner/consumer |
| --- | --- | --- | --- |
| Locked configured level | `getLevelState().kind` | `locked` | Progression fact; Gearbox Preparation consumer |
| Current playable configured level | `getLevelState().kind` | `playable` | Progression fact; Gearbox Preparation consumer |
| Completed replayable configured level | `getLevelState().kind` | `completed` | Progression fact; Gearbox Preparation consumer |
| Non-final pass | command receipt | `effect = advanced`, index `0..8` | Progression command; future Gearbox Post consumer |
| Final pass | command receipt | `effect = catalog-completed`, index `9` | Progression command; future Gearbox Post consumer |
| Completed pass | command receipt | `effect = replay`, configured `0..9` | Progression command; future Gearbox Post consumer |
| Correlation identity | state-independent receipt field | exact validated `runId` | Trace correlation only |
| Private session state | feature-owned union | in-progress/current or catalog-completed | Retention feature only |

All public state and receipt objects are detached, frozen and exact-shape.
There is no public aggregate campaign view, cursor, frontier, newly playable
index or mutable state reference.

## Gearbox-owned future elements

These player-visible surfaces are explicitly outside this layer:

- left/right browsing controls;
- selected-level label and illustrated board preview;
- locked/current/completed callout;
- enabled/disabled Challenge button;
- visible `X2` panel;
- result panel, Continue action and navigation.

They may consume semantic facts but may not read or mutate the private state.

## Explicitly absent feature elements

No save indicator, slot/schema label, migration control, legacy `C_Screw`
inspector, command ledger, reward, wallet, currency, energy, shop, map, badge,
event/handoff, Base control, Gearbox phase, Cocos scene or production Lab is
authorized by this feature contract.

Indices `10`, `51` and every absent catalog value cannot become semantic or
visual configured-level elements. Static selector images never supply runtime
config or private state.
