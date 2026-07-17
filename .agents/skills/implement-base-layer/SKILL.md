---
name: implement-base-layer
description: Implement or refactor a Cocos game's Base Layer as an independently runnable typed gameplay module with immutable run input and factual run output. Use when building gameplay from GD/TECH docs, defining run boundaries, porting gameplay logic, or changing the BaseLayer contract and its independent tests.
---

# Implement Base Layer

Build the gameplay that defines the game without importing retention features.

## Workflow

1. Read `AGENTS.md`, `docs/reference/INTAKE.md`, `docs/base-layer/GD.md`, `docs/base-layer/DATA.md`, `docs/base-layer/TECH.md`, `docs/base-layer/UI-UX.md` and `docs/base-layer/ELEMENTS.md`.
2. Read and obey [the layer-agent task/context protocol](../develop-game-in-stages/references/layer-agent-task-context.md). Use only the stable `base-layer` writer, hydrate its active task, and issue requests for Gearbox, retention, shared-contract or integration changes.
3. Read [references/contract-checklist.md](references/contract-checklist.md).
4. Read and obey [the flow-slice evidence standard](../develop-game-in-stages/references/flow-slice-evidence.md).
5. Confirm the Base Layer presentation mode is approved and audit referenced/design/runtime assets before creating visual replacements.
6. Write the run boundary, immutable input and factual output before implementation.
7. Derive the complete ordered gameplay flow, assign stable slice IDs, and state each slice's entry, action, output, acceptance IDs and evidence before coding it.
8. Implement one flow slice at a time behind `BaseLayer<TInput, TOutput>`, including the domain transition, Lab path, production presentation needed to observe it, tests, trace/state evidence and screenshots.
9. Keep Cocos components as input/view adapters; do not store authoritative gameplay state in UI nodes.
10. Make cancellation and invalid input explicit `Result` errors.
11. Test each slice directly without Gearbox or retention, then replay the full flow before Gate 2.
12. Add a project-owned dockable Base Layer Lab panel that edits a complete input before execution and runs the same runtime API.
13. Integrate it into Preparation Phase only after independent tests and the full Base Layer gate pass.

## Guardrails

- Do not query `FeatureRegistry` from gameplay.
- Do not grant rewards, update progression, save, show result UI or publish retention events.
- Return facts such as score, distance, collected objects, win state and duration.
- Keep per-frame communication local; do not use `EventHub` as a gameplay message bus.
- Keep editor-panel state development-only; never use the panel to mutate an active run.
- Do not implement the whole layer before producing the first runnable flow evidence. Do not call enabling-only contracts/config a playable slice.
- Record intentional differences when porting from HTML.
