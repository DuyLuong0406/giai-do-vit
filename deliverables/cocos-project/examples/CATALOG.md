# Framework example catalog

Use these examples as implementation patterns after the owning game documents and contracts are approved. Never treat example numbers or product behavior as requirements.

| Example ID | Stage/layer | Path | Pattern demonstrated |
| --- | --- | --- | --- |
| `EX-BASE-001` | Stage 2 / Base Layer | `examples/vertical-slice/gameplay/ScoreBaseLayer.ts` | Typed immutable input, factual output and explicit invalid-input result |
| `EX-GEAR-PRE-001` | Stage 3 / Preparation | `examples/vertical-slice/gearbox/ScorePreparationPhase.ts` | Optional UI choice, immutable input creation and completed-run facts |
| `EX-GEAR-POST-001` | Stage 3 / Post | `examples/vertical-slice/gearbox/ScorePostPhase.ts` | Factual output interpretation through typed commands |
| `EX-CONTRACT-001` | Stage 1/4 / neutral contract | `examples/vertical-slice/contracts/battle-pass.ts` | Capability contract and exported typed token outside caller/callee implementations |
| `EX-RET-INV-001` | Stage 4 / inventory | `examples/vertical-slice/features/inventory/InventoryFeature.ts` | Private state, validation, idempotent grant and receipt behavior |
| `EX-RET-BP-001` | Stage 4 / battle pass | `examples/vertical-slice/features/battle-pass/BattlePassFeature.ts` | Independent retention feature invoking a typed reward capability |
| `EX-COMPOSE-001` | Stage 5 / composition | `examples/vertical-slice/bootstrap.ts` | Capability registration, dependency resolution, injection and registry sealing |
| `EX-E2E-001` | Stage 5 / integration proof | `examples/vertical-slice/run.ts` | Executable Preparation -> Base Layer -> Post -> retention flow |

Record selected IDs and exact paths in `docs/reference/REFERENCE-ANALYSIS.md`. State the reusable pattern and the game-specific behavior that must not be copied.
