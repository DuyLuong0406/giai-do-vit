# Mandatory project-to-framework learning report

Use `docs/project/FRAMEWORK-IMPROVEMENTS.yaml` throughout every generated game. It is a project-owned, machine-validated report, not scratch memory and not automatic permission to edit the shared framework.

## At project start

1. Confirm the template report exists and run `npm run validate:framework-learning`.
2. Set project start time and the pinned game-kit/framework baseline when known.
3. Add a `project-start` checkpoint. Record initial framework gaps only when evidence already exists; otherwise use `no-framework-learning` with a factual rationale.

## During delivery

At every gate, coherent major Completion Review Guide and material corrective finding:

1. Review what worked, what failed, what should be removed and what is missing.
2. Consider skills, validators, tooling, documentation, architecture and layer templates explicitly.
3. Add or update evidence-backed entries. Do not duplicate the same root cause under several symptoms.
4. Add a checkpoint linking the affected entry IDs. When there is no reusable lesson, record `no-framework-learning` and explain why.
5. Run `node tools/project-framework-learning.mjs validate --project . --checkpoint <checkpoint-id>`.

The `project-agent` is the stable writer. Other layer agents submit a cross-layer request containing the observation, evidence paths, impact and proposed reusable outcome. They do not edit the report directly.

## Entry quality

Each entry must answer:

- what happened and at which stage/task;
- what project evidence proves it;
- whether it is good to preserve, bad to fix/remove, or missing and worth adding;
- the likely recurrence and framework-wide impact;
- the reusable recommendation and affected framework areas;
- candidate paths only when they help review; they do not grant write authority.

Record one reusable root cause per entry. Keep product-specific tuning, content and one-off bugs in project evidence unless they expose a reusable framework gap.

## Final framework review

Before final handoff:

1. Set project status to `ready-for-framework-review` and add a final checkpoint.
2. Review the report against the named framework baseline, current skills, templates, schemas, tools and architecture.
3. For every open entry choose `accepted`, `partially-accepted`, `rejected`, `deferred`, `duplicate` or `not-framework-scope`.
4. Write an exact rationale in the same entry. A rejection must explain the evidence or invariant that defeats the recommendation; vague cost or preference statements are insufficient.
5. Accepted, partially accepted and deferred entries receive action-checklist items with priority, owner, target areas and testable acceptance criteria. Deferred actions also name the revisit condition.
6. A shared mutation action creates a separate proposed framework-change request. Do not mark the action approved merely because the report accepted the idea.
7. Fill the final review summary, reviewer, timestamp and baseline, set project status to `framework-reviewed`, then run `npm run validate:framework-learning:final`.

The final handoff validator runs the same final-mode check and fails when the report is absent, structurally invalid, missing evidence, contains unresolved open entries or lacks a reviewed action checklist.
