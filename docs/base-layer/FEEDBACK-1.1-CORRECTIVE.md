# Feedback 1.1 corrective review

## Objective

Bring the Base Layer and Gearbox selector back to the supplied Feedback 1.1
reference while preserving the config-driven run contract and the approved
logic-only QC boundary.

## Findings and fixes

| Finding | Fix | Owner |
| --- | --- | --- |
| A released plate fell too slowly and a partially unscrewed plate did not tilt. | `ScenePhysicsPort` now integrates the full one-second maintenance interval, tilts a secured plate around the surviving screw centroid, and only enters the faster gravity path after its final support is removed. | Base Layer |
| Full-box replacement left old screw sprites visible while the next drain waited. | Occupant sprites are hidden as soon as the full box departs; the replacement delay no longer blocks stale screw cleanup. | Base Layer |
| Portrait background exposed gray bands in the runtime build. | Added an explicit sky-blue `Graphics` fill behind the supplied background SpriteFrame and keep the active camera clear color aligned. | Base Layer |
| Right level arrow pointed left. | Runtime selector binding mirrors the supplied left-pointing arrow only for `nextLevelButton`; typed previous/next commands remain unchanged. | Gearbox |

## Verification

```text
node tools/run-typescript.mjs --test --test-isolation=none \
  test/base-layer/stage2/*.test.ts \
  test/integration/stage5/*.test.ts \
  test/gearbox/stage3/*.test.ts \
  test/retention/level-progression/stage4/*.test.ts
```

Expected and current result: **90 tests, 90 passed, 0 failed**.

Workspace validation and framework-learning validation also pass. A fresh Cocos
Web build was attempted with Creator 3.8.8, but the currently open editor owns
the project singleton (`Lock file can not be created`), so no new build
directory was produced in this pass. The existing Web artifact is therefore
not evidence for this corrective commit and must not be presented as fresh.

Fresh Web build and runtime smoke now pass; see
`docs/quality/corrective-feedback-1-1/rounds/01/BUILD-AND-BOOT.md`. The
developer owns the final Chrome visual confirmation; logic-only QC records no
screenshots or subjective visual verdict.

## Review guide

1. Read `assets/app/gameplay/presentation/CocosBaseRunDriver.ts` and confirm
   the one-second maintenance cadence remains the contract while the physics
   adapter integrates the full interval.
2. Read `assets/app/gameplay/presentation/CocosBaseScenePorts.ts` and confirm
   supported plates tilt, released plates fall, and replacement occupants are
   hidden at departure.
3. Read `assets/app/gearbox/lab/CocosGearboxLabComponent.ts` and confirm only
   the right arrow is mirrored.
4. Close or release the current Cocos Creator project singleton, build a fresh
   Web artifact, serve that exact directory on localhost, and inspect the Base
   and Gearbox flows in Chrome.

## Known limitation

The physics remains a deterministic presentation adapter, not a rigid-body
engine. The domain lifecycle and terminal facts remain authoritative.

## Handoff snapshot

- The final exact snapshot directory is the latest
  `.agent-work/cache/review-snapshots/*-feedback-1-1-corrective` entry. Its
  `SNAPSHOT-MANIFEST.json` records the source commit/tree, inventory digest,
  test result, and the build blocker without depending on a mutable path.
