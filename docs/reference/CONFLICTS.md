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
