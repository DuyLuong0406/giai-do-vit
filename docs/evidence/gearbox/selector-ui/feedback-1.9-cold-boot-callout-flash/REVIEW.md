# Feedback 1.9 producer evidence — cold-boot callout safety

## Corrected flow

On a fresh GearboxLab boot, the scene now serializes both state callouts
inactive. Before the selector is made visible and before asynchronous Base
initialization starts, `CocosGearboxLabComponent` synchronously keeps both
callouts hidden and disables Challenge, Previous and Next.

After Base initialization, the validated default projection is display Level 1
in `playable` state. The existing projection renderer then owns all later
states: Level 2 is initially `locked`, and passing Level 1 makes the Level-1
projection `completed`.

## Cocos REST evidence

The project registry and `/health` identified
`D:\downloads\CocosProjects\giai-do-vit-dev-lf`, project `giai-do-vit`,
Cocos Creator `3.8.8`, instance `giaidovit_A0992E37`, port `1921`.
Authenticated `node_set_active` returned `active=false` for:

- `StateCallout`, UUID `2crYgJDTpBpJOWFPHFsfPy`;
- `CompletedCallout`, UUID `042zpFlz9H45/AZRbNyfe3`.

`scene_save` and `editor_save_all` returned success. A post-save
`scene_context` returned both exact paths inactive. No scene JSON was
hand-edited.

## Producer verification

See [state-snapshot.json](state-snapshot.json) and
[test-output.txt](test-output.txt). Focused source/scene checks pass `5/5`,
Stage 3 passes `30/30`, full Gearbox passes `40/40` under both native and `tsx`,
and related integration/retention checks pass `21/21`.

This evidence is limited to REST, serialized-scene, source-order and
deterministic logic facts. It contains no screenshot, subjective visual claim,
fresh build/runtime acceptance or independent QC verdict.
