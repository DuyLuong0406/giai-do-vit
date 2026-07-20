# Level progression - finite semantic elements

## Ownership decision

This feature owns semantic facts only. The current headless contract creates no
concrete Cocos element. Any future selector/map/result element belongs to its
approved presentation owner and must consume the neutral facts without reading
private state.

## Semantic inventory

| Semantic element | Typed source | Allowed value | Owner |
| --- | --- | --- | --- |
| Highest playable configured marker | `LevelProgressionView.highestPlayableUnlockedLevelIndex` | exact `0..9` | Progression fact; Gearbox consumer |
| Campaign status | `LevelProgressionView.campaignStatus` | `in-progress` / `catalog-completed` | Progression fact; Gearbox consumer |
| Locked configured entry | `getLevelState().kind` | `locked` | Progression fact; Gearbox Preparation |
| Current first-clear entry | `getLevelState().kind` | `current-first-clear` | Progression fact; Gearbox Preparation |
| Cleared replayable entry | `getLevelState().kind` | `cleared-replayable` | Progression fact; Gearbox Preparation |
| Non-final first-clear receipt | `effect = advanced` | level `0..8`, next `1..9` | Progression command; Gearbox Post |
| Final completion receipt | `effect = catalog-completed` | level `9`, no next index | Progression command; Gearbox Post |
| Replay receipt | `effect = replay` | configured `0..9` | Progression command; Gearbox Post |
| Required-save fact | command result `save` | exact logical slot | Progression contract; Gearbox/integration |
| Deferred legacy diagnostic | `legacy-policy-deferred` | headless issue/cause only | Progression/integration Lab |
| Raw cursor and ledger | private v1 state | never player-visible | Progression only |

## Explicitly absent elements

No map node, `PLAY` button, lock badge, hard badge, `Epic!`, emoji/rays, `+50`,
coin/wallet, energy, shop/navigation, first-clear handoff or display-level-52
element is authorized by this feature. Reference media for those families stays
evidence-only until the project owner approves a feature/presentation contract.

The raw `C_Screw` key and private cursor are data, not labels or selector IDs.
Scalar `10/51` cannot appear as catalog-backed visual entries.

## Future Lab/QC boundary

A later feature Lab may show developer-only text for public view, a detached
private snapshot, command receipt, save report and legacy diagnostic in an
isolated Lab Profile. These inspectors are not production UI.

If visible progression is approved later, the presentation owner must map only
the semantic inventory above, pass resource preflight, and obtain independent
Chrome QC from Cocos Browser Preview. This retention module must still run with
no presenter.
