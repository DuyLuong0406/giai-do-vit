# Gameplay compatibility index

The Base Layer is a portrait screw-sorting physics puzzle. The player taps an exposed screw. A matching active color box receives it; otherwise a five-slot temporary tray receives it. Filled three-slot color boxes depart and are replaced until no screws remain. Filling the temporary tray fails the run.

Detailed evidence:

- [base-layer/BEHAVIOR.md](base-layer/BEHAVIOR.md) — run boundary and state machine.
- [base-layer/MECHANICS.md](base-layer/MECHANICS.md) — `REF-MEC-*` records.
- [base-layer/BALANCING.md](base-layer/BALANCING.md) — `REF-BAL-*` values and level table.
- [base-layer/USER-FLOW.md](base-layer/USER-FLOW.md) — contiguous player transitions.
- [base-layer/VISUAL-AUDIT.md](base-layer/VISUAL-AUDIT.md) — visible elements and motion.
- [base-layer/ASSET-AUDIT.md](base-layer/ASSET-AUDIT.md) — production asset map.

Static confidence is high for formulas and authored prefab composition. Chrome checkpoints now reconcile clean levels 1/2, matching and covered screws, tray routing/drain, box completion, first/replay clear, sequential failure and exit routing. See [product/RUNTIME-EVIDENCE.md](product/RUNTIME-EVIDENCE.md). Static compiled provenance remains `inferred`; unavailable concurrency, physics, audio and formal timing facts are carried as explicit test obligations.
