# Reference analysis and reverse-engineering contract

Turn validated provider evidence into a reproducible developer report without treating observations as approved project design.

## Required report

Create `docs/reference/REFERENCE-ANALYSIS.md` for every Stage 0 intake, including brief-only projects. It is a navigation and handoff report, not an owning specification. It must contain:

1. Package/build identity, analyzed artifact IDs, versions or hashes, validation status and permitted usage.
2. Approved fidelity mode: `exact-source-clone`, `exact-observable-clone`, `adaptation` or `inspiration`, including the evidence threshold and art-reuse policy it imposes.
3. Supplied-data inventory and coverage: source, playable/build, docs, flows, visuals, assets, data and links. Include a source census by module/config/asset responsibility and mark every relevant surface analyzed, excluded with reason, vendor/generated, blocked or still unreviewed.
4. Product boundary and a concise Base Layer description: player fantasy, core loop, start/end, controls, camera and factual outcomes.
5. End-to-end flow from entry and Preparation through the Base Layer, Post and return/navigation paths, including loading, retry, failure and unavailable states when observed.
6. A stable feature catalog with feature ID, purpose, layer owner, `simple`/`complex`/`activity` classification, presentation mode, evidence, confidence and intended implementation stage.
7. Mechanic and balancing coverage with links to detailed evidence files, unresolved questions and the experiments needed to close them.
8. An element-to-art coverage map for every screen/feature. In exact-clone mode, use supplied production art when rights allow; do not generate replacement art. Missing or unusable art is a blocker or an explicit approved deviation.
9. A framework-example selection map: requirement or feature -> target stage/layer -> stable example ID/path from `examples/CATALOG.md` when available -> pattern to reuse -> behavior that must remain game-specific.
10. Conflicts, gaps, rights blockers, known defects, browser/vendor-only behavior and deliberate exclusions.
11. Recommended review order for a developer or later AI agent.

The report may summarize but must not duplicate complete mechanic tables, balancing tables or owning layer specifications.

## Evidence files

When supported by evidence, create:

```text
docs/reference/base-layer/MECHANICS.md
docs/reference/base-layer/BALANCING.md
docs/reference/retention/<feature-id>/BEHAVIOR.md
docs/reference/retention/<feature-id>/BALANCING.md
```

Use `docs/reference/gearbox/PREPARATION.md` and `POST.md` for observed orchestration. A minigame-like retention activity keeps its independent mechanic and balance evidence inside its retention folder.

### Mechanic records

Assign stable IDs such as `REF-MEC-001`. Each mechanic records:

- player-visible purpose and owning layer;
- trigger/input, preconditions and invalid cases;
- authoritative state read and written;
- ordered state transition or formula;
- timing, coordinate space, collision, randomness and frame-rate assumptions where relevant;
- for movement: named states, ordered route/waypoints, axis constraints, coordinate transforms, interpolation/easing, collision response, duration/speed and sprite orientation/frame changes at each leg;
- observable feedback and factual result;
- source/build evidence anchor;
- provenance, confidence, unknowns and a reproducible verification scenario.

### Balancing records

Assign stable IDs such as `REF-BAL-001`. Each value, curve or table records:

- semantic name and owning mechanic/feature;
- value, type, unit, default, range and progression dimension;
- formula or lookup relationship;
- provenance and exact evidence anchor;
- test setup, sample count, measured distribution/tolerance and confidence when not source-exact;
- known variants by level, mode, device, session or player state;
- whether the clone should preserve it or requires an explicit project decision.

Allowed provenance labels:

- `declared-document`: stated by an authored design/data artifact, with artifact authority and a stable heading/key/table anchor;
- `exact-source`: read from declared executable source/config with a stable path plus symbol, key or line anchor;
- `runtime-measured`: deterministically measured from a playable artifact with setup and tolerance;
- `statistically-estimated`: estimated from repeated trials, with sample count and distribution;
- `inferred`: best current hypothesis with competing explanations and a closure experiment;
- `deliberate-change`: approved project difference; it belongs in project-owned docs and is linked from reference evidence.

Never promote `runtime-measured`, `statistically-estimated` or `inferred` to `exact-source`.

For `exact-source-clone`, a required mechanic cannot become implementation-ready while any behavior needed for that mechanic is only `inferred`, its source/config coverage is incomplete, or its required art mapping is missing. For `exact-observable-clone`, use independent repeated runtime evidence and explicit tolerances instead of claiming source certainty.

## Documentation-only extraction

1. Preserve each document artifact's authority: intended design, current implementation or informational evidence are not interchangeable.
2. Extract stated mechanics, formulas, tables, level curves and constraints with stable heading, key or table anchors and label them `declared-document`.
3. Record missing runtime behavior, ambiguous units, stale versions and contradictions as gaps; do not invent executable semantics from prose.
4. Create closure scenarios for values that require source or playable verification.

## Source-code extraction

1. Record artifact ID, commit/version/hash, entry point, runtime/tool versions and safe launch instructions.
2. Inventory modules and data by responsibility before following implementation detail: bootstrap, input, state, simulation, rules, collision, timing, randomness, config, level data, scoring, flow, persistence, UI and vendor adapters.
3. Record a hash-addressed census of relevant source/config/art files. Coverage is complete only when each relevant path is analyzed or deliberately excluded with a reason; a repository hash alone is not coverage.
4. Trace one complete run from input to factual outcome. Identify state machines, formulas, constants, tables and configuration precedence.
5. Distinguish semantic gameplay values from rendering constants, dead code, debug values and platform fallbacks.
6. Run controlled scenarios when permitted and reconcile runtime behavior with static source. Record contradictions instead of silently choosing one.
7. Describe behavior and formulas in neutral terms. Do not transplant proprietary code, DOM/CSS/browser lifecycle or third-party assets beyond the declared rights and approved clone policy.

## Playable or built-project extraction

Treat a build without authoritative source as black-box behavioral evidence.

1. Record build hash/version, URL or path, viewport, orientation, device/input mode, locale and launch conditions.
2. Capture the complete screen/state graph and one normal run before isolating individual mechanics.
3. Use controlled experiments that vary one factor at a time. Record inputs, timestamps, frames/screenshots/traces and outputs.
4. Measure timing, movement, geometry, spawn cadence, score/reward relationships and difficulty curves with explicit units and tolerances.
5. Repeat random or hidden-state scenarios enough to report sample count and distribution; otherwise mark the result `inferred`.
6. Separate observable game behavior from browser loading, ads, analytics, network failures and vendor SDK behavior.
7. Create checkpoint scenarios suitable for later side-by-side Cocos comparison. Do not reverse-engineer around access controls or copy minified implementation code.

## Project-owned handoff

Reference evidence answers “what the supplied game appears to do.” After user approval, project-owned files answer “what this Cocos game will implement”:

```text
docs/base-layer/MECHANICS.md
docs/base-layer/BALANCING.md
docs/retention/<feature-id>/GD.md
docs/retention/<feature-id>/BALANCING.md
```

Every approved mechanic/balance entry links back to stable reference IDs or is marked as a deliberate project change. Exact TypeScript contracts are frozen only in Stage 1.
