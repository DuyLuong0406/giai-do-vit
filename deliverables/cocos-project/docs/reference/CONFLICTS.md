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

## Corrected current conflicts — 2026-07-20

The former supplement was withdrawn. Its package identity, fifteen screenshots, hashes, coverage aliases, and any mechanic or UI interpretation derived only from it are not current evidence. The old `REF-CONFLICT-001` acceptance is superseded. Historical IDs `REF-CON-010..017` are invalidated records only; their former detailed claims are intentionally absent from the current decision table.

| ID | Evidence A | Evidence B | Resolution/status |
| --- | --- | --- | --- |
| `REF-CON-009` | The immutable build has eight authored `Customs1..8` layouts; after displayed level 8, levels 9–15 map to `Customs3, Customs4, Customs5, Customs6, Customs7, Customs8, Customs2`, then repeat. | Direct developer intent is approximately ten explicit config-loaded levels and approximately thirty minutes of first-clear play. | Keep both with different provenance. The exact project catalog count, IDs, ordering, geometry, reuse, per-level timing, and terminal progression behavior remain unapproved. No missing entry may be synthesized from an image or run output. |
| `REF-CON-018` | The immutable boot script sets 60 FPS. | A former audit asserted 30 FPS without an authored anchor. | Keep 60 FPS as compiled-build static evidence. Effective runtime FPS and Cocos acceptance tolerances remain unmeasured. |
| `REF-CON-019` | Source/runtime evidence defines the original build's levels 1–2 flow and eight serialized layouts. | `USER-PORTRAIT-*` visibly labels partial selector/gameplay/result samples as levels 3–5. | Treat the images as bounded visual checkpoints only. They do not approve mapping to a source layout or future project catalog, nor complete geometry/mechanics for those labels. |
| `REF-CON-020` | Original runtime captures use a recorded 720×1280 DPR1 viewport. | The eleven portrait PNGs vary from 616–620 px wide and 905–951 px high; one includes browser chrome and other frames clip/obscure the board. | Do not infer a second design resolution. QC must record per-checkpoint crop/scale/viewport normalization before comparison; no image may become config or an asset. |

Acceptance `REF-CONFLICT-WITHDRAW-001`: **PASS for authority hygiene** — withdrawn material is removed from current authority, surviving source/runtime facts are retained, portrait claims are bounded, and unresolved product decisions remain explicit. This does not approve an exact project level catalog or open Stage 1.
