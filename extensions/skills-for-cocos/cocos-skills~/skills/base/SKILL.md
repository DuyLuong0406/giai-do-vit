---
name: cocos-base
description: "The shared Base framework standard for Cocos Creator 3.8 game code — Utils, Popup, Sound, Event bus, Tweens, common UI components. Use when writing ANY game logic so projects share one standard instead of reinventing helpers. Triggers: base, framework, popup, sound, soundmanager, popupmanager, cocosutil, gameutils, event manager, tween, standard, helper."
---

# Cocos Base Framework

A battle-tested, reusable foundation for Cocos Creator 3.8 games. Install it once per
project with `project_install_base` (the `project` module), then **code against it
instead of writing your own helpers**. This is the team standard — when an AI builds a
game, it reaches for these classes first.

> Advisory module — the only REST skill is `project_install_base`. Everything below is
> the API you call from your own `@ccclass` game scripts after installing into `assets/Base`.

## Guardrails

**Mode**: Both (Semi-Auto + Full-Auto) — advisory only, no REST skills of its own.

**DO NOT** (common hallucinations):
- Do NOT re-implement number/date/random/format helpers → they already exist in `GameUtils` / `CocosUtil`.
- Do NOT write a custom popup stack, sound pool, or event bus → use `PopupManager`, `SoundManager`, `ClientEventManager`.
- Do NOT look up nodes at runtime (`getChildByName`, scene walks) → wire via `@property`. (Same rule as Unity's no-`Find`.)
- `base_install` / `install_base` are not skills → the install skill is `project_install_base`.
- Telegram / TON wallet / Firebase / WebSocket networking are **NOT** in this Base (online-game core only). Don't import them.

**Routing**:
- To INSTALL the Base into a project → `project_install_base` (`project` module).
- To create nodes/components/prefabs that use these classes → `node`, `component`, `prefab` modules.
- To write a new game `@ccclass` script → `script` module, then bind refs via `component_set_reference`.

## Install

```python
cocos_skills.call_skill("project_install_base")            # → assets/Base
cocos_skills.call_skill("project_install_base", force=True) # overwrite existing
```
Copies the framework into `assets/Base/` and refreshes the asset DB. After install, **verify
the `Components/Spine` module compiles on your editor** — it touches `sp.spine.wasmUtil`
internals that shift across 3.8.x; delete that one folder if your project has no Spine.

## Conventions this Base establishes

- **Managers are singletons** attached to a scene node: `PopupManager.instance`,
  `SoundManager.getInstance()`, `EffectManager.instance`. Mark persistent ones with their
  `isPersist` `@property` so they survive scene loads.
- **Components are `*Comp.ts`**, managers `*Manager.ts`, enums/data `*Definition.ts` / `*Name.ts` / `*Key.ts`, pure helpers have no suffix.
- **Cross-component wiring is `@property`** set in the editor — never runtime lookup.
- **Events go through `ClientEventManager`** (app-wide) — define keys on a class that extends `EventKey`.
- **Popups/Effects load from resources**: `resources/Prefabs/Popups/<name>` and `resources/Prefabs/Effects/<name>`.

## API Reference

### Utils (static, drop-in — no setup)

**`GameUtils`** — data & game logic:
- Format: `formatMoneyWithinRange(n)` → `"1.5M"`, `getNumberWithComas(n)`, `formatRoundingLargeInteger(n)` → `"2.3B"`, `roundDecimal(n, digits)`, `formatString("Hi {0}", name)`.
- Random: `getRandomInt(max, min?)`, `getRandomFloat(max, min?)`, `getRandomEleInArray(arr)`, `shuffle(arr)`, `randomInsideCircle(r?)`.
- Time: `formatDurationDigital(s)` → `"01:01:05"`, `formatDurationCompact(s)` → `"2h 5m"`, `formatDate(date, "yyyy-mm-dd HH:MM:ss")`, `getDurationInfomationDetail(s)`.
- Gen: `generateUUID()`, `generateGameCode(len)`, `generateNumberCode(len)`.
- Guards: `isNullOrUndefined(x)`.

**`CocosUtil`** — engine/node helpers:
- Platform: `isMobile()`, `isBrowser()`, `isNative()`, `isPlatformIOS()`, `isPlatformAndroid()`, `getScreenResolution()`.
- Nodes: `cloneItemFromNode<T>(type, node, parent?)`, `createItemFromPrefab<T>(type, prefab, parent)`, `getRelativePositionBetweenNodes(from, to)`, `getRelativePosition2DBetweenNodes(...)`, `checkPointInRectTransform(rect, point)`.
- Labels: `setContentLabelAutoSize(label, text)`, `setContentLabelAutoWrapping(label, text, maxWidth?)`.
- Web/IO: `copyToClipboard(str)`, `pasteFromClipboard(cb)`, `loadImage(url, cb)` (remote → SpriteFrame), `loadScriptOnWeb(url)`.
- Spine: `spinePlayAnimOnceThenReturn(skeleton, anim, returnAnim, onDone?)`.

**`NetworkUtils`** — `getUrlParameter(name, url)`, `removeParameterUrl(p, url)`, `jsonToBinary(obj)` / `binaryToJson(bin)`, `convertUint8ArrayToObject<T>(data)`, `getGrpcCode(code, msg)`.

**`Utils`** — `QRCreate(w, h, graphics, url)` (render a QR into a `Graphics`).

### Popup system — `Components/Popup`
`PopupManager.instance.openPopup(MyPopupClass, PopupName.X, data?, onComplete?, parent?)`,
`closePopup(type, name)`, `closeCurrentPopup()`, `getCurrentPopupName()`.
- Each popup is a `@ccclass` extending **`PopupInstance`**; override `onShow(data)`, `beforeClose()`, etc.
- `popupGenType`: `DEFAULT` (cached/reused), `ONCE` (auto-closes other ONCE popups), `MULTI` (new instance each open).
- `popupType` routes to a custom root node via `customPopupRootData`.
- Set `useScaleAnim = true` on a `PopupInstance` for a scale-pop open/close (0 → overshoot `scaleWhenOpenAndClosePanelSize` → settle `normalPanelSize`); default is opacity fade.
- Game-specific wrappers (warning/confirm/notice) live in YOUR game, not in Base — subclass `PopupInstance` and call `openPopup`.

### Sound — `Components/Sound`
`SoundManager.getInstance()`: `play(name, from?, autoStopDelay?)`, `playMusic(name)`, `changeMusic(name, fade?)`, `stopMusic()`, `stop(name)`, `setSfxStatus(on)`, `setMusicVolume(v)`, plus pause/resume-all. Sounds are child `SoundItem` nodes keyed by node name; resolve names via `getSoundName(SoundName.CLICK)`. Attach `SoundButtonComp` to a Button/Toggle for an automatic click sound.

### Event bus — `ClientEventManager`
```ts
ClientEventManager.on(EventKey.ON_LOGIN_SUCCESS, (data) => {...}, this); // subscribe (this = listener id)
ClientEventManager.fire(EventKey.ON_LOGIN_SUCCESS, data);               // broadcast (up to 5 args)
ClientEventManager.off(EventKey.ON_LOGIN_SUCCESS, null, this);          // unsubscribe in onDisable
```
Define app keys on a class extending `EventKey`.

### Common components (`Common/`) — attach + wire in editor
- `ButtonEffectComp` — press/hover scale + disable styles; `setInteractable(bool)`.
- `AutoCanvasSizeComp` — responsive design-resolution; fires `ON_SCREEN_CHANGE_SIZE_EVENT`. Also `AutoScaleWithCanvasComp`, `AutoViewChangeSizeComp`, `AutoHideOutsideMask`.
- `InfiniteScrollViewComp` — virtualized list; `init(impl, total)`, `setNumberOfItem(n)` with a `createItem/refreshItem/destroyItem` interface.
- `LocalStorageManager` (static) — `internalSaveUserData<T>(key, obj)` / `internalGetUserData<T>(key, def)`, plus string/num/bool variants.
- `SaveManager` (`Common/Save/`, static) — dual-write save (local + optional cloud), reads the newer source by `SAVE_TIME`. `init(cloud?)`, `write(k,v)` / `writeObject<T>(k,o)`, `read(k,def)` / `readObject<T>(k,def)`, `commit()` (stamp time + flush cloud). Cloud is an injected `ISaveBackend` (server/platform-specific); Base ships `LocalSaveBackend` only.
- `AssetCache` (`Common/AssetCache.ts`, static) — two-tier loader over NAMED bundles: `loadBundle(name)`, `getRes<T>(bundle, path, type)` (sync, cached, null on miss), `loadAny<T>(...)` (async), `getOrLoad<T>(...)` (cache-first then load). Use `ResourceManager` for the built-in `resources` bundle, `AssetCache` for custom bundles.
- `ResourceManager` (static) — `loadPrefab(path, cb)`, `loadPrefabWithErrorHandler(path): Promise`, `loadAudio`, `loadAssets`, `loadIcon(sprite, i)`.
- `ChangeTabComp` — pause/resume audio on tab blur/focus. `OTPComp`, `ConsoleHelper`, `ScreenShotComp`, `DebugMsgOnScreen`.

### Other components (`Components/`)
- `EffectManager.instance.openEffect(type, name, data?, onComplete?)` — pooled particle/effect prefabs (`resources/Prefabs/Effects/<name>`); subclass `EffectInstance`.
- `DropDownComp.onInit(name, list, cb, first?)`, `MultiTabComp` (H/V/Grid tabs, fires `MULTI_TAB_SHOW_EVENT`), `NotificationDotComp` (`showDot()/hideDot()`, key-driven), `SpineSkelectonManager` (skin merge — verify on 3.8.8).

### Tweens (`Tweens/`) — attach to a node
- `ObjectMoveComp` — `show()` / `hide()` / `replay()` slide in/out.
- `FluctuateComp` — sine oscillation (V/H/All). `LoadingComp` — spin a Sprite. `PuddingEffectComp` — scale/wiggle/flip bounce.

## Example — title screen, standard-compliant

```python
with cocos_skills.workflow_context("title", "Standard title screen"):
    cocos_skills.call_skill("project_install_base")          # standard Base in place
    cocos_skills.call_skill("smart_create_canvas", name="Canvas")
    # PopupManager/SoundManager nodes added + wired via component/component_set_reference,
    # then game scripts call SoundManager.getInstance().play(getSoundName(SoundName.CLICK))
    # and PopupManager.instance.openPopup(SettingPopup, PopupName.Setting).
```

## Not in this Base (by design — online-game core only)
Telegram WebApp, TON wallet, Firebase analytics, WebSocket/WebRTC networking, CDN loader.
These were excluded as platform/web3-specific; add them as a separate opt-in module if a project needs them.
