# Mandatory Layered Documentation Structure

Use this topology for every game before implementation planning:

The docs topology is paired with `.agent-work/workspace.json`, stable layer-agent directories and generated atomic context packs defined by [layer-agent-task-context.md](layer-agent-task-context.md). Documentation ownership and agent write scopes must describe the same boundaries.

```text
docs/
|-- README.md
|-- project/
|   |-- SCOPE.md
|   |-- KPI.md
|   |-- ARCHITECTURE.md
|   |-- FRAMEWORK-BOUNDARY.md
|   |-- QUALITY-POLICY.md
|   |-- FRAMEWORK-IMPROVEMENTS.yaml
|   `-- ACCEPTANCE.md
|-- reference/
|   |-- SOURCES.md
|   |-- GAMEPLAY.md
|   |-- UI-FLOW.md
|   |-- META.md
|   |-- INTAKE.md
|   |-- REFERENCE-ANALYSIS.md
|   |-- CONFLICTS.md
|   |-- product/                # create when product-level evidence exists
|   |-- base-layer/             # normalized layer evidence
|   |-- gearbox/                # normalized Preparation/Post evidence
|   `-- retention/              # normalized feature evidence
|-- base-layer/
|   |-- GD.md
|   |-- MECHANICS.md
|   |-- BALANCING.md
|   |-- INPUT-OUTPUT.md
|   |-- DATA.md
|   |-- TECH.md
|   |-- UI-UX.md
|   |-- ELEMENTS.md
|   |-- LAB.md
|   `-- ACCEPTANCE.md
|-- gearbox/
|   |-- FLOW.md
|   |-- PREPARATION.md
|   |-- POST.md
|   |-- DATA.md
|   |-- LAB.md
|   `-- ACCEPTANCE.md
|-- quality/                    # QC-owned Chrome visual or logic/runtime/build evidence
`-- retention/
    |-- README.md
    `-- <feature-id>/
        |-- GD.md
        |-- BALANCING.md
        |-- DATA.md
        |-- CONTRACT.md
        |-- MOCKS.md
        |-- ACCEPTANCE.md
        |-- UI-UX.md       # required when the feature has player-facing UI
        `-- ELEMENTS.md    # required when the feature owns visual/game elements
```

## Ownership rules

- Give each documentation owner one stable writer agent and a non-overlapping write scope. A retention feature folder belongs to that feature's agent, not to a global retention writer.
- Keep task/memory/request orchestration under `.agent-work`; never use it as a shadow copy of canonical layer docs.
- Put cross-game scope, KPIs, architecture boundaries and the acceptance index in `project`.
- Put the QC owner, default evidence mode, creative freedom, any logic-only project-owner approval/manual-review owner, selected-mode preflight/evidence contract and final Gate 5 handoff rules in `project/QUALITY-POLICY.md`.
- Put the independent-repository, snapshot-only and approved framework-change workflow in `project/FRAMEWORK-BOUNDARY.md`.
- Keep the mandatory, project-owned learning ledger in `project/FRAMEWORK-IMPROVEMENTS.yaml`. The project-agent is its only writer; layer agents submit findings through cross-layer requests.
- Give `docs/quality` to the independent quality-control agent. Producers may read but never write or self-approve QC artifacts.
- Put evidence about the external reference game only in `reference`.
- Keep raw provider material immutable under `inputs/game-reference`; `reference` contains normalized analysis and links by artifact ID, not copied source/media.
- Record validation, authority, usage, gaps, conflicts, feature complexity and presentation readiness in `reference/INTAKE.md` and `reference/CONFLICTS.md`.
- Use `reference/REFERENCE-ANALYSIS.md` as the dev/AI handoff and reading map. Keep detailed observed mechanics and balance evidence in the owning reference layer folders.
- Put gameplay rules, run semantics and gameplay presentation only in `base-layer`.
- Put Preparation/Post orchestration only in `gearbox`.
- Give every retention feature a stable folder and private data specification.
- Never let project-level docs replace layer-owned docs.
- Never describe one feature's mutable state inside another feature's `DATA.md`.
- Put commands, queries, emitted events and external capability dependencies in each retention `CONTRACT.md`.
- Put empty, normal, rich, boundary and invalid test fixtures in each retention `MOCKS.md`.
- Keep `project/ACCEPTANCE.md` as an index; detailed acceptance belongs to the owning layer.

## Base Layer minimum content

- `GD.md`: player fantasy, core loop and gameplay scope; no progression, wallet or inventory decisions.
- `MECHANICS.md`: approved mechanic IDs, triggers, state transitions, formulas, timing/randomness rules and reference traceability.
- `BALANCING.md`: approved gameplay values, units, curves, tables, tolerances and provenance; never hide tuning values in prose or implementation.
- `INPUT-OUTPUT.md`: semantic immutable input, factual output, ownership and examples.
- `DATA.md`: run-local state and read-only config.
- `TECH.md`: runtime algorithm and Cocos adapter constraints.
- `UI-UX.md`: gameplay HUD, input and run presentation.
- `ELEMENTS.md`: gameplay objects, audio and VFX.
- `LAB.md`: input editor, scenarios, live state and output inspection.
- `ACCEPTANCE.md`: independently verifiable gameplay requirements.
- Player-facing implementation requires an intake presentation mode approved as placeholder, wireframe or visual; missing presentation remains blocked rather than being silently invented.

## Gearbox minimum content

- `FLOW.md`: complete two-phase sequence and failure paths.
- `PREPARATION.md`: queries, optional UI, validation and final input creation.
- `POST.md`: factual output handling, commands, save and result UI.
- `DATA.md`: run context, receipts and trace data owned by orchestration.
- `LAB.md`: mock query/command setup and input/output/trace inspection.
- `ACCEPTANCE.md`: independent orchestration tests.

## Retention minimum content

Every retention folder must state:

- Player-facing purpose and rules.
- Tunable values, curves and tables in `BALANCING.md`, or an explicit statement that the feature has no balance surface.
- Private owned state and persistence version.
- Typed query/command semantics.
- Post-commit events.
- External capability dependencies and mocks.
- Versioned mock fixtures.
- Independent acceptance tests.
- Optional UI and owned elements when applicable.
- Complexity classification: `simple`, `complex` or `activity`, with an independent activity input/output/runtime boundary when it behaves like a minigame.

## Forbidden flattened structure

Fail Gate 0 when layer content is flattened into files such as:

```text
docs/GD.md
docs/MECHANICS.md
docs/BALANCING.md
docs/TECH.md
docs/DATA.md
docs/UI-UX.md
docs/ELEMENTS.md
docs/ACCEPTANCE.md
```

These files mix ownership and make independent implementation/testing ambiguous. Move their useful content into the owning folders, then remove them.

## Stage boundary

Complete semantic contracts during Stage 0. Freeze exact TypeScript types and create `PLAN.md` only in Stage 1 after the user approves every layer's documents.
