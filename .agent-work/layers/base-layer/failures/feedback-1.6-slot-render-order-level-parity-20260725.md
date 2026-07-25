# Feedback 1.6 — temporary-slot render order and levels 1–10 parity

Date: 2026-07-25
Owner layer: `base-layer`
Reported by: project developer

## Failure

`BoardRoot` and `HudRoot` are siblings below the runtime root, with `BoardRoot`
drawn first. `TemporaryTray` and all five `TrayHole` nodes are currently created
inside `HudRoot`, so the empty temporary screw slots are always drawn over a
plate or plate-owned screw when their screen regions overlap.

The developer explicitly distinguishes these five temporary slots from the
three colored target boxes: plates and screws must be in front of temporary
slots, while target-box layering must remain unchanged.

Evidence anchors:

- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts:762-857`
- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts:1529-1560`
- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts:1626-1640`
- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts:1743-1754`
- `assets/app/gameplay/lab/BaseLayerLab.scene:434-440`
- `assets/app/gearbox/lab/GearboxLab.scene:437-443`

## Expected behavior

Create a runtime-only temporary-slot backdrop branch ordered behind
`BoardRoot`, and place only `TemporaryTray` plus the five empty `TrayHole`
visuals there. Preserve:

- `Plate -> Hole -> Screw` ancestry below `BoardRoot`;
- colored `TargetBox` / `TargetHole` nodes in `HudRoot`;
- flying and tray-settled screws in the foreground HUD branch;
- result/exit overlays as the final foreground branch.

The required invariant is:

`backgrounds < TemporaryTrayBackdropRoot < BoardRoot < HudRoot < active overlay`

## Levels 1–10 reference audit

The current catalog/layout data already matches the objective reference
authority and must not be rewritten:

- Levels 1..8 map byte-identically to `Customs1..8`.
- Level 9 explicitly repeats `Customs3`.
- Level 10 explicitly repeats `Customs4`.
- Plate/hole counts, source-layout hashes, color triples, box/tray capacity,
  true-overlap rule, visibility/dynamic windows and pass/fail/cancel semantics
  match the normalized compiled-build evidence.
- The focused parity matrix passes 55/55 and the legal solver/replay matrix
  passes 30/30 across ten levels and three seeds.

The package remains `valid-with-gaps`: levels 3–10 lack complete authoritative
runtime/visual coverage, so logic-only verification must not claim
pixel-perfect or subjective visual parity.

## Required verification

1. Runtime/source diagnostics expose ordered root children and five slot rows.
2. `backdropIndex < boardIndex < hudIndex`.
3. All five empty slots parent to `TemporaryTrayBackdropRoot`.
4. Target boxes remain under `HudRoot`; screws remain foreground as specified.
5. Persisted scene roots remain valid and no serialized scene hand-edit is used.
6. Focused draw-order regressions and the existing 55/55 + 30/30 level matrices pass.
7. Cocos runtime smoke mounts Levels 1–10, validates layout/count/hierarchy,
   accepts one legal screw, cancels cleanly and records zero errors.
8. Fresh Web Mobile standalone build boots and runs the shipped Level 1 entry.
