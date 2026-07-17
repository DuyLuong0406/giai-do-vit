---
name: intake-game-reference-package
description: "Validate and normalize a versioned Game Reference Package containing source code, game-design documents, user flows, art/visual definitions, media, assets and product links before Cocos Stage 0 planning or implementation. Use when a provider supplies a reference folder/archive, when inputs/game-reference exists, or when game requirements must be traced back to supplied evidence."
---

# Intake Game Reference Package

Treat provider material as immutable evidence, not project design.

## Workflow

1. Read [references/package-contract.md](references/package-contract.md) and [references/reference-analysis-contract.md](references/reference-analysis-contract.md).
2. When `.agent-work/workspace.json` exists, use the `reference` layer task and obey [the layer-agent task/context protocol](../develop-game-in-stages/references/layer-agent-task-context.md). Hydrate before reading evidence and never write Base Layer, Gearbox or retention-owned project files directly.
3. Locate the package. Prefer `inputs/game-reference`; if an archive was supplied, extract it there without rewriting its contents.
4. Run `node tools/validate-reference-package.mjs --package <absolute-package-path> --json`.
5. Stop intake on `invalid`. Report exact schema, rights, path, cache or secret errors; do not compensate by guessing.
6. On `valid-with-gaps`, continue evidence extraction but keep affected layer readiness blocked until the user chooses an explicit implementation mode.
7. Read `manifest.yaml` first. Read only declared artifacts as authoritative inputs; inventory undeclared files as unclassified evidence rather than silently promoting them.
8. Preserve each artifact's declared authority, completeness and usage. Never copy, port or use an artifact for image generation beyond its rights declaration.
9. Inspect source README, entry point, lock files and boundaries before installing dependencies or executing code. Record current behavior separately from intended design.
10. Normalize findings into `docs/reference` using the output structure in the contract. Keep compatibility indices `SOURCES.md`, `GAMEPLAY.md`, `UI-FLOW.md` and `META.md` concise and link them to layer-scoped evidence.
11. Write `docs/reference/REFERENCE-ANALYSIS.md` as the developer and AI handoff: summarize supplied data, the Base Layer, end-to-end flow, feature catalog, mechanic/balance coverage, uncertainty and candidate framework examples for later stages.
12. When source code, a playable/build artifact, or authored design/data evidence exists, extract mechanics and balancing using the analysis contract. Create evidence files under the owning `docs/reference/<layer>` folders and label every value as `declared-document`, `exact-source`, `runtime-measured`, `statistically-estimated`, `inferred` or `deliberate-change`.
13. Record contradictions in `docs/reference/CONFLICTS.md`; never choose between current implementation and intended design silently.
14. Classify every retention feature as `simple`, `complex` or `activity`, state the evidence, and choose the corresponding implementation boundary. Reclassify before code if later evidence changes the decision.
15. Assign every player-facing layer one presentation mode: `placeholder-approved`, `wireframe-approved`, `visual-approved` or `blocked`. Use `headless` only when no player-facing presentation exists.
16. Search declared assets, project `design`, `art-source` and Cocos `assets` before proposing new visuals. When presentation is missing, present two choices: approve docs/placeholder implementation, or create and approve user flow/wireframe/visual targets first. Do not choose or generate automatically.
17. Write `docs/reference/INTAKE.md` with inventory, gaps, conflicts, classifications, presentation readiness and traceability. The user must approve Stage 0 intent and every non-headless implementation mode before Stage 1.

## Boundaries

- Do not edit files under `inputs/game-reference`.
- Do not treat an external link as permission to copy.
- Do not infer missing art from gameplay logic when an existing visual source may exist.
- Do not require final art when an approved wireframe or placeholder mode is sufficient.
- Do not write runtime logic during intake.
- Do not claim an exact mechanic or balance value from observation alone. Preserve measurement setup, samples, tolerance and confidence.
- Do not copy implementation code from third-party source or minified bundles into project-owned mechanic documents; record behavior, formulas, state transitions and evidence anchors.
- Do not let normalized reference docs become project decisions; approved decisions belong in the owning Base Layer, Gearbox or retention docs.
