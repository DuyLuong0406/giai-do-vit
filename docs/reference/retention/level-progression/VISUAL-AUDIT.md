# Level progression visual audit

## Developer-authoritative selector states

The normalized 2026-07-21 set is indexed at
[user-selector-progression-20260721](../../evidence/user-selector-progression-20260721/README.md).

| Evidence | Canvas | Visible state-bearing elements |
| --- | ---: | --- |
| `USER-SELECTOR-STATE-001` | 568×876 | Level 7; both arrows; `Chưa mở khóa` callout; grey `Thử thách`; board preview; `X2` panel |
| `USER-SELECTOR-STATE-002` | 570×861 | Level 6; both arrows; no lock/completion callout; green `Thử thách`; board preview; `X2` panel |
| `USER-SELECTOR-STATE-003` | 558×863 | Level 1; right arrow only; `Đã vượt ải` callout; green `Thử thách`; board preview; `X2` panel |

The shared visible family is a portrait Vietnamese cyan selector with top
instruction copy, blue/white framed `Tháo ốc` card, four colored box previews,
illustrated plate/screw preview, dark selected-level strip, pale first-clear
panel, and challenge action. The three canvases differ, so they do not define a
single design resolution or responsive rule.

State semantics come from the project owner's accompanying instruction:
locked is disabled/no Base, current/playable is enabled, and
completed/replayable is enabled. The pixels are suitable for later bounded QC
comparison only after a task-specific viewport/scale/scenario is recorded.

## Existing reconciled families

Original runtime and `USER-PORTRAIT-*` evidence also cover the selector title,
numeric label, arrows, result panels, exit modal, and sampled levels 3–5. The
native raster families are mapped in
[../../base-layer/ASSET-AUDIT.md](../../base-layer/ASSET-AUDIT.md); the new
PNGs are evidence and must not themselves be imported as production assets.

## Limits requiring later QC

- `X2` appears even in locked and completed selector samples; visual presence
  cannot establish eligibility, grant, wallet, save, or migration behavior.
- Board-preview identity, exact geometry, per-level data binding, native asset
  linkage, font identity, safe area, and responsive layout remain unproven.
- Left/right hit targets, disabled input interception, pressed states,
  transitions, animation timing, audio, and simultaneous inputs are absent
  from the stills.
- No actual Cocos Browser Preview or Google Chrome comparison exists for this
  selector slice yet; this audit is a target/reference record, not QC PASS.
