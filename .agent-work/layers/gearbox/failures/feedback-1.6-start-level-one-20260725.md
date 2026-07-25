# Feedback 1.6 — start every shipped session at Level 1

Date: 2026-07-25
Owner layer: `gearbox`
Reported by: project developer

## Failure

The shipped Web Mobile entry opens `GearboxLab.scene`, whose default scenario is
hard-coded as `default-in-progress-level-6` with `levelIndex: 5` and
`currentPlayableLevelIndex: 5`. Cold boot and the component Reset action
therefore select display Level 6 instead of Level 1.

Evidence anchors:

- `assets/app/gearbox/lab/GearboxLabController.ts:79-88`
- `assets/app/gearbox/lab/GearboxLabController.ts:348-359`
- `assets/app/gearbox/lab/CocosGearboxLabComponent.ts:289-290`
- `assets/app/gearbox/lab/CocosGearboxLabComponent.ts:361-365`
- `extensions/gearbox-lab/dist/panels/default/index.js:3-11`
- `assets/app/gearbox/lab/GearboxBuildConfig.json:42-48`
- `test/gearbox/stage3/cocos-gearbox-lab-controller.test.ts:30-39`

## Expected behavior

Every cold boot, component reconstruction and explicit Reset begins from a fresh
selector projection at configured index `0` / display Level 1. Level 2 is
initially locked in that fresh fixture. Clearing Level 1 may unlock and allow
browsing/starting Level 2 within the same live session; the change must not
erase or corrupt the independent retention persistence contract.

This is a deliberate developer override of the supplied reference, whose
observed build selected the highest unlocked stored level. It applies to the
shipped project entry and does not change the ten-level catalog.

## Required verification

1. Cold boot selects index 0, display Level 1, playable, challenge enabled.
2. Reset after browse/clear returns to a fresh Level 1 fixture.
3. Reconstructed component does not retain the previous selected index.
4. Runtime and editor-panel default scenarios stay identical.
5. Level 1 clear still unlocks Level 2 for the current session.
6. Bounds remain indices 0..9 with no wrap.
7. Existing integration persistence tests remain passing.
8. Fresh Cocos/Web Mobile runtime boots at Level 1 with no error.
