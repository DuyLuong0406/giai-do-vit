# Level progression - elements

## Ownership decision

The retention feature owns semantic progression facts but no concrete Cocos node, prefab, sprite, label, button, animation, audio clip or VFX. Concrete selector/result elements are Gearbox-owned. This file prevents visual-approved progression states from being mistaken for permission to duplicate presentation inside the feature.

## Semantic element inventory

| Semantic element | Typed source | Required state | Concrete owner |
| --- | --- | --- | --- |
| Highest-unlocked marker | `LevelProgressionView.highestUnlockedLevelIndex` | Non-negative valid `LevelIndex` | Gearbox Preparation |
| Selected-level unlocked state | `isLevelUnlocked(selected)` | startable / locked | Gearbox Preparation |
| First-clear hint | `isFirstClear(selected)` | hint only, never authoritative | Gearbox Preparation trace/UI |
| First-clear result fact | `RecordPassedLevelReceipt.effect = advanced` | first clear, previous/current frontier | Gearbox Post |
| Replay result fact | `RecordPassedLevelReceipt.effect = replay` | no first clear, unchanged frontier | Gearbox Post |
| Save-required fact | `RecordPassedLevelResult.save` | named slot must succeed | Gearbox Post / integration |
| Migration issue | feature bootstrap diagnostic | headless issue code and cause | Retention Lab / integration logging |
| Durable command record | private v1 ledger receipt | never player-visible or mutable | Retention only |

## Referenced production media

Progression-related reference families include left/right/close controls, selector labels, locked/start states, win/result panels, coin/reward icon, `X2`, buttons, burst/confetti frames and mapped success audio. They are production-approved evidence for the Gearbox/QC resource plan, not feature-owned assets.

Exact paths, dimensions, trim/cap-inset evidence and audio mappings remain in:

- [reference asset audit](../../reference/retention/level-progression/ASSET-AUDIT.md);
- [reference visual audit](../../reference/retention/level-progression/VISUAL-AUDIT.md);
- [Base asset audit](../../reference/base-layer/ASSET-AUDIT.md).

No standalone font is supplied. Portal cover/logo images outside the declared art root are forbidden. No generated replacement art is authorized.

## Future implementation and QC

Stage 4/5 player-visible integration must:

1. bind the semantic facts above through the Gearbox-owned presentation API;
2. use the approved supplied media without changing canvas, trim, offset, slicing or cap insets;
3. keep the retention module runnable with no presentation implementation;
4. prepare a QC Target Output Pack and Resource Report before node/prefab work;
5. compare actual Cocos Browser Preview in Google Chrome against fresh, locked, first-clear, replay and index-51/52 target states.

The retention Lab may render developer-only text inspectors for view, ledger, migration issues and SaveReport. Those controls are Lab elements, use the isolated Lab Profile, and are not production UI or reference-fidelity evidence.
