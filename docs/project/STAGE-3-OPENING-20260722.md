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

## UI-art approval prerequisite

Stage 3 is deliberately split. The headless Gearbox core and pure Lab may run
immediately. Before any Gearbox Cocos UI reconstruction or art generation, the
Gearbox owner must exhaustively audit supplied inputs and publish the
screen-by-screen `ui-element-inventory.json`, element crops, contact sheet and
`UI-ELEMENT-REPORT.md`. The developer must approve the semantic inventory and
its content hash. Until `--require-approved` passes, no `layout-spec.json`, UI
Resource Report PASS, art generation or Cocos UI mutation is allowed.

The current read-only source audit reports **no important missing UI assets**:
the exact compiled `CustomsView` selector resolves to ten unique normal-mode
PNGs, one already imported and nine supplied but not imported. Disabled uses
the same challenge bitmap with grayscale material; pressed uses scale. The
final approved inventory remains authoritative before UI reconstruction.

## Operating and evidence rules

- Cocos mutations use pinned Cocos Skills REST after `/health` verifies this
  exact project; objective web checks use the Codex in-app Browser.
- Codex captures no QC screenshots and makes no subjective visual, game-feel
  or balance judgment. Computer Use stays off unless explicitly re-enabled.
- A coherent verified major bundle is committed before its isolated review
  snapshot is exported; the snapshot is not QC PASS, Gate PASS or release.

## Handoff

The stable Gearbox owner receives headless task
`stage3-implement-two-phase-gearbox-core`. It cannot activate until this
Project task completes and the orchestrator refreshes affected packs. A later
Cocos UI task requires approved inventory plus exact ownership for every
scene, prefab, resource, metadata and `extensions/gearbox-lab` path it needs.
