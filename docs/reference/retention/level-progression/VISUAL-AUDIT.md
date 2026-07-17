# Level progression visual audit

## Reconciled element families

- selector title `Tháo ốc`, numeric level label and instruction copy;
- left/right controls with lower display level 1 and upper display level 51 browse states;
- start button and locked-level message;
- first-clear reward `X2`;
- regular win, first-clear win and failure result panels;
- coin/reward icon, result buttons, burst/confetti families;
- exit modal with `Thật đáng tiếc`, `Từ bỏ` and `Tiếp tục`.

The native raster families are mapped in [../../base-layer/ASSET-AUDIT.md](../../base-layer/ASSET-AUDIT.md). Chrome evidence is indexed in [../../product/RUNTIME-EVIDENCE.md](../../product/RUNTIME-EVIDENCE.md). All mapped production-approved art must be reused; generated replacements are not authorized.

## Runtime limits

- First-clear evidence proves level 2 unlocked in-session, not persistence after reload.
- The upper selector screenshot is arrow-browsed display level 51, not initialized index 51/display level 52.
- Reused selector JPEG bytes across replay/failure/exit routes prove visual end state only; route identity relies on action context.
- No standalone font is declared. Captures show sampled glyph geometry at 720×1280, not font identity or responsive variants.
- Pressed states, exact hit targets, modal input blocking, animation tolerances and audio mix/timing remain unavailable.

These constraints must be represented in retention tests and later Cocos Browser Preview QC; they are not permission to select arbitrary presentation.
