# HTML-to-Cocos porting checklist

## Capture

- Prototype version and launch command are recorded.
- Controls, camera, state transitions and timing are listed.
- Randomness and seeds are identified.
- Resolution, orientation and safe areas are measured.
- Build/source identity, evidence anchors and value provenance are recorded.
- Mechanics and balance values have reproducible checkpoints, units and tolerances.

## Map

- DOM state maps to domain state or Cocos presentation state.
- CSS animation maps to Cocos Animation/Tween where appropriate.
- Browser input maps to touch/pointer/keyboard adapters.
- Web audio and visual effects map to project service cues.

## Verify

- Core loop produces equivalent outcomes.
- Mechanic checkpoints and balance tolerances match the approved project-owned documents.
- Edge cases and restart behaviour match or are documented.
- Target build performance and memory budgets are met.
- No browser-only API remains in gameplay domain code.
