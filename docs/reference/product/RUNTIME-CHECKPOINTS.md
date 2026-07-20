# Runtime checkpoint ledger

## Status

`CLOSED_FOR_STAGE_0_WITH_DECLARED_CONSTRAINTS / AWAITING_DEVELOPER_APPROVAL`

All `REF-RT-001` through `REF-RT-012` checkpoints have canonical evidence and project-owned notes. `REF-RT-001..011` are the bounded player-visible/game-feel set. `REF-RT-012` is console/platform-isolation evidence only and is not a visual or QC image target. A checkpoint is closed either by direct observation or by an explicit constrained-unobservable disposition; closure never turns an unobserved facet into a fidelity claim.

The former “no supported Browser backend” blocker was resolved by a Google Chrome capture on 2026-07-17. See [RUNTIME-EVIDENCE.md](RUNTIME-EVIDENCE.md) and the immutable evidence tree at [../evidence/runtime](../evidence/runtime/README.md).

## Capture setup

- Served build: `inputs/game-reference/web/game.choingay.vn/screw-puzzle` at `http://127.0.0.1:4173/`.
- Build identity: `reference-tree-v1` SHA-256 `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`.
- Browser surface: Google Chrome controlled in the same Codex session.
- Viewport: 720×1280, device scale 1, portrait.
- Screenshot format: JPEG/JFIF. The canonical project tree contains 62 images: 54 full-viewport captures and eight 120×130 shake crops.
- Storage policy: `localStorage` was neither inspected nor modified.
- Unavailable metadata: exact Chrome version, user agent, locale, capture start/end timestamps and per-artifact absolute timestamps.
- Timing policy: reported relative sample delays are observation windows, not instrumented event timestamps or formal acceptance tolerances.

The source field `cachedReloadToSelectorHidden=962` is semantically ambiguous. Project docs refer to it only as a representative cached selector-ready sample of approximately 962 ms; it is not a load-budget claim.

## Checkpoint closure

| ID | Closure | Direct observation | Explicit constraint | Canonical notes |
| --- | --- | --- | --- | --- |
| `REF-RT-001` | observed with limitations | one 87.3% splash frame and selector-ready state; representative cached sample about 962 ms | no full progress/request trace or formal load tolerance | [capture.json](../evidence/runtime/REF-RT-001/capture.json) |
| `REF-RT-002` | constrained-unobservable | locked level 2; arrow browse states at display levels 1 and 51 | no index-51 storage injection/display level 52; no malformed-storage probes | [capture.json](../evidence/runtime/REF-RT-002/capture.json) |
| `REF-RT-003` | observed | clean level 1 and level 2 boards at 720×1280 | one random color sample only; no formal geometry tolerance | [capture.json](../evidence/runtime/REF-RT-003/capture.json) |
| `REF-RT-004` | constrained-unobservable | matching green screw lift/flight/insertion/settled visual sequence | exact easing, rotation, lock interval and audio not measured; late frames are identical | [capture.json](../evidence/runtime/REF-RT-004/capture.json) |
| `REF-RT-005` | constrained-unobservable | covered screw shake/rejection and eventual stable return | exact displacement/cycle timing and ban audio not measured | [capture.json](../evidence/runtime/REF-RT-005/capture.json) |
| `REF-RT-006` | observed with limitations | nonmatching tray route and before/after automatic drain when target appears | no event-level order/timing; several arrival frames identical; two auxiliary box states have weak route context | [capture.json](../evidence/runtime/REF-RT-006/capture.json) |
| `REF-RT-007` | observed with limitations | third screw, full box, shake, upward departure, replacement and later 20% progress | plate physics response and exact tween/audio timing not demonstrated | [capture.json](../evidence/runtime/REF-RT-007/capture.json) |
| `REF-RT-008` | constrained-unobservable | progress 40/60/80/100%, first-clear `X2` result and level 2 unlocked in-session | unlock-after-reload, save/event order, result timing and audio not measured | [capture.json](../evidence/runtime/REF-RT-008/capture.json) |
| `REF-RT-009` | observed with limitations | replay win lacks first-clear reward panel and returns to selector | absence of external reward event remains static-only; route relies on action context | [capture.json](../evidence/runtime/REF-RT-009/capture.json) |
| `REF-RT-010` | constrained-unobservable | sequential fifth-screw failure, `Thất bại`/`Trở lại`, return to selector at level 2 | true simultaneous sub-frame reservation/drain race not exercised; filename “race” does not prove concurrency | [capture.json](../evidence/runtime/REF-RT-010/capture.json) |
| `REF-RT-011` | observed with limitations | `Thật đáng tiếc` modal; `Tiếp tục` resumes board; `Từ bỏ` returns to selector | underlying input blocking and tween/physics pause not probed | [capture.json](../evidence/runtime/REF-RT-011/capture.json) |
| `REF-RT-012` | console-only, observed with limitations | three repeated VNG GameInfoLoader/game-info error pairs while selector/gameplay remained usable | no visual target; no intentionally blocked-network or loading-overlay fallback scenario; no general network-isolation claim | [capture.json](../evidence/runtime/REF-RT-012/capture.json) |

## Closure rule and downstream use

`REF-FLOW-001` is closed for Stage 0 because every required checkpoint has evidence and every unobserved subclaim is explicitly bounded. `REF-ASSET-001` is closed with constraints: declared art/audio mapping and representative screen reconciliation are complete, while audible playback/mix and some animation tolerances remain unavailable.

The separate `USER-PORTRAIT-001..011` set is not part of `REF-RT`. It supplies partial visual/QC-only states for labeled levels 3–5, with no level-5 gameplay and one browser-chrome frame; it cannot extend runtime behavior, timing, storage, input, or config authority.

This makes the reference package suitable to present for developer Gate 0 approval. It does not itself approve Stage 0, open Stage 1, or waive later independent Cocos Browser Preview QC. The following must be carried into Target Output Packs and comparison reports:

- audio semantics come from the static seven-clip map, but playback timing, volume, overlap and loop behavior are not runtime-measured;
- index-51/display-level-52, malformed storage and persistence-after-reload are static compatibility cases awaiting implementation tests;
- true sub-frame input/reservation behavior needs deterministic Cocos test instrumentation;
- physics-driven plate response, exact easing/cadence, modal pause semantics and portal failure variants need dedicated QC scenarios;
- repeated selector screenshots prove visual end state only; route identity depends on the associated action trace.
