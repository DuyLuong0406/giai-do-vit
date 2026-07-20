# Stage 0 current-evidence resource report

## Verdict

Status: **FIX_READY**.

| Scope | Status | Meaning |
| --- | --- | --- |
| Reference catalog evidence integrity | **PASS** | Runtime manifest/report and all eleven portrait PNG records are present, traceable and hash-bounded. |
| Production Cocos resource preflight | **BLOCKED / NOT STARTED** | No production scenes, prefabs, isolated assets, fonts, audio mapping, import metadata or approved runtime paths have been audited. |

This report supports a headless evidence-catalog correction only. It is not
quality-preflight for a producer task, does not create .agent-work/quality
state, and grants no player-visible PASS.

## Authority and use boundary

### Original-build runtime evidence

- Evidence set: giai-do-vit-gate0-runtime-20260717.
- Authority: bounded observed runtime.
- Runtime URL at capture: http://127.0.0.1:4173/.
- Capture profile: 720x1280 CSS pixels, DPR 1, portrait.
- Build tree SHA-256:
  4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3.
- Integrity: 66/66 source inventory records matched; 64 JPEG records passed
  byte/hash/signature checks; 62 canonical JPEGs are retained.
- Visual-target range: REF-RT-001..011.
- REF-RT-012: console-only, visualTarget=false.
- Runtime resource path in the future Cocos project: none. These are
  comparison artifacts, not importable production resources.

Source:
[capture-manifest.json](../../reference/evidence/runtime/capture-manifest.json)
and [RUNTIME-EVIDENCE.md](../../reference/product/RUNTIME-EVIDENCE.md).

### User portrait evidence

- Evidence set: user-portrait-targets-20260720.
- Authority: visual-reference.
- Usage: reference-and-qc-only.
- Integrity: 11/11 byte counts, dimensions and SHA-256 values match; all
  eleven hashes are unique.
- Runtime resource path: none.
- Alpha, pivot, slicing, atlas, compression and Cocos import settings:
  not applicable to these flattened reference captures.

Source:
[portrait manifest](../../reference/evidence/user-portrait-targets-20260720/manifest.json).

## Portrait artifact inventory

Canvas dimensions are native PNG metadata only. They do not establish browser
viewport, safe area, DPR, responsive scale, exact geometry or asset slicing.

| Resource ID | Evidence path suffix | Bytes | Native canvas | SHA-256 | Readiness |
| --- | --- | ---: | ---: | --- | --- |
| USER-PORTRAIT-001 | 01-level-03-selector.png | 212,943 | 617x905 | 7a84ef557c3d1566af8bb4ba940f8fa85711f5c903f85b7553b629d8d9f36e7e | Catalog reference ready. |
| USER-PORTRAIT-002 | 02-level-03-gameplay-00.png | 231,712 | 620x908 | 91f8275b61b1326d44e525bbbe4c13ddd0aa84ff5f293f78489b78aac23126af | Catalog reference ready. |
| USER-PORTRAIT-003 | 03-level-03-gameplay-31.png | 204,516 | 619x915 | ffa1bfe62d947bce712b7097790d92ffa85f0bbfe43c2da69be4b6890eeb321a | Catalog reference ready. |
| USER-PORTRAIT-004 | 04-level-03-gameplay-84-browser.png | 76,734 | 620x951 | 9578b09184971bd7de065663953b60a8804f54d982625b6185b39ca4532a54b0 | Source ready; game-only comparison blocked pending provenance crop. |
| USER-PORTRAIT-005 | 05-level-03-first-clear-result.png | 274,493 | 616x910 | a2460e82c191611201047828de74ac4774ee2023ce3f190f916c253b3438f7cd | Catalog reference ready. |
| USER-PORTRAIT-006 | 06-level-04-selector.png | 224,857 | 620x907 | c7572ca530b8fc2161ffbe33281239827840195d37df9d3f4dfaf4f6e31f3156 | Catalog reference ready. |
| USER-PORTRAIT-007 | 07-level-04-gameplay-00.png | 287,106 | 617x914 | d8ee9bec88ef35ed1638b30acd96741f361c54bf459c28b157ea1d8ebe8b8d8d | Catalog reference ready; complete board unavailable. |
| USER-PORTRAIT-008 | 08-level-04-gameplay-68.png | 189,355 | 619x907 | c6f64203996a982d564a6bcca782a8bcade9bfc3cd8b1b836c01f2047a189923 | Catalog reference ready; clipping/occlusion retained. |
| USER-PORTRAIT-009 | 09-level-04-first-clear-result-confetti.png | 362,190 | 618x912 | 3d5476147f5df5a23b968274cf2c6fa7efae403c01e88a389b71dc7a01c37068 | Catalog reference ready; one sampled confetti frame only. |
| USER-PORTRAIT-010 | 10-level-05-selector.png | 215,071 | 620x919 | 6ae236ef85b82e7c2aa9727d1a57f4569e96b50d50f563b1e833008dcc816596 | Catalog reference ready; no Level 5 gameplay target. |
| USER-PORTRAIT-011 | 11-level-05-first-clear-result.png | 252,042 | 617x912 | ce2a7c53958540f823cf69d1aaf3908585e803193eaf602e415667ed4eb36b4b | Catalog reference ready; no Level 5 gameplay target. |

## USER-PORTRAIT-004 normalization requirement

The source must remain unchanged. No derivative is created in this task. A
future game-region crop must record source ID/path/hash, native-pixel crop
rectangle, tool/version/operator/time, derivative path/hash/dimensions and the
reason for excluding browser controls. Until then, catalog integrity passes
but game-only pixel comparison is blocked for this checkpoint.

## Production resource readiness

| Required production family | Current evidence | Runtime readiness | Required owner action |
| --- | --- | --- | --- |
| Cocos scenes and prefabs | No approved production scene/prefab inventory. | **BLOCKED** | Producer must declare exact project paths, ownership and checkpoint use. |
| Gameplay sprites and textures | Original package contains reusable visual assets, but no corrected target-to-runtime map exists. | **BLOCKED** | Map each approved element/resource ID to an exact copied project asset and verify dimensions/alpha. |
| UI controls and result presentation | Flattened reference frames only. | **BLOCKED** | Map isolated runtime resources and state ownership; do not import screenshots as UI. |
| Fonts and localization | Visible reference typography exists; no approved production font/fallback/glyph audit. | **BLOCKED** | Declare font rights, runtime path, import settings, fallback and glyph comparison. |
| Audio | Original package contains audio evidence; no corrected production cue/path/mix mapping. | **BLOCKED** | Declare exact audio files, cue semantics, import settings, volume/overlap behavior and checkpoints. |
| Visual effects | One portrait result frame visibly samples confetti; no approved runtime effect resource or behavior. | **BLOCKED** | Declare effect resources, ownership, timing and comparison checkpoints. |
| Import metadata | No approved Cocos import inventory for the corrected implementation. | **BLOCKED** | Record dimensions, format, alpha, pivot, slicing, atlas, compression and platform settings. |
| Level-specific portrait coverage | Level 3 and 4 partial gameplay; Level 5 selector/result only; other requested rows absent. | **BLOCKED** | Keep gaps explicit; approve new targets from owned design/config rather than invent from runtime or pixels. |
| Responsive viewport and safe area | Original runtime profile is known; PNG canvases are not viewports. | **BLOCKED** | Each producer task must declare its approved preview viewport, DPR, orientation and safe area. |
| Balance evidence | Approximate thirty-minute direction only. | **BLOCKED** | Approve corrected catalog and measurement protocol, then collect qualified-player evidence. |

## Evidence non-equivalence

Evidence-integrity PASS means the reference files and metadata are internally
traceable. It does not mean:

- production assets are complete or usable;
- pixels define config, geometry, hit areas or Cocos transforms;
- visible selector/result states prove rewards, unlocks, saves or persistence;
- original runtime behavior supplies missing level-specific target imagery;
- source canvas dimensions define the future Chrome viewport;
- visual, game-feel or balancing acceptance has passed.

## Preflight consequence

Every future player-visible task needs a new task-specific Target Output Pack,
Resource Report and machine quality-check ID. Production preflight must remain
preflight-blocked until required resources, paths, imports, viewport, scenario,
config revision, seed and acceptance criteria are approved.

Current machine state:

- catalog evidence integrity: **PASS**;
- production resource preflight: **BLOCKED / NOT STARTED**;
- machine quality check created: **no**;
- Cocos Browser Preview reviewed: **no**;
- Google Chrome comparison PASS: **no**;
- corrected Gate 0 approval: **no**.
