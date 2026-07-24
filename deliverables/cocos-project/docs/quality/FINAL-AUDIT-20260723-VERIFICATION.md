# Final audit verification

This is the final independent pre-developer-check audit for `inputs/game-reference/` and this Cocos project. It records machine checks and Browser smoke results without issuing a visual QC PASS; screenshot capture remains disabled by the approved logic-only QC mode.

## Machine checks

| Area | Result | Evidence |
| --- | --- | --- |
| Base config and solver | PASS | Stage 2 suite 51/51; full logic regression 137/137 |
| Ten configured levels | PASS | `level-catalog.v2.json` and runtime repository prepare all 10 entries |
| Gearbox selection contract | PASS | locked/playable/completed states and Challenge authorization tests |
| Terminal lifecycle | PASS | result dismissal callback keeps Base overlay visible until Continue/Back |
| Terminal audio/VFX resources | PASS with source-coverage note | win/lose OGGs and six supplied confetti frames imported; see `docs/reference/base-layer/ASSET-AUDIT.md` |
| Cocos build | PASS | isolated Cocos Creator 3.8.8 build from `c3bab73`; 189 files; `build/web-mobile-corrective-final/src/settings.json` launches `db://assets/app/gearbox/lab/GearboxLab.scene`; design 720×1280 |

## Browser smoke matrix

Run against the exact standalone Web directory produced by the final isolated build. The launch smoke completed on `http://127.0.0.1:4177/` with no warning/error logs and emitted Base READY plus Gearbox READY for playable display level 6. The current browser harness exposed only a canvas for direct Challenge targeting, so terminal-result clicks remain a developer-confirmed visual/manual step.

| Scenario | Expected behavior |
| --- | --- |
| Launch | Gearbox selector is first scene; no BaseLab start scene |
| Locked level | Challenge disabled and no Base run starts |
| Playable level | Challenge enters Base with selected config level |
| Interaction | covered rejection, matching drain, tray-full and cancellation are typed outcomes |
| Win/loss | result remains visible, terminal feedback runs, Continue/Back dismisses once |
| Re-entry | selector controls re-enable; no stale listener or duplicate audio |

Any failed marker, integrity error, wrong start scene, unhandled exception or stale result lifecycle is `FIX_REQUIRED`. A visual difference is recorded for developer review, not converted into an automated screenshot verdict.
