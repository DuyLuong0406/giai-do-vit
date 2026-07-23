# UI Element Report — gearbox-selector-completed

> This is the mandatory developer review gate. Do not generate final UI art, write `layout-spec.json`, or mutate Cocos until this inventory is approved.

## Review gate

- Status: **approved**
- Inventory content hash: `sha256:e5d3f535d7483f267ddf4558e6bd8231bb344483c3927f3ada56e8f418d368c5`
- Elements: **16**
- Intentionally ignored regions: **0**
- Coverage: **100.00%** (minimum 100.00%)
- Unresolved elements: **0**

Approved by **developer-decision:stage3-selector-art-delegated-auto-approval-20260722** at `2026-07-23T02:05:09.385Z`.

## Source reference

- Declared source: `../../../../docs/reference/evidence/user-selector-progression-20260721/completed-level-01.png`
- Rights: Developer supplied this reference and explicitly authorized reuse of all supplied code and assets for this project.
- Pixel size: 558 × 863

![Source reference](reference.png)

## Element contact sheet

![All extracted UI elements](ui-element-contact-sheet.png)

## Coverage zones

| Zone | Source rectangle | Elements | Ignored regions |
|---|---|---|---|
| `whole-screen` — Complete completed selector reference | px(0, 0, 558, 863); normalized(0.0000, 0.0000, 1.0000, 1.0000) | selector-screen, selector-background, selector-instruction-label, selector-shell, selector-title-label, selector-preview-composite, selected-level-label, first-clear-panel, first-clear-heading-label, reward-tile, reward-token, reward-multiplier-label, challenge-button, challenge-label, next-level-arrow, completed-state-callout | — |

## Extracted elements

### 1. `selector-screen` — Gearbox selector screen

![Gearbox selector screen](element-crops/selector-screen.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `screen` — Root state surface for choosing one configured level. |
| Parent / z-index | `screen root` / `0` |
| Reusable component / state | `selector-screen-component` / `completed` |
| Source rectangle | px(0, 0, 558, 863); normalized(0.0000, 0.0000, 1.0000, 1.0000) |
| Content / asset plan | `cocos-primitive` / `runtime` |
| Dynamic / localized | `True` / `False` |
| Interaction | `none` → `—` |
| Responsive | `stretch` at `full-screen`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Cocos root/canvas composition; no standalone bitmap. |
| Open questions | None |

### 2. `selector-background` — Selector background

![Selector background](element-crops/selector-background.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `background-art` — Flat blue backdrop behind the selector. |
| Parent / z-index | `selector-screen` / `0` |
| Reusable component / state | `selector-background-component` / `completed` |
| Source rectangle | px(0, 0, 558, 863); normalized(0.0000, 0.0000, 1.0000, 1.0000) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `False` / `False` |
| Interaction | `none` → `—` |
| Responsive | `aspect-fill` at `full-screen`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/2e/2ecbb30f-b984-4916-b77c-8b4455e675bf.435ec.png`; 334 bytes; SHA-256 a2e565bf1a229761c60163dd770370f68bdc4c94ea07e63b40f9b38513d36726. |
| Open questions | None |

### 3. `selector-instruction-label` — Selector instruction

![Selector instruction](element-crops/selector-instruction-label.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `label` — Instructs left/right level browsing. |
| Parent / z-index | `selector-screen` / `0` |
| Reusable component / state | `selector-instruction-label-component` / `completed` |
| Source rectangle | px(46, 31, 496, 30); normalized(0.0824, 0.0359, 0.8889, 0.0348) |
| Content / asset plan | `runtime-text` / `runtime` |
| Dynamic / localized | `False` / `True` |
| Interaction | `none` → `—` |
| Responsive | `pin` at `top-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Runtime Vietnamese text: “Nhấp vào mũi tên trái và phải để chọn cấp độ”. |
| Open questions | None |

### 4. `selector-shell` — Selector shell

![Selector shell](element-crops/selector-shell.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `panel` — Main blue-and-white framed selector panel. |
| Parent / z-index | `selector-screen` / `0` |
| Reusable component / state | `selector-shell-component` / `completed` |
| Source rectangle | px(40, 125, 506, 710); normalized(0.0717, 0.1448, 0.9068, 0.8227) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `False` / `False` |
| Interaction | `none` → `—` |
| Responsive | `aspect-fit` at `center`, safe area `False` |
| Nine-slice | `True` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/58/58862f8e-598a-48bb-9263-594473d89b54.e567d.png`; 13243 bytes; SHA-256 c243ea44daf85c9eb3960e47a8a3c629c80e0260233f2cc6683a4ec0650521c5. |
| Open questions | None |

### 5. `selector-title-label` — Selector title

![Selector title](element-crops/selector-title-label.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `label` — Names the selected activity. |
| Parent / z-index | `selector-shell` / `0` |
| Reusable component / state | `selector-title-label-component` / `completed` |
| Source rectangle | px(229, 154, 102, 35); normalized(0.4104, 0.1784, 0.1828, 0.0406) |
| Content / asset plan | `runtime-text` / `runtime` |
| Dynamic / localized | `False` / `True` |
| Interaction | `none` → `—` |
| Responsive | `fixed` at `top-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Runtime Vietnamese text: “Tháo ốc”. |
| Open questions | None |

### 6. `selector-preview-composite` — Selector preview composite

![Selector preview composite](element-crops/selector-preview-composite.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `decoration` — Exact supplied preview illustration and dark selected-level band. |
| Parent / z-index | `selector-shell` / `0` |
| Reusable component / state | `selector-preview-composite-component` / `completed` |
| Source rectangle | px(66, 205, 454, 334); normalized(0.1183, 0.2375, 0.8136, 0.3870) |
| Content / asset plan | `composite` / `reuse` |
| Dynamic / localized | `False` / `False` |
| Interaction | `none` → `—` |
| Responsive | `aspect-fit` at `upper-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact atomic composite source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/49/493a889f-449f-4950-bc7d-4a970aa2deb4.9cb57.png`; 21887 bytes; SHA-256 060796fea76b60013b46e6043e3d8501a288536aa7619e833ff1d9473e994cc0. |
| Open questions | None |

### 7. `selected-level-label` — Selected level label

![Selected level label](element-crops/selected-level-label.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `label` — Shows one-based selected catalog level. |
| Parent / z-index | `selector-shell` / `0` |
| Reusable component / state | `selected-level-label-component` / `completed` |
| Source rectangle | px(224, 496, 119, 41); normalized(0.4014, 0.5747, 0.2133, 0.0475) |
| Content / asset plan | `runtime-data` / `runtime` |
| Dynamic / localized | `True` / `True` |
| Interaction | `none` → `—` |
| Responsive | `fixed` at `preview-bottom-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Runtime localized label: “Cấp độ 1”. |
| Open questions | None |

### 8. `first-clear-panel` — First-clear reward panel

![First-clear reward panel](element-crops/first-clear-panel.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `panel` — Frames the first-clear reward information. |
| Parent / z-index | `selector-shell` / `0` |
| Reusable component / state | `first-clear-panel-component` / `completed` |
| Source rectangle | px(70, 555, 440, 170); normalized(0.1254, 0.6431, 0.7885, 0.1970) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `False` / `False` |
| Interaction | `none` → `—` |
| Responsive | `stretch` at `lower-center`, safe area `False` |
| Nine-slice | `True` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/5b/5b81b4f0-69a5-4d86-9682-e3db9a10b9d5.fe030.png`; 9086 bytes; SHA-256 1686442358c2a9b74addf8445b4783e013e80e715eb9ca96e04a0f46e0ee67b4. |
| Open questions | None |

### 9. `first-clear-heading-label` — First-clear heading

![First-clear heading](element-crops/first-clear-heading-label.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `label` — Labels the first-clear reward. |
| Parent / z-index | `first-clear-panel` / `0` |
| Reusable component / state | `first-clear-heading-label-component` / `completed` |
| Source rectangle | px(177, 566, 244, 35); normalized(0.3172, 0.6559, 0.4373, 0.0406) |
| Content / asset plan | `runtime-text` / `runtime` |
| Dynamic / localized | `False` / `True` |
| Interaction | `none` → `—` |
| Responsive | `fixed` at `top-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Runtime Vietnamese text: “Tiền thưởng lần đầu”. |
| Open questions | None |

### 10. `reward-tile` — Reward tile

![Reward tile](element-crops/reward-tile.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `panel` — Frames the visible first-clear token reward. |
| Parent / z-index | `first-clear-panel` / `0` |
| Reusable component / state | `reward-tile-component` / `completed` |
| Source rectangle | px(252, 607, 94, 95); normalized(0.4516, 0.7034, 0.1685, 0.1101) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `False` / `False` |
| Interaction | `none` → `—` |
| Responsive | `fixed` at `center`, safe area `False` |
| Nine-slice | `True` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/48/483d54c0-54cd-4d40-a8a0-bdd036b82a7b.4030d.png`; 11003 bytes; SHA-256 e6d3e08663ed0a5c6d0437c583bfceea273c5bb16db9d369cd626ee1cf0259aa. |
| Open questions | None |

### 11. `reward-token` — Reward token

![Reward token](element-crops/reward-token.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `icon` — Shows the supplied first-clear token icon. |
| Parent / z-index | `reward-tile` / `0` |
| Reusable component / state | `reward-token-component` / `completed` |
| Source rectangle | px(269, 615, 62, 55); normalized(0.4821, 0.7126, 0.1111, 0.0637) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `False` / `False` |
| Interaction | `none` → `—` |
| Responsive | `aspect-fit` at `center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/c1/c1173506-8c5a-44f6-980f-f8daabf763a1.e47bb.png`; 6123 bytes; SHA-256 987ef04e7c30253f3078ca624f62c02fc347c18c4f6e06dc2c903bb578b74f9e. |
| Open questions | None |

### 12. `reward-multiplier-label` — Reward multiplier

![Reward multiplier](element-crops/reward-multiplier-label.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `label` — Shows the reference X2 presentation only. |
| Parent / z-index | `reward-tile` / `0` |
| Reusable component / state | `reward-multiplier-label-component` / `completed` |
| Source rectangle | px(275, 671, 41, 32); normalized(0.4928, 0.7775, 0.0735, 0.0371) |
| Content / asset plan | `runtime-data` / `runtime` |
| Dynamic / localized | `True` / `False` |
| Interaction | `none` → `—` |
| Responsive | `fixed` at `bottom-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Runtime text “X2”; presentation only and not an economy grant contract. |
| Open questions | None |

### 13. `challenge-button` — Challenge button

![Challenge button](element-crops/challenge-button.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `button` — Starts the selected playable Base Layer run. |
| Parent / z-index | `selector-shell` / `0` |
| Reusable component / state | `challenge-button-component` / `completed` |
| Source rectangle | px(205, 737, 174, 63); normalized(0.3674, 0.8540, 0.3118, 0.0730) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `True` / `False` |
| Interaction | `tap` → `onChallenge` |
| Responsive | `fixed` at `bottom-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/dd/dde723b7-4ff5-4a32-8802-b54df5f3660b.c4b24.png`; 5749 bytes; SHA-256 3f1c6f2e32f05d8a92a8233eee1d3205a907894bba87d24d29d99118ad13d638. Render in supplied enabled color. |
| Open questions | None |

### 14. `challenge-label` — Challenge label

![Challenge label](element-crops/challenge-label.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `label` — Labels the Challenge control. |
| Parent / z-index | `challenge-button` / `0` |
| Reusable component / state | `challenge-label-component` / `completed` |
| Source rectangle | px(234, 751, 118, 35); normalized(0.4194, 0.8702, 0.2115, 0.0406) |
| Content / asset plan | `runtime-text` / `runtime` |
| Dynamic / localized | `False` / `True` |
| Interaction | `none` → `—` |
| Responsive | `fixed` at `center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Runtime Vietnamese text: “Thử thách”. |
| Open questions | None |

### 15. `next-level-arrow` — Next level arrow

![Next level arrow](element-crops/next-level-arrow.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `button` — Browses to the next catalog level. |
| Parent / z-index | `selector-shell` / `0` |
| Reusable component / state | `next-level-arrow-component` / `completed` |
| Source rectangle | px(478, 343, 52, 49); normalized(0.8566, 0.3975, 0.0932, 0.0568) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `True` / `False` |
| Interaction | `tap` → `onNextLevel` |
| Responsive | `fixed` at `preview-right`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/ba/ba1efa8c-0506-4aa9-adcb-5cc3fca486ed.13e8b.png`; 6398 bytes; SHA-256 36c7d5dc491ec8232707e05cd3919c5356c081b770f815a88684726936761cd5. |
| Open questions | None |

### 16. `completed-state-callout` — Completed state callout

![Completed state callout](element-crops/completed-state-callout.png)

| Field | Agent interpretation |
|---|---|
| Category / role | `badge` — Marks the selected level as already completed. |
| Parent / z-index | `selector-shell` / `0` |
| Reusable component / state | `completed-state-callout-component` / `completed` |
| Source rectangle | px(219, 369, 143, 51); normalized(0.3925, 0.4276, 0.2563, 0.0591) |
| Content / asset plan | `existing-asset` / `existing` |
| Dynamic / localized | `False` / `False` |
| Interaction | `none` → `—` |
| Responsive | `fixed` at `preview-center`, safe area `False` |
| Nine-slice | `False` |
| Confidence / status | `0.98` / `captured` |
| Visible content | Exact baked-text source `inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/native/55/55803f01-5c97-4f2c-8cd2-f8dc33826c9a.690cb.png`; 4983 bytes; SHA-256 a97aa41c140f2d711ad73eb2996c66cf47049f495f27ca1209b9be76a49eb822. |
| Open questions | None |

## Downstream traceability

After approval, every extracted element must map to exactly one `layout-spec.json` element through `inventoryElementId`, or be explicitly represented as a runtime child of that element. Every generated/reused bitmap must also list the same element ID in `RESOURCE-REPORT.md`.
