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

The developer owns the final Chrome visual confirmation; logic-only QC records
no screenshots or subjective visual verdict.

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

- Commit: `bae640b1dd83e119cdb5e41cc2f691d6e2820238`
- Exact snapshot: `.agent-work/cache/review-snapshots/20260723T111258Z-bae640b1dd83-feedback-1-1-corrective`
- Snapshot verification: 1,153 files, inventory digest
  `e914d7430fdbdf78c09f5802800027cc04ae5a97ba4c1a37f0d919b678a0640e`,
  `0` mismatches.
