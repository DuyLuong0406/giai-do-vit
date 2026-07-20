# Reference conflicts

| ID | Evidence A | Evidence B | Resolution/status |
| --- | --- | --- | --- |
| `REF-CON-001` | User asks for a “100%” clone. | Original source/GD is missing; manifest supplies a compiled build only. | Use `exact-observable-clone`. Hidden/source identity is not claimed; all observable checkpoints require runtime evidence. |
| `REF-CON-002` | Project template defaults creative freedom to 20%. | Exact clone requires no deliberate visual/mechanic deviations. | Creative freedom cannot change identity, mechanics, geometry, timing or balance; supplied production media is reused. Any deviation requires explicit approval. |
| `REF-CON-003` | Compiled static code exposes exact constants/formulas. | Artifact authority is playable build, not source-code. | Label records `inferred (compiled-build static)` with high confidence, never `exact-source`; close with runtime measurement. |
| `REF-CON-004` | Portal mirror metadata contains prior runtime claims and extra art. | Those files are outside declared artifact paths. | Keep unclassified/non-authoritative until manifest is amended. |
| `REF-CON-005` | Build is Cocos Creator 2-era web-mobile. | Target project is Creator 3.8.8. | Port semantic behavior; do not copy engine APIs or assume identical physics/tween execution. |
| `REF-CON-006` | Static data contains mojibake Vietnamese strings. | Chrome renders readable Vietnamese selector, board, result and exit labels. | Use rendered copy/glyph geometry as visual evidence while keeping font identity/fallback unknown because no font file or computed style was captured. |
| `REF-CON-007` | Some capture filenames imply animation phases or a “race.” | Several late frames are byte-identical and Chrome inputs were sequential. | Treat filenames as observation windows only; do not claim distinct phases or true sub-frame concurrency without event instrumentation. |
| `REF-CON-008` | Several route end-state selector JPEGs are byte-identical. | Replay, failure and exit action contexts differ. | Image bytes prove the visual end state; route identity must cite the recorded ordered action context and compiled call path. |

No contradiction between declared rights and requested reuse was identified.

## Reopened Stage 0 conflicts — 2026-07-20

The supplemental brief/images are **developer-supplied intended design**. They do not retroactively change facts extracted from the original immutable compiled build.

| ID | Original package evidence | Supplemental target/brief | Resolution/status |
| --- | --- | --- | --- |
| `REF-CON-009` | Eight authored `Customs1..8` layouts; displayed levels above 8 repeat `Customs2..8`. | Ten authored/configured levels requested. | Deliberate project-owned expansion. Require ten explicit catalog entries; levels 9/10 are not present in source evidence. |
| `REF-CON-010` | Level 1 is 4 plates/15 holes. | Target 01 shows one wooden plate/three screws. | Incompatible board baselines. Replacement Gate 0 must select source, target, or an explicitly documented hybrid. |
| `REF-CON-011` | No run countdown or drag-rotation input; all 104 source plate instances have 0° Z rotation. | Targets show `04:xx`, `Drag to rotate`, and changed assembly orientation. | New mechanics/config, not recovered source settings. `_timer=1` is only a plate-maintenance poll. |
| `REF-CON-012` | Three 3-slot color boxes plus one 5-slot temporary tray. | Targets show a seven-socket rack and two lock icons. | Do not equate visual sockets with source gameplay slots. Capacity/role/unlock behavior requires typed project config. |
| `REF-CON-013` | One prefab/run per source level; no phase list. | Targets 05/06 and 10/11 show two-step states. | New ordered phase model and transition rule are required if approved. Pixels cannot define either phase. |
| `REF-CON-014` | No lock/key object/class/config. | Targets 08/10 show numbered lock boxes. | New obstacle mechanic, data schema, solver validation, and acceptance cases are required. |
| `REF-CON-015` | First-clear X2 external handoff; no core wallet/coin balance. | Result/HUD targets show +50 and accumulated coins. | New retention/economy policy. Base output remains factual and cannot grant/mutate currency. |
| `REF-CON-016` | Scalar highest-unlocked selector with arrows; no map/energy/shop/hard tag. | Target 15 shows map nodes 6–9, energy, shop, start nav, hard level 7. | New independent retention/presentation scope; never a Base level-layout field. |
| `REF-CON-017` | Source result panels/copy use supplied art and first-clear/replay distinction. | Targets use `Epic!` plus different emoji reactions. | New Gearbox Post presentation; resolve supplied-art reuse expectations before production. |
| `REF-CON-018` | Source boot target is 60 FPS. | An independent audit briefly reported 30 FPS without an authored anchor. | Keep 60 FPS. Whole-package search finds `main.80791.js:91 frameRate: 60` and no authored `setFrameRate(30)`. |

Acceptance `REF-CONFLICT-001`: **PASS** — every material source/target contradiction is named, no screenshot-only claim is promoted to source fact, and ownership/decision routes are explicit. The conflicts themselves remain replacement Gate 0 decisions rather than silently resolved implementation choices.
