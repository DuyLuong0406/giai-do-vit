# Gearbox selector corrective visual pass

## Scope

This corrective slice owns the Gearbox selector presentation only. Typed
selector/progression contracts, catalog configuration and the two-phase
Preparation/Post runtime are unchanged.

## Corrections

- Replaced the scene's ASCII replacement-question strings with valid UTF-8:
  `Tiền thưởng lần đầu`, `Cấp độ {n}`, `Tháo ốc`,
  `Nhấp vào mũi tên trái và phải để chọn cấp độ` and `Thử thách`.
- Matched the runtime label bounds to the approved 720x1280 layout spec so
  Vietnamese diacritics and two-digit level labels are not clipped.
- Applied `ResolutionPolicy.SHOW_ALL` at the Gearbox presentation boundary to
  preserve the approved portrait composition on narrow and wide browser
  viewports.
- Set the page and UI camera clear color to the approved light-blue treatment,
  eliminating dark body/camera bands around the intentional portrait canvas.

## Verification

- Parsed `assets/app/gearbox/lab/GearboxLab.scene` as JSON after editing.
- Confirmed all five player-facing scene strings contain UTF-8 Vietnamese and
  no `?`, replacement glyph or mojibake marker remains.
- Confirmed scene bindings still point to the same selector/progression nodes
  and typed Cocos bridge component.
- The Cocos Creator CLI was invoked with
  `assets/app/gearbox/lab/GearboxBuildConfig.json`; the open Creator session
  owns the current editor/build process, so final Web build smoke evidence is
  recorded by the orchestrator after the editor completes its import.

## Manual visual review

The project owner should reopen `GearboxLab.scene` in Cocos Creator 3.8.8 and
preview at 720x1280 and a narrow portrait viewport. Confirm the selector shell,
four configured preview cards, state strip, first-clear reward panel and
Challenge button remain centered for playable, locked and completed states.
