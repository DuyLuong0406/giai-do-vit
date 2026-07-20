# Gameplay compatibility index

The Base Layer is a portrait screw-sorting physics puzzle. The player taps an exposed screw. A matching active color box receives it; otherwise a five-slot temporary tray receives it. Filled three-slot color boxes depart and are replaced until no screws remain. Filling the temporary tray fails the run.

Detailed evidence:

- [base-layer/CONFIG-CENSUS.md](base-layer/CONFIG-CENSUS.md) — complete normalized source configuration surfaces and authority precedence.
- [base-layer/ELEMENT-CONFIG-MAP.md](base-layer/ELEMENT-CONFIG-MAP.md) — every Base Layer element mapped to serialized/compiled configuration or marked target-only.
- [base-layer/LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md) — exact eight-layout source catalog, requested ten-level delta, and config-only loading contract.

- [base-layer/BEHAVIOR.md](base-layer/BEHAVIOR.md) — run boundary and state machine.
- [base-layer/MECHANICS.md](base-layer/MECHANICS.md) — `REF-MEC-*` records.
- [base-layer/BALANCING.md](base-layer/BALANCING.md) — `REF-BAL-*` values and level table.
- [base-layer/USER-FLOW.md](base-layer/USER-FLOW.md) — contiguous player transitions.
- [base-layer/VISUAL-AUDIT.md](base-layer/VISUAL-AUDIT.md) — visible elements and motion.
- [base-layer/ASSET-AUDIT.md](base-layer/ASSET-AUDIT.md) — production asset map.

Static confidence is high for formulas and authored prefab composition. Chrome checkpoints now reconcile clean levels 1/2, matching and covered screws, tray routing/drain, box completion, first/replay clear, sequential failure and exit routing. See [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). Static compiled provenance remains `inferred`; unavailable concurrency, physics, audio and formal timing facts are carried as explicit test obligations.

## Corrected Stage 0 boundary (2026-07-20)

The source has eight authored layouts, not ten. The requested ten levels/~30 minutes and the 15 supplemental screenshots are developer-supplied intended design. Screenshots are QC targets only: a run must resolve an immutable, validated project-owned `LevelDefinition` before Base Layer execution and may never reconstruct a level from pixels, runtime output, or a prior run. Target-only timer, coins, rotation, locks, multi-step boards, map, energy, shop, hard tags, `Epic!` reactions, and +50 rewards require explicit replacement Gate 0 decisions.
