# Corrective Gearbox selector logic-only verification plan

| Field | Value |
| --- | --- |
| Quality check | `qc-corrective-visual-gearbox-selector-menu` |
| Producer / layer | `corrective-visual-gearbox-selector-menu` / `gearbox` |
| Mode | `logic-only` |
| Approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Failure authority | `visual-review-selector-menu-20260723.md` |

QC verifies only deterministic logic, production Cocos execution and a fresh
standalone build. It must not capture images or make visual/game-feel/balance
claims. Manual visual review remains with the developer.

## Scenarios and oracles

1. **Approval/resource closure:** hash the adoption file, inventory semantic set,
   source manifest and runtime bindings; all ten resources match, no important
   missing asset exists, and required Vietnamese strings are valid UTF-8.
2. **Finite catalog (`GBX-S3-UI-CATALOG-001`):** browse 0..9 and back from 5;
   observe only configured indices, display numbers 1..10, no wrap/clamp/modulo,
   and zero Base entries during browsing.
3. **State projection (`GBX-S3-UI-STATES-001`):** query every index with the
   fixed fixture; 0..4 completed, 5 playable, 6..9 locked; Challenge enabled
   only for completed/playable.
4. **Locked stop (`GBX-S3-UI-LOCKED-001`):** invoke each locked index and a
   stale playable-to-locked request; stop before run input/Base/Post/save/event.
5. **Eligible Challenge (`GBX-S3-UI-CHALLENGE-001`):** challenge completed and
   playable indices with fixed uint32 seeds; final same-index query, one frozen
   `{levelIndex, randomSeed}` input, exactly one adapter call.
6. **Return paths (`GBX-S3-UI-BASE-RETURN-001`):** cancellation, factual board
   failure and pass preserve typed output, selected index and busy release;
   only canonical pass reaches Post.
7. **Runtime bridge (`GBX-S3-RUNTIME-BRIDGE-001`):** second request is typed
   busy; terminal traces release busy; pass ordering is command->save->event->
   navigation, replay is command-only, save failure reports committed/persisted
   facts without event/navigation.
8. **Cocos Lab/import (`GBX-S3-COCOS-LAB-001`, `GBX-S3-IMPORT-001`):** Lab uses
   production APIs for preparation/post/together and AssetDB confirms each
   imported SpriteFrame/UUID/crop/offset/cap-inset binding.
9. **Fresh build (`QC-CORRECTIVE-GBX-LOGIC-BOUNDARY-001`):** build a fresh Web
   Mobile output, hash it, boot the exact bytes, and collect READY plus one
   locked and one eligible machine-readable trace with zero Cocos/browser
   console errors.

## Evidence separation and failure criteria

Round evidence must use distinct files for logic, runtime and build. Any test
failure, skipped required scenario, extra Base/Post effect, stale busy state,
resource/hash drift, build failure, boot error or unhandled rejection is an
objective `FIX_REQUIRED` finding owned by `gearbox`. No image, viewport record,
subjective visual verdict or manual snapshot can satisfy this plan.
