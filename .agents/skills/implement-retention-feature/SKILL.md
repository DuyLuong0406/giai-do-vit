---
name: implement-retention-feature
description: Implement or refactor an independently testable retention feature for a Cocos game with private owned state, typed query/command capabilities, versioned persistence, optional UI, and post-commit events. Use for battle pass, inventory, quests, achievements, progression, daily rewards, energy, upgrades, maps, seasons, shops, or similar meta-game modules.
---

# Implement Retention Feature

Treat the feature as a small domain module that owns its data and exposes a narrow typed contract.

## Workflow

1. Read and obey [the layer-agent task/context protocol](../develop-game-in-stages/references/layer-agent-task-context.md). Each retention feature uses its own stable layer ID, agent directory, non-overlapping scopes and atomic context pack.
2. Hydrate the feature task, then read `AGENTS.md`, `docs/reference/INTAKE.md`, and the owning `docs/retention/<feature-id>/` GD, DATA, CONTRACT, MOCKS, UI/UX and ELEMENTS specifications in the returned order.
3. Read [references/feature-checklist.md](references/feature-checklist.md).
4. Confirm the recorded `simple`, `complex` or `activity` classification plus presentation mode. For `activity`, define an independently executable session input/output/runtime inside the feature boundary.
5. Define owned state, config, save slot/version and invariants.
6. Put cross-feature interfaces and tokens in a neutral `contracts` folder through a request to the neutral-contracts owner.
7. Implement side-effect-free queries and result-returning commands.
8. Use `FeatureState.updateAtomically()` for owner-state changes.
9. Publish events only after a successful commit.
10. Add presenters separately; support no-UI execution.
11. Add a feature-owned dockable Lab panel plus minimal Lab composition root using a namespaced Lab Profile.
12. Test the feature with fake capabilities and no Base Layer.
13. Request Gearbox, integration or other-feature changes from their owners; never edit their paths from this feature task.
14. Wire it once in the composition root only after independent tests pass and the required request receipts exist.

## Guardrails

- Never mutate another feature's state or expose mutable state references.
- Never wait for an event to know whether a command succeeded.
- Never resolve capabilities repeatedly during runtime.
- Use idempotency for value grants and externally retryable commands.
- Seed owned lab state only before initialization; use production commands and queries afterward.
- Stop isolated-lab dependency expansion at typed boundaries and inject fakes, recorders or optional no-op services.
- Never let Lab Profile writes affect the Production Profile.
- Add a Null implementation only when absence is a valid product mode.
