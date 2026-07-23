# Runtime evidence report

## Outcome

The supplied playable build was exercised in Google Chrome and now has a canonical Stage 0 evidence set. Binary integrity passes, representative player-visible flows are reconciled with the compiled static analysis, and every known capture limitation is explicit. The evidence supports presenting Stage 0 for developer approval under `exact-observable-clone`; it does not claim unavailable hidden/source identity.

Canonical evidence: [../evidence/runtime](../evidence/runtime/README.md). Normalized manifest: [capture-manifest.json](../evidence/runtime/capture-manifest.json).

Authority boundary: only artifacts under `docs/reference/evidence/runtime/**` back `REF-RT`. `REF-RT-001..011` may serve as bounded original-build visual/game-feel references; `REF-RT-012` is console-only. The separately supplied `USER-PORTRAIT-*` PNGs are visual/QC-only evidence and never become runtime traces, config, exact geometry, or production assets.

## Provenance and integrity

- Capture/export timestamp supplied by the source manifest: `2026-07-17T05:55:45.882Z`. No separate capture start/end timestamps exist.
- Runtime URL: `http://127.0.0.1:4173/`.
- Chrome viewport: 720×1280, DPR 1, portrait.
- Declared build hash: `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`, matching [SOURCES.md](../SOURCES.md).
- Source inventory: 66 tracked artifacts; all 66 matched byte count and SHA-256. All 64 JPEGs passed SOI/JFIF/EOI signature checks.
- Canonical project copy: 62 JPEGs plus the console log. The two omitted root JPEGs were exact duplicates of `REF-RT-001` files.
- Source metadata is preserved as [source-capture-manifest.json](../evidence/runtime/source-capture-manifest.json) and [source-artifact-inventory.json](../evidence/runtime/source-artifact-inventory.json).

The control surface did not expose Chrome version, user agent or locale. These values are null in the normalized manifest rather than guessed.

## Player-visible reconciliation

| Flow slice | Runtime result | Static reconciliation |
| --- | --- | --- |
| Loading/selector | One splash frame at 87.3% reaches the selector; selector copy renders readable Vietnamese | Confirms boot-to-selection path, but not full request/progress ordering |
| Selection bounds/lock | Display level 1 lower state, level 51 upper state and locked level 2 are visible | Confirms arrow-handler bounds 0…50; unbounded initialized index 51 remains static-only |
| Base board | Clean levels 1 and 2 show the title, three target boxes, five tray slots, progress and layered board | Confirms 720×1280 composition and serialized first-two-layout geometry |
| Matching screw | Lift/enlarge, travel, insertion and settled state are sampled | Confirms transfer semantics; exact easing/rotation/audio remain unavailable |
| Covered screw | Horizontal rejection feedback occurs and screw remains in its hole | Confirms covered rejection; exact amplitude/timing/audio remain unavailable |
| Temporary tray/drain | Nonmatching screw enters the tray; a later matching target drains compatible screws | Confirms routing and before/after drain; exact event order/timing is not instrumented |
| Box completion | Third screw fills a box, followed by shake, upward departure, replacement and progress change | Confirms lifecycle; does not prove plate physics response or formal tween tolerances |
| First clear | `Chiến thắng`, `Tiền thưởng lần đầu`, `X2`, `Tiếp tục`; level 2 unlocked in-session | Confirms first-clear presentation/progression route; reload persistence and event order remain unobserved |
| Replay clear | Regular win omits the first-clear reward panel | Confirms presentation difference; event absence remains a static call-path claim |
| Failure | Fifth sequential tray screw yields `Thất bại` and `Trở lại`; action returns to selector at level 2 | Confirms normal failure route; simultaneous reservation race remains unobserved |
| Exit | `Thật đáng tiếc`, `Từ bỏ`, `Tiếp tục`; cancel restores board and confirm returns to selector | Confirms routing; modal pause/input blocking was not explicitly tested |
| Portal isolation | VNG GameInfoLoader/game-info errors recur while core selector/gameplay stays usable | Confirms observed SDK-error isolation only, not every network/loading-overlay failure mode |

## Runtime timing samples

The source export reports relative observation windows, not instrumented animation events:

| Scenario | Reported samples (ms) | Permitted interpretation |
| --- | --- | --- |
| cached selector ready | about `962` | representative cached observation only; source field name is ambiguous |
| start click / board sample | `1382`, `3591` | two recorded interaction/sample points, not an end-to-end start tolerance |
| matching screw | `462, 619, 759, 961, 1268` | bounds representative visible states; late duplicates prove settled state |
| covered rejection | `311, 404, 531, 670, 811, 983, 1248` | shake followed by stable return; later reset files are identical |
| nonmatching tray | `480, 700, 994, 1397` | observation windows; three later files are identical and do not prove distinct phases |
| box completion | `466, 622, 827, 1029, 1264, 1513, 1842` | sampled flight/full/shake/departure windows; not a formal easing curve |

No tolerance should be promoted from these single-run samples. Later Cocos QC must define scenario-specific visual and timing tolerances against the images and repeat the measurements.

## Level 2 layout reconciliation

Runtime [level 2](../evidence/runtime/REF-RT-003/02-level-2-clean-board.jpg) matches the serialized three-layer structure:

1. Layer 1: yellow `Plate_5H` cross/hourglass at `(0,0)`.
2. Layer 2: four cyan `Plate_4H` instances at NW `(-160,160)`, NE `(160,160)`, SE `(160,-160)` and SW `(-160,-160)`.
3. Layer 3: pink `Plate_3H` heart at `(0,0)`.

The heart holes are free. The heart blocks cyan NW-H4, NE-H1, SE-H2 and SW-H3. The cross is blocked as follows: H1 by SW; H2 by NW plus heart; H3 by NE plus heart; H4 by SE; H5 by heart. Removing the heart frees the four inner cyan screws and cross H5. Removing cyan plates frees cross corners SW→H1, NW→H2, NE→H3 and SE→H4.

Important porting constraint: root positions serialized in the source plate prefabs are not instance positions. `Customs2` plate instances without `_trs` use `(0,0)`; copying editor root coordinates from the source prefab would misplace the Cocos 3 reconstruction.

Static anchors: `config.5c69d.json`, serialized pack `assets/main/import/0f/0fbac74ab.25e1b.json`, and compiled symbols `C_Customs.initCustoms`, `C_Plate.autoGroup`, `C_Hole.onCollisionEnter` and `C_Hole.onTouchOpen`.

## Constraint register

| Constraint | Stage 0 disposition | Required downstream treatment |
| --- | --- | --- |
| Audio not audibly captured | constrained-unobservable; semantic seven-clip mapping remains statically exact | implement mapped clips; tune playback/mix only against later authorized evidence or explicit developer decision |
| No storage inspection/mutation | constrained-unobservable | unit-test exact `parseInt(value) || 0`, index 51/display level 52 and reload persistence without claiming a reference screenshot |
| No simultaneous canvas calls | constrained-unobservable | deterministic integration test for reservations, fifth commit and queued drain |
| Single-run random samples | insufficient for distribution estimate | preserve compiled triple-balanced/Fisher–Yates algorithm and test statistically |
| No formal geometry/motion tolerance | unavailable | establish Target Output Pack dimensions from images, then measure actual Cocos Preview output |
| No Chrome version/UA/locale | unavailable | record these for every Cocos QC run; do not backfill the reference capture |
| Reused selector end-state JPEG | visual-only evidence | pair with action trace; never infer route solely from image bytes |
| VNG error only | partial portal coverage | keep optional platform adapters isolated; do not claim all SDK/network failure modes |

## Independent audit corrections applied

- `REF-RT-012` is present in the source checkpoint map and inventory.
- Duplicate root screenshots were omitted from the canonical project tree.
- Byte-identical late frames are described as stable observation windows, not distinct animation phases.
- Ambiguous `REF-RT-006` auxiliary states remain available but are not used as causal proof.
- `REF-RT-010` legacy filenames containing “race” do not establish simultaneous input.
- First-clear evidence proves only an in-session unlock, not persistence after reload.
- SDK console evidence is scoped to the observed missing-game-info failure while the puzzle remained playable.
