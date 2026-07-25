# Feedback 1.5 replacement and true-occlusion corrective

## Outcome

This Base corrective closes the two implementation causes recorded in
`feedback-1.5-replacement-occlusion-parity-20260725.md`:

- generic Cocos synchronization now leaves both box-half frames, active state
  and transform untouched while the domain box lifecycle is `replacing`;
- screw input and `legalTapIds()` no longer use a global top-layer band;
  rejection depends on active, strictly higher plates in the screw's actual
  coverage set; and
- plate projection uses `visiblePlateIds` exactly. Visibility remains
  `top..top-3`, while native dynamic-body ownership remains `top..top-1`.

The existing Plate -> Hole -> Screw hierarchy is retained. A present screw
therefore follows its owner plate, while transfer rollback reparents it to its
persistent home hole at local zero.

## Reference reconciliation

The supplied compiled build remains the bounded reference authority:

`inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/index.5c69d.js`

The relevant compiled paths are:

- `C_Box.addScrew`, `C_GameScrew.onFullBox` and `C_Box.initBox`: the queued
  replacement frame is assigned before the new box enters and must not be
  repainted with the completed palette;
- `C_Hole.onTouchOpen`: coverage rejection scans positive actual higher-layer
  contacts rather than applying a separate global tap band; and
- `C_Customs.checkPlate`: the layer band controls plate visibility and physics
  activation.

This is parity against the validated compiled playable artifact, not a claim
of exact authored source.

## Implementation boundaries

1. `ScrewPuzzleDomain.beginTap()` and `legalTapIds()` retain active-owner,
   present-screw, destination-capacity and true-coverage checks, but remove
   `topActiveLayer - 1` as an input rule.
2. Snapshot `tappablePlateIds` now reports all active plate owners. It is no
   longer an alias for the physics band.
3. `shouldSynchronizeTargetBoxVisual()` is the shared pure policy used by the
   Cocos projection and deterministic tests. `replacing` returns false; active
   and inactive settled states return true.
4. `isPlatePresentationVisible()` makes the engine-active plate set equal to
   `snapshot.visiblePlateIds`, independently of `plate.dynamic`.
5. Replacement queue order, timing, concurrent per-box pipelines, exact-once
   settlement, drain order, checksum and terminal rules are unchanged.

## Direct regressions

- `F15-BOX-CONTINUITY` holds three replacement transitions after their new
  frames are assigned, forces three generic synchronizations, then settles one
  sibling. The other replacing visuals remain the same objects and every
  replacement settles exactly once. A second end-to-end driver/domain run
  holds two null replacements after departure, forces the same syncs and one
  sibling settlement, then proves exact-once settlement and final inactivity
  without repaint, reactivation or repositioning while either box is replacing.
- `F15-TRUE-OCCLUSION` uses an exposed layer-0 screw plus a remote active
  layer-2 plate. The screw is legal and accepted. A fresh domain with a real
  higher contact rejects immutably with the blocker ID; same/lower contacts
  remain ignored. A live-transform control advances the higher plate through
  `released` to `falling`: actual overlap still blocks, while remote existence
  remains legal.
- `F15-VISIBILITY-HIERARCHY` asserts visibility `top..top-3`, dynamic ownership
  `top..top-1`, exact presentation activity from `visiblePlateIds`, and retains
  the Plate -> Hole -> Screw source contract.
- Solver/replay reruns all ten levels for three deterministic seeds.

## Verification receipt

Executed from the project root on 2026-07-25:

| Check | Result |
| --- | --- |
| Focused domain/adapter/component tests | **44/44 PASS** |
| Solver/replay matrix | **3/3 PASS**, 30/30 solved, `maximumExpanded=93`, `maximumBeam=1` |
| Complete Base Stage 1 + Stage 2 suite | **79/79 PASS** |
| Cocos Creator 3.8.8 Node-mode adapter/component tests | **29/29 PASS** |
| `git diff --check` | **PASS** |

The complete suite command was:

```powershell
node tools/run-typescript.mjs --test --test-isolation=none `
  test/base-layer/stage1/*.test.ts `
  test/base-layer/stage2/*.test.ts
```

The Cocos-facing focused command was:

```powershell
$env:ELECTRON_RUN_AS_NODE='1'
& 'C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe' `
  --import tsx --test `
  test/base-layer/stage2/cocos-components.test.ts `
  test/base-layer/stage2/cocos-adapters.test.ts
```

## Review boundary

This receipt is Base-worker logic and Cocos-facing source evidence. It does not
claim an independent QC PASS, a live scene capture, a player-visible comparison
or Gate 2 approval. The next review should reproduce simultaneous sibling
replacement in the running scene and inspect an exposed screw below a remote
higher plate.
