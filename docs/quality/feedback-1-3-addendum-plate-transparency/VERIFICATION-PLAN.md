# Feedback 1.3 addendum plate-transparency logic-only verification plan

| Field | Value |
| --- | --- |
| QC owner | `quality-control-agent` |
| Evidence mode | `logic-only` |
| Producer | `corrective-feedback-1-3-addendum-plate-transparency` |
| QC ID | `qc-corrective-feedback-1-3-addendum-plate-transparency` |
| Acceptance | `F13A-PLATE-ALPHA-001` |

QC evaluates objective source contracts, live runtime state and build
integrity. It captures no screenshot and makes no visual, game-feel or
balancing PASS claim.

Planning inputs:

- `TARGET-OUTPUT.md`
- `RESOURCE-REPORT.md`
- `assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json`

## Scenario

`F13A-PLATE-ALPHA-001` passes only when all of the following are proven:

1. all 10 configured Base levels construct every plate through the shared
   production path;
2. each plate has exactly two mirrored silhouette Sprite renderers;
3. both silhouette renderers have byte alpha `180` while secured, released and
   falling;
4. hole, screw, target-box, HUD, background, tray, progress and terminal
   Sprite renderers remain alpha `255`;
5. no plate root, container, Canvas or global opacity path applies the alpha;
6. native bodies/colliders, support ownership, input, plate lifecycle,
   progression and run output are unchanged.

## Independent evidence buckets

### Logic

Produce one SHA-256-pinned logic evidence file containing:

- focused source-contract tests for exact alpha `180`, exactly two silhouette
  Sprites per plate, and negative assertions for every unaffected class;
- an audit of all 10 config entries and all four plate archetypes;
- secured/released/falling lifecycle assertions;
- the complete Base Layer test suite.

The test must exercise production construction code, not a duplicated fixture
or screenshot-derived model.

### Runtime

Produce a separate SHA-256-pinned runtime evidence file containing:

- exact Cocos Skills project/Creator/instance identity;
- `debug_get_errors(limit=500)` with zero relevant warning/error;
- objective live node/component inspection for all 10 levels showing
  silhouette alpha `180` and unaffected Sprite alpha `255`;
- objective gameplay smoke markers proving tap, support, release, fall,
  collection, progress and terminal paths continue without runtime errors.

The in-app Browser may drive the web runtime, but must not capture screenshots.

### Build

Produce a third SHA-256-pinned build evidence file containing:

- a fresh isolated Cocos Creator `3.8.8` Web Mobile build;
- reviewed source and artifact digests;
- the intended Gearbox start scene;
- build completion with zero fatal errors;
- objective standalone boot markers.

Logic, runtime and build evidence must be distinct files with independent
hashes.

## Failure criteria

QC returns `FIX_REQUIRED` if any plate has fewer or more than two silhouette
Sprites, either Sprite differs from alpha `180`, any excluded visual differs
from alpha `255`, opacity is applied through an ancestor/global path, any of
the 10 levels bypasses the shared production contract, gameplay/physics
regresses, runtime reports errors, or the fresh build/boot is incomplete.
Missing or non-independent evidence also fails.

Developer visual confirmation is separate from this QC verdict.
