# Observed product flow

The ownership and state transitions below retain provenance `inferred (compiled-build static)`. Matching Chrome checkpoints are cited as independent observation; they do not relabel compiled evidence as original source.

## 1. Loading

`index.html` displays a dark `#171717` splash with `splash.85cfd.png` at 45% background size and a striped cyan progress bar near 80% viewport height. Cocos loads the `internal` and `main` bundles, launches scene `helloworld`, then hides the splash.

`REF-RT-001` captured one 87.3% splash frame and the selector-ready state. It did not capture the full progress/request sequence or a formal loading tolerance. `REF-RT-012` observed portal game-info errors after boot while the core puzzle remained playable; it did not exercise an intentional bundle/scene failure.

## 2. Preparation — level selection

Normal mode is active (`C_IsTry=false`). Startup reads local-storage key `C_Screw` and sets `C_Game.curIndex = parseInt(value) || 0`. Storage is a scalar decimal string: `null`, nonnumeric text/NaN and `"0"` resolve to 0; negative integers and numeric prefixes such as `"12abc"` remain `-3` and `12` because the build does not sanitize them. The selector shows:

- title `Tháo ốc`;
- current level label (`index + 1`);
- left/right arrows;
- start button for `selectedIndex <= highestUnlockedIndex`;
- locked-state copy for a later level;
- first-clear reward `X2`;
- `Nhấp vào mũi tên trái và phải để chọn cấp độ`.

Arrow handlers browse downward only above 0 and upward only below 50, so ordinary browsing covers indices 0…50. `initView` and progression do not clamp. Clearing index 50 stores `"51"`, initializes index 51 and statically permits display level 52. Start dispatches the selected zero-based index only when `selectedIndex <= maxIndex`. Close ends the Cocos game.

Runtime reconciliation: `REF-RT-002` shows locked level 2 and browse states at display levels 1 and 51. No storage was inspected or modified, so initialized index 51/display level 52 and malformed-storage cases remain static-only.

`USER-PORTRAIT-001`, `006`, and `010` visibly sample selectors labeled levels 3–5 using a common template. They do not prove arrow/start behavior, unlock state, reward availability, or an approved mapping from the label to a future catalog entry.

## 3. Base Layer run

The selected prefab is instantiated, screw colors are generated in triples and globally shuffled, three target boxes and a five-slot temporary tray initialize, background audio starts, title becomes `Cấp độ : N`, and progress starts at 0%.

Each tap follows [base-layer/MECHANICS.md](../base-layer/MECHANICS.md). The run terminates factually as:

- `passed` when every remaining per-color screw count reaches zero;
- `failed` after the fifth tray screw commits and all five slots are committed with no outstanding reservation;
- `cancelled` when exit confirmation is accepted.

Runtime reconciliation: `REF-RT-003..007` show clean level 1/2 boards, accepted matching transfer, covered rejection, nonmatching tray routing, before/after auto-drain, target-box completion/departure/replacement and progress. Exact drain order, formal easing/timing/audio and isolated plate physics response were not instrumented.

`USER-PORTRAIT-002..004` and `007..008` add only sampled visual states labeled levels 3 and 4. Their displayed percentages and changed board/box contents are observations, not an ordered flow trace or proof of the source mechanics/progress formula. Cropping, occlusion, and browser chrome prevent complete geometry claims. There is no level-5 gameplay image.

## 4. Post — first clear

If completed level index is at or beyond current progression, the first-clear result appears, plays win feedback, shows reward `X2`, increments the highest index, persists it to `C_Screw`, and emits external `C_GameEnd(2)`. Continue returns to selection at the new highest index.

`REF-RT-008` observes progress 40/60/80/100%, `Chiến thắng`, `Tiền thưởng lần đầu`, `X2`, `Tiếp tục` and level 2 unlocked in-session. Persistence after reload, save/event order, animation timing and audio remain unobserved.

`USER-PORTRAIT-005`, `009`, and `011` visibly sample the first-clear panel for labels 3–5; the level-4 frame contains confetti. They do not prove pass causality, grants, persistence, continue routing, animation cadence, or audio.

## 5. Post — replay clear

Clearing an already unlocked earlier level shows the regular win result without progression increment or external reward emission. Continue returns to selection.

`REF-RT-009` observes the regular replay result without the first-clear reward panel. Event absence is supported by static call paths only because the event bus was not instrumented.

## 6. Post — failure

Failure shows the failure presentation and audio. Although `C_FailedView` dispatches `BACK_CUSTOMS(true)`, normal-mode `C_Game.backCustoms` ignores the retry flag, destroys the run and opens the selector at `C_Game.curIndex`/highest unlocked. It does not directly retry the failed selection.

`REF-RT-010` observes the sequential fifth-screw `Thất bại`/`Trở lại` path returning to the selector at display level 2. It does not prove the true simultaneous reservation/drain race; legacy filenames containing “race” are not concurrency evidence.

## 7. Exit

Gameplay exit opens a modal asking `Bạn có chắc chắn muốn thoát không?`. Cancel destroys the modal and resumes the run. Confirm destroys it and routes to selection without advancing progression.

`REF-RT-011` observes `Thật đáng tiếc`, green `Từ bỏ`, yellow `Tiếp tục`, cancel restoring the board and confirm returning to selection. Modal pause/input-blocking semantics were not probed.

## 8. Dormant/platform paths

- Trial mode contains a 32-second end path and WeChat notification but is unreachable with compiled constant `false`.
- Portal SDK, auth/profile/ranking and ad modules are separate from the game flow.
- The standalone clone must expose explicit platform-unavailable behavior rather than silently requiring the portal.

`REF-RT-012` contains six console entries in three repeated pairs for VNG GameInfoLoader/game-info failure while selector/gameplay remained available. It is console/platform-isolation evidence only, not a visual target or proof of general network resilience. No intentionally blocked-network or loading-overlay fallback was exercised.
