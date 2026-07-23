# Reference build launch and porting notes

## Safe launch boundary

Serve only this immutable directory:

`inputs/game-reference/web/game.choingay.vn/screw-puzzle`

Use an HTTP server bound to `127.0.0.1` on port `0` so the OS selects a free port. Do not open `index.html` through `file://`, edit the build, rewrite URLs or run external portal scripts as game-owned code.

The entry loads only relative Cocos build files initially. The compiled portal loader later attempts the VNG SDK URL; failure/unavailable behavior must be observed separately from the puzzle.

## Current runtime state

On 2026-07-17, the declared build was served read-only at `http://127.0.0.1:4173/` and exercised in Google Chrome at 720×1280, DPR 1, portrait. Twelve checkpoint records were closed by observation or explicit constrained-unobservable disposition. Canonical evidence and audit limits are in [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md).

Observed VNG GameInfoLoader/game-info errors did not block selector/gameplay. This does not prove every network/auth/ads/loading-overlay failure path. No localStorage was inspected or modified.

## Porting constraints

### Config-only level construction

The Cocos project must resolve every playable level through a project-owned, versioned catalog, validate the complete definition, then pass an immutable snapshot into the Base Layer. Missing/invalid config fails before the run. Do not reconstruct geometry from screenshots, serialized output captures, previous `RunOutput`, or a procedural fallback. The developer's current count goal is approximately ten; the exact catalog, IDs, ordering, reuse policy, and extra layouts remain pending. The eight source layout records and current evidence boundary are in [base-layer/LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md).

- Target Cocos Creator: 3.8.8; reference runtime is Cocos 2-era web-mobile.
- Rebuild typed gameplay rules and Cocos 3.x physics/presentation; do not transplant minified implementation code.
- Preserve the observed 720×1280 portrait composition and the configured 60 FPS target; effective reference FPS was not measured.
- Reuse declared production images/audio; preserve original canvas, trim, cap-insets and sprite-frame mapping recorded in the asset audit.
- Keep portal auth, ads, ranking and API code behind optional platform contracts.
- Keep Base Layer runnable without progression/platform features.

## Downstream Cocos QC scenarios

Use `REF-RT-001..011` in [product/RUNTIME-CHECKPOINTS.md](product/RUNTIME-CHECKPOINTS.md) as bounded original-build visual/game-feel references; `REF-RT-012` is console-only. Use [USER-PORTRAIT-001..011](evidence/user-portrait-targets-20260720/README.md) only for their recorded partial visual claims. Every player-visible slice still requires actual Cocos Browser Preview evidence in Google Chrome. Add deterministic instrumentation for simultaneous reservations/drain, storage edge cases and reload persistence; isolate plate physics, modal pause/input blocking, audio timing/mix and optional platform failure variants. Reference screenshots never prove Cocos output or supply level data/assets.
