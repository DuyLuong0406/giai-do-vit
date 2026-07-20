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

`USER-PORTRAIT-001`, `006`, and `010` add sampled selector visuals for labels 3–5. `USER-PORTRAIT-005`, `009`, and `011` add sampled first-clear panels, with confetti visible only in `009`. They are Reference/QC-only and do not prove progression state, result causality, or transactions. Their variable canvases do not establish a second viewport; per-checkpoint normalization is required.

## Runtime limits

- First-clear evidence proves level 2 unlocked in-session, not persistence after reload.
- The upper selector screenshot is arrow-browsed display level 51, not initialized index 51/display level 52.
- Reused selector JPEG bytes across replay/failure/exit routes prove visual end state only; route identity relies on action context.
- No standalone font is declared. Captures show sampled glyph geometry at 720×1280, not font identity or responsive variants.
- Pressed states, exact hit targets, modal input blocking, animation tolerances and audio mix/timing remain unavailable.
- Level-5 gameplay and all portrait storage/transition evidence are absent; one portrait gameplay frame includes browser chrome.

These constraints must be represented in retention tests and later Cocos Browser Preview QC; they are not permission to select arbitrary presentation.
