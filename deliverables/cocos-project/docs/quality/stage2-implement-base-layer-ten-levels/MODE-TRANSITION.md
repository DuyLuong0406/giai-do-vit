# Stage 2 Base QC mode transition

| Field | Value |
| --- | --- |
| Quality check | `qc-stage2-base-layer-ten-levels` |
| Producer task / layer | `stage2-implement-base-layer-ten-levels` / `base-layer` |
| Transition | `chrome-visual` -> `logic-only` |
| Transition owner | `quality-control-agent` |
| Approval evidence | `docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md` |
| Approval SHA-256 | `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Approved by / at | `project developer` / `2026-07-23T08:47:46.7810741+07:00` |
| Manual visual-review owner | `developer` |
| Eligibility | `ready-for-implementation`; `reviewRounds=[]`; `findings=[]` |
| Transition disposition | `PASS_RECONFIGURATION_ELIGIBLE` |

The existing preflight is untouched, so the official `quality-reconfigure`
operation may replace its evidence contract after the orchestrator pins the
approval above in workspace policy. This document does not mutate the quality
check or claim that reconfiguration has already occurred.

## Preserved historical artifacts

| Path | SHA-256 | Disposition |
| --- | --- | --- |
| `TARGET-OUTPUT.md` | `b04e5e1c3e67b9be27e21879071454538379ba78581ba258226595e611e30a4a` | Historical legacy target; preserved unchanged. |
| `TARGET-MANIFEST.json` | `2f58f01facbc566eeba311d6367ea5b47ec67667915be2ab6e1f60a0ac5b7494` | Historical legacy target manifest; preserved unchanged. |
| `RESOURCE-REPORT.md` | `bf7e598488b91408e5915bafd738d1ebf114b10b3febd1c3ae4732a6c92bdecf` | Historical resource preflight; preserved unchanged. |
| `RESOURCE-MANIFEST.json` | `42a8b6245aafa8a7048f0bb8e34e610ba9c08334af4359b67e421e3654e2e328` | Historical resource manifest; preserved unchanged. |

## Mode boundary

Logic-only QC requires three distinct non-image evidence buckets: `logic`,
`runtime` and `build`. It forbids QC screenshots, interactive visual
inspection, viewport claims and visual, game-feel or balance verdicts. Those
dimensions remain unassessed. Developer manual review and exact-commit
snapshots remain separate Project-owned processes and cannot change QC, task,
gate or release state by themselves.

