# Intake output contract

The provider contract is schema version 1. A package contains exactly one `manifest.yaml`, `manifest.yml` or `manifest.json`, a non-empty `README.md`, a non-empty rights declaration and at least one supplied artifact. These five artifact categories must be declared even when missing:

- `source-code`
- `game-design`
- `user-flow`
- `art-visual`
- `product-link`

Provided and partial artifacts declare package-relative path or HTTP(S) URL, completeness, authority and permitted usage. Source code also declares platform and entry point. The validator rejects path escape, symlinks, generated/cache directories, credential filenames and private-key material.

## Raw and derived locations

```text
inputs/game-reference/          raw provider package; never edit
docs/reference/                 normalized evidence and intake reports
design/                         approved project-owned wireframes/visual targets
art-source/                     editable project-owned source art
<CocosProject>/assets/          runtime assets
```

## Normalized reference structure

Create only folders supported by actual evidence:

```text
docs/reference/
|-- SOURCES.md                  artifact/source index and rights summary
|-- GAMEPLAY.md                 Base Layer behavior compatibility index
|-- UI-FLOW.md                  user-flow compatibility index
|-- META.md                     retention/product compatibility index
|-- INTAKE.md                   validation, gaps, readiness and traceability
|-- REFERENCE-ANALYSIS.md       developer/AI report and implementation reading map
|-- CONFLICTS.md                unresolved evidence conflicts
|-- product/
|   |-- GAME-FLOW.md
|   `-- VISUAL-DIRECTION.md
|-- base-layer/
|   |-- BEHAVIOR.md
|   |-- MECHANICS.md            when source/build mechanic evidence exists
|   |-- BALANCING.md            when source/build balance evidence exists
|   |-- USER-FLOW.md
|   |-- VISUAL-AUDIT.md
|   `-- ASSET-AUDIT.md
|-- gearbox/
|   |-- PREPARATION.md
|   `-- POST.md
`-- retention/
    |-- README.md
    `-- <feature-id>/
        |-- BEHAVIOR.md
        |-- BALANCING.md        when observed tuning evidence exists
        |-- USER-FLOW.md
        |-- VISUAL-AUDIT.md
        `-- ASSET-AUDIT.md
```

Do not copy binaries from the raw package into `docs/reference`; link them by package-relative path and artifact ID.

## Intake report

`INTAKE.md` must include:

1. Validator status and package/schema version.
2. Artifact inventory with status, authority, usage and destination layer.
3. Unclassified files, if any.
4. Gaps and rights blockers.
5. Conflicts between intended design, current implementation and visual evidence.
6. Retention classification: `simple`, `complex` or `activity`, with reasons.
7. Per-layer presentation mode: `headless`, `placeholder-approved`, `wireframe-approved`, `visual-approved` or `blocked`.
8. Traceability from project requirements to artifact IDs.
9. Decisions requiring user approval before implementation.

## Reference analysis report

`REFERENCE-ANALYSIS.md` is required for dev and AI handoff. It summarizes supplied data, the Base Layer, complete flow, feature catalog, mechanic/balance coverage, gaps and candidate framework examples. Detailed mechanic and balance records remain in layer-scoped reference files and use stable IDs, evidence anchors, provenance and confidence from `reference-analysis-contract.md`.

## Status semantics

- `valid`: structure and supplied evidence are complete with known usage.
- `valid-with-gaps`: safe to inspect and normalize, but one or more declared inputs are missing, partial, unknown or need a user decision.
- `invalid`: do not perform intake until schema, security, rights declaration or path errors are fixed.

The full provider-facing specification and schema are copied into generated games under `docs/guides/GAME-REFERENCE-PACKAGE.md` and `schemas/game-reference-package.schema.json`.
