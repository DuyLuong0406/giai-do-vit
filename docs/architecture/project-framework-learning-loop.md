# Project-to-framework learning loop

Every generated game owns one mandatory `docs/project/FRAMEWORK-IMPROVEMENTS.yaml`. The report is the durable project record of what the shared framework should preserve, repair, remove or add after learning from a real delivery.

The report closes a loop that ordinary project evidence does not:

```mermaid
flowchart LR
    W["Project work and evidence"] --> O["Framework-learning observations"]
    O --> G["Gate and incident checkpoints"]
    G --> R["Final framework review"]
    R --> D{"Disposition per entry"}
    D -->|"accept or partial"| A["Action checklist"]
    D -->|"defer"| F["Revisit condition"]
    D -->|"reject, duplicate or project-only"| X["Exact rationale"]
    A --> P["Proposed framework-change requests"]
    P --> M["Developer approval, branch and MR workflow"]
```

## Ownership

The stable `project-agent` is the only writer of the report. A Base Layer, Gearbox, retention, integration or QC agent that discovers a reusable lesson creates a cross-layer request to the project layer with its evidence. This preserves one-writer ownership while allowing every layer to contribute.

The report is not loaded into every task context. Project-learning and final-review tasks select a small dedicated `framework-learning` context pack. This prevents a long report from exhausting unrelated layer contexts.

## Entry scope

Entries may describe:

- a successful rule, template, skill or tool that should be preserved;
- a defect or ineffective workflow that should be repaired;
- obsolete or harmful process that should be removed;
- a missing validator, tool, document, contract or architecture capability;
- a new or expanded skill;
- a new or expanded layer template;
- any other reusable framework learning supported by project evidence.

Project-specific product changes do not become framework work merely because they appear in the report. The framework review may mark them `not-framework-scope` with a precise explanation.

## Checkpoints

Update the report at project start, every gate, every coherent major deliverable covered by a Completion Review Guide, and every material regression/corrective finding. A checkpoint either links new or updated entry IDs or records `no-framework-learning` with a factual rationale. Empty ritual updates are not useful evidence.

## Final review

Before final handoff, review every open entry against the framework baseline. Record one disposition in the same report:

- `accepted`: the full recommendation is supported;
- `partially-accepted`: a supported subset becomes an action;
- `rejected`: the recommendation is unsound, unsupported or conflicts with framework invariants;
- `deferred`: the issue is plausible but needs a named condition or evidence before action;
- `duplicate`: an existing framework action already covers it;
- `not-framework-scope`: the change belongs to the game or another external system.

Every non-pending disposition requires a reviewer, timestamp and exact rationale. Accepted, partially accepted and deferred entries require linked action-checklist items. The final validator rejects unresolved open entries.

## Change authority

A disposition is a review result, not authorization to mutate the framework. Each action that would change shared framework files must create a project-local framework-change request, receive explicit developer approval, and follow the dedicated `codex/*` branch, verification, push and merge-request workflow. The game remains on its pinned framework snapshot until a merged and released version is applied through the normal upgrade path.
