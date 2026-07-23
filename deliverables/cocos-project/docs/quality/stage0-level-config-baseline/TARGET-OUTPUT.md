# Stage 0 current-evidence target output pack

## Status and authority

Status: **FIX_READY / CATALOG EVIDENCE ONLY**.

This QC-owned pack replaces the superseded target catalog with the evidence
that is currently authorized:

- original-build runtime checkpoints REF-RT-001..011, used only as bounded
  visual and game-feel references;
- eleven project-owner portrait references USER-PORTRAIT-001..011, used only
  as bounded visible-composition targets;
- REF-RT-012, retained as console-only evidence with visualTarget=false.

The normalized source maps are
[runtime capture manifest](../../reference/evidence/runtime/capture-manifest.json),
[runtime evidence report](../../reference/product/RUNTIME-EVIDENCE.md), and
[portrait manifest](../../reference/evidence/user-portrait-targets-20260720/manifest.json).
Exact machine-readable target records are in
[TARGET-MANIFEST.json](TARGET-MANIFEST.json).

This pack is not a Cocos screenshot, production Resource Report, executable
level definition, quality-check PASS, or corrected Gate 0 approval. The active
task is headless evidence correction.

## Acceptance records

| ID | FIX_READY condition |
| --- | --- |
| QC-RT-TARGET-001 | The active catalog contains only REF-RT-001..011, console-only REF-RT-012, and USER-PORTRAIT-001..011, with current authority and limitations. |
| QC-RT-COVERAGE-001 | Portrait coverage is exact: Level 3 selector/0%/31%/84%-browser/result; Level 4 selector/0%/68%/result-confetti; Level 5 selector/result with no gameplay; Levels 1-2 and 6-10 absent. |
| QC-RT-BOUNDARY-001 | Pixels and runtime samples cannot become config, exact geometry, production assets, reward/persistence proof, or missing evidence. |
| QC-RT-VIEWPORT-001 | 720x1280, DPR 1, portrait applies only to original runtime captures; each PNG size is native canvas metadata, and USER-PORTRAIT-004 requires a provenance-recorded crop. |
| QC-RT-PREFLIGHT-001 | Evidence integrity may pass for this catalog while production resource preflight remains **BLOCKED / NOT STARTED** and no machine quality PASS is created. |

## Hard evidence boundary

    authorized reference evidence
      -> bounded QC target and explicit gap
      -> future approved producer scenario
      -> Cocos Browser Preview in Google Chrome
      -> target-versus-actual comparison
      -> FIX_REQUIRED or independent PASS

The following are forbidden:

- reading screenshots, OCR, captured scene nodes, docs, inputs or previous
  output as executable level data;
- treating visible pixels as complete or exact board geometry;
- importing flattened reference captures as production sprites or UI;
- inferring a reward transaction, unlock, save, reload or persistence effect
  from result/selector pixels;
- using original runtime behavior to fill a missing level-specific portrait
  composition;
- inventing a tolerance from a single sampled frame or filename.

## Original-build runtime targets

The original capture profile is 720x1280 CSS pixels, DPR 1, portrait, build
tree SHA-256
4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3.
That profile describes only this evidence set. It is not automatically the
viewport contract for a future Cocos task.

| ID | Visual target | Bounded target | Limitation |
| --- | --- | --- | --- |
| REF-RT-001 | yes | Loading-to-selector presentation. | One loading sample and selector end state do not define full request/progress ordering. |
| REF-RT-002 | yes | Selector lower, upper and locked visible states. | Storage and unbounded initialized states are not visual targets. |
| REF-RT-003 | yes | Clean original-build boards for displayed Levels 1 and 2. | Does not define a corrected catalog or executable geometry. |
| REF-RT-004 | yes | Matching-screw lift, travel, insertion and settle. | No formal timing, easing, rotation or audio tolerance. |
| REF-RT-005 | yes | Covered-screw rejection and return. | Amplitude, timing, input lock and audio are not formally measured. |
| REF-RT-006 | yes | Temporary holding and later compatible drain before/after states. | Exact causality, event order and timing are unavailable. |
| REF-RT-007 | yes | Box fill, feedback, departure, replacement and progress change. | Plate response and formal motion tolerance are unproven. |
| REF-RT-008 | yes | First-clear result and in-session next-level availability. | Pixels do not prove reward grant, reload persistence or event order. |
| REF-RT-009 | yes | Replay-result presentation distinct from first clear. | Hidden command/effect absence is not visual proof. |
| REF-RT-010 | yes | Normal failure presentation and selector return. | Simultaneous reservation/drain behavior remains unobserved. |
| REF-RT-011 | yes | Exit modal, cancel restoration and confirmed selector return. | Modal pause and input blocking were not measured. |
| REF-RT-012 | **no** | Console observation of optional-service error isolation. | Console-only; visualTarget=false and not coverage for every network failure. |

Runtime evidence supplies bounded generic flow and feedback only. It does not
authorize a level-specific target where portrait coverage is absent.

## User portrait targets

The dimensions below are immutable native PNG canvas metadata. They are not
browser viewport, DPR, safe-area, responsive scale or complete game geometry.

| ID | Native canvas | Bounded visible checkpoint | Limitation |
| --- | ---: | --- | --- |
| USER-PORTRAIT-001 | 617x905 | Level 3 selector. | No selector behavior, unlock, reward or catalog mapping proof. |
| USER-PORTRAIT-002 | 620x908 | Level 3 gameplay, displayed 0%. | No authoritative destination rules, color construction or full geometry. |
| USER-PORTRAIT-003 | 619x915 | Level 3 gameplay, displayed 31%. | No causal action trace, progress formula or timing. |
| USER-PORTRAIT-004 | 620x951 | Level 3 gameplay, displayed 84%, with browser controls. | Requires provenance crop; game-only viewport and missing board state remain unknown. |
| USER-PORTRAIT-005 | 616x910 | Level 3 first-clear result. | No transaction, persistence, routing, duration or audio proof. |
| USER-PORTRAIT-006 | 620x907 | Level 4 selector. | No preview specificity, interaction or unlock proof. |
| USER-PORTRAIT-007 | 617x914 | Level 4 gameplay, displayed 0%. | Lower board is clipped; complete configuration is unavailable. |
| USER-PORTRAIT-008 | 619x907 | Level 4 gameplay, displayed 68%. | Lower/right content is clipped or occluded; no causal or capacity proof. |
| USER-PORTRAIT-009 | 618x912 | Level 4 first-clear result with visible confetti sample. | One frame does not define animation duration, randomness, routing or audio. |
| USER-PORTRAIT-010 | 620x919 | Level 5 selector. | Does not supply Level 5 gameplay or preview/catalog identity. |
| USER-PORTRAIT-011 | 617x912 | Level 5 first-clear result. | No Level 5 gameplay/final-board evidence or transaction proof. |

## Portrait coverage and gaps

This is an evidence-coverage matrix, not an accepted catalog declaration.

| Level | Portrait targets | Coverage |
| ---: | --- | --- |
| 1 | none | Absent. Runtime supplies generic original-build behavior only. |
| 2 | none | Absent. Runtime supplies generic original-build behavior only. |
| 3 | USER-PORTRAIT-001..005 | Selector, displayed 0%, 31%, 84% with browser controls, first-clear result. |
| 4 | USER-PORTRAIT-006..009 | Selector, displayed 0%, 68%, first-clear result with one confetti sample. |
| 5 | USER-PORTRAIT-010..011 | Selector and first-clear result; **no gameplay target**. |
| 6 | none | Absent. |
| 7 | none | Absent. |
| 8 | none | Absent. |
| 9 | none | Absent. |
| 10 | none | Absent. |

The direct product direction remains approximately ten explicit,
configuration-loaded levels and approximately thirty minutes of first-clear
play. Exact corrected catalog identity and per-level targets are not yet
approved, so this matrix cannot manufacture missing levels or visuals.

## Required provenance crop for USER-PORTRAIT-004

The original PNG must remain byte-for-byte unchanged. A later QC task may
create a game-region derivative only after recording:

1. source ID, project path and source SHA-256;
2. crop rectangle in native source pixels;
3. tool, version, operator and creation time;
4. derivative path, dimensions and SHA-256;
5. reason for excluding browser controls;
6. links from both the comparison report and derivative back to the preserved
   source.

Until that record exists, the source is valid catalog evidence but is not
ready for game-only pixel comparison. No crop is created by this task.

## Future Cocos Browser Preview protocol

Every future player-visible producer task must create a new task-specific
Target Output Pack and Resource Report. It must then:

1. run the approved config through the owning production API and Lab;
2. launch Cocos Browser Preview through the supported project workflow;
3. open the actual preview URL in Google Chrome without assuming a port;
4. record build identity, config ID, config revision/digest, random seed,
   scenario ID, runtime URL, Chrome version, user agent, locale, viewport CSS
   pixels, DPR, orientation, safe area and capture time;
5. capture entry, action/intermediate, result and required error states;
6. keep runtime reference, portrait target, normalization derivative and
   actual Cocos evidence in distinct paths;
7. compare visual fidelity, game feel and balancing independently;
8. return FIX_REQUIRED for any unmet required criterion; return PASS only
   with current Chrome evidence and no open findings.

The task owner must approve its viewport. 720x1280, DPR 1 may be selected when
intentionally comparing the original runtime profile, but it must not be
copied from a PNG canvas or treated as a universal responsive contract.

## Comparison dimensions

### Visual fidelity

Compare only visible, source-supported facts: composition, hierarchy,
relative scale, color family, typography appearance, silhouettes, layering,
control/state visibility, clipping and the sampled result/confetti state.
Missing or occluded regions are unknown, not creative license.

### Game feel

Use REF-RT-001..011 to bound generic flow, feedback and motion checkpoints.
Measure future input response, state order, motion samples, settling and
feedback in Chrome. Original single-run sample windows are reference
observations, not numeric acceptance tolerances. Audio, haptics and exact
timing remain blocked until owning specifications and resources exist.

### Balancing

The approximately thirty-minute first-clear goal remains **BLOCKED**. Before a
balancing verdict, owners must approve the corrected catalog, measurement
start/end, config revisions, seed protocol, player qualification, sample size,
retry handling and numeric acceptance range. QC must report per-level and
aggregate observations. Creative freedom cannot become a balance tolerance.

## Creative freedom

creative_freedom_percent: 20

This applies only to presentation details where every authorized reference is
silent. It cannot change mechanics, layout obligations, copy meaning, timing,
balance, hit areas, config, persistence, rewards or visible source identity.

## Resource and verdict status

- Catalog evidence integrity: **PASS**.
- Production Resource Report: **BLOCKED / NOT STARTED**.
- Missing production audit: scenes, prefabs, runtime sprites/textures, fonts,
  audio, import settings and source-to-runtime mappings.
- Machine quality check created: **no**.
- Player-visible PASS granted: **no**.
- Corrected Gate 0 approved by QC: **no**.

See [RESOURCE-REPORT.md](RESOURCE-REPORT.md) for the resource boundary and
[REVIEW-GUIDE.md](REVIEW-GUIDE.md) for the review order.
