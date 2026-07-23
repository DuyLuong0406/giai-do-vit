# Giai Do Vit - Stage 3 Gearbox opening

## Decision

| Field | Value |
| --- | --- |
| Prior gate | **Gate 2 APPROVED** at `f52f7d334eb58d0e05aacacd499490c7876162a4` |
| Exact developer direction | `sao đó tạo goal và tiếp tục hiện thực stage tiếp theo trong plan đi (hiện tại là stage 3)` |
| Decision date | `2026-07-22` |
| Opened scope | **Stage 3 Gearbox only** |
| Next gate | **Gate 3; not approved** |

The direction above explicitly opens Stage 3; it is not inferred from Gate 2.
The active goal remains the complete ten-level Cocos gameplay outcome, while
this stage is the bounded two-phase Gearbox step toward that goal.

## Exact opening boundary

**Open now:**

- one independently executable Gearbox with exactly Preparation and Post;
- config-driven browsing of the exact ten catalog entries and a final
  same-index access query before Base starts;
- a production adapter that invokes the approved Stage 2 Base API exactly once
  for an accepted launch;
- Post validation of the canonical completed-run envelope and one typed
  `recordPassedLevel` command only for factual `passed / board-cleared`;
- injected progression, save, event and navigation fakes/recorders plus a
  reproducible GearboxLab using the same production APIs; and
- logic/runtime tests, objective in-app Browser smoke where a web surface
  exists, and an exact-commit review snapshot after a coherent verified bundle.

**Still closed:** production retention ownership, persistence, migration,
rewards/economy, `X2` grant behavior, platform integration, Stage 4, every
later gate, final full-game integration and framework mutation.

The approved Base output remains independently runnable and unchanged. Its
pinned player-visible quality check remains `ready-for-implementation`, and
its task remains active because the validator cannot represent the approved
logic-only/manual-review split. Stage 3 does not rewrite that machine state.

## UI-art delegated approval prerequisite

Stage 3 is deliberately split. The headless Gearbox core and pure Lab may run
immediately. The exact developer authority and reuse-only boundary are recorded
in [`STAGE-3-ART-DECISION-20260722.md`](STAGE-3-ART-DECISION-20260722.md).
The current exhaustive read-only source audit reports **important missing
assets = NONE** and authorizes no generated/reskinned art.

Before any Gearbox Cocos UI reconstruction, the stable Gearbox owner must still
publish the screen-by-screen semantic inventory/report and bind every reused
PNG to its supplied bytes. The developer delegated automatic approval only if
that frozen inventory reaches `100%` semantic coverage, has zero unresolved or
`needs-clarification` entries, every confidence is at least `0.8`, important
missing assets remain `NONE`, and the exact canonical content hash is recorded
under decision ID
`stage3-selector-art-delegated-auto-approval-20260722`. Until those conditions
and the approved-content validator pass, no `layout-spec.json`, UI Resource
Report PASS, art import or Cocos UI mutation is allowed.

This conditional route approves only byte-exact supplied PNG reuse plus runtime
text/primitives. It does not approve an unknown hash, layout, runtime behavior,
visual QC or Gate 3.

## Operating and evidence rules

- Cocos mutations use pinned Cocos Skills REST after `/health` verifies this
  exact project; objective web checks use the Codex in-app Browser.
- Codex captures no QC screenshots and makes no subjective visual, game-feel
  or balance judgment. Computer Use stays off unless explicitly re-enabled.
- A coherent verified major bundle is committed before its isolated review
  snapshot is exported; the snapshot is not QC PASS, Gate PASS or release.

## Handoff

The stable Gearbox owner has completed headless task
`stage3-implement-two-phase-gearbox-core`. A later Cocos UI task may activate
only after the conditional inventory decision above is stamped. Current
workspace ownership routes `.game-art/ui/gearbox-selector`,
`extensions/gearbox-lab` and `docs/evidence/gearbox/selector-ui` to Gearbox,
while Integration owns adjacent `assets/app/gearbox.meta`. Scene/prefab/
resource paths remain subject to the task's exact planned paths; no layout,
runtime, QC or Gate 3 authority follows from this Project decision.
