# Feedback 1.5 replacement/occlusion parity — QC Round 02

Verdict: **PASS** in the approved `logic-only` evidence mode.

| Bucket | Result | Evidence |
| --- | --- | --- |
| Logic | PASS | Focused F15 `8/8`; full project `158/158`; solver/replay `30/30`; game-art `13/13`; production example, reference validator and diff-check pass. |
| Runtime | PASS | Ordered reference → BaseLayerLab → full-game trace; 13 plates/3 boxes/48 holes; exact active/visible and Plate→Hole→Screw invariants; 28 green→pink samples with zero old-frame resurrection; exposed top-3 accepted while remote higher plates remain; true overlap rejected; clean idempotent cleanup and zero project browser errors. |
| Build | PASS | Fresh Creator 3.8.8 Web Mobile `web-mobile-f18`; GearboxLab launch; 232 files/9,783,767 bytes; bundle/entry hashes pinned; exact standalone boot/input/cleanup succeeds with zero console error/fatal/uncaught. |

## Round 01 finding resolution

- `F15-QC-TOP3-001` is resolved by the direct `top=6/owner=3` deterministic regression and its live move-in/move-out higher-plate controls.
- `F15-QC-RUNTIME-DIAGNOSTICS-001` is resolved by production diagnostics exposing immutable box half-frame/activity/transform facts, exact plate visible/activity facts and Hole/Screw hierarchy facts, plus the recorded full-game trace.
- `F15-QC-FRESH-BUILD-001` is resolved by the fresh `build/web-mobile-f18` artifact and standalone objective smoke.

No new finding remains open.

## Independent review notes

The QC owner reviewed the production domain/presentation/diagnostics paths and both persisted scene hierarchies without editing producer output. The build log's debug child-worker SIGTERM occurs only after build-script success and before cached-engine continuation; the overall Creator contract returns `BUILD_SUCCESS=36` and the standalone artifact boots cleanly.

This PASS covers deterministic logic, objective runtime and build behavior only. It does not assess screenshots, viewport presentation, visual fidelity, game feel, balancing or pixel-perfect similarity. Manual visual confirmation remains owned by the developer.
