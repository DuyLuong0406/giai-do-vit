# Feedback 1.3 Gearbox objective logic evidence

| Field | Value |
| --- | --- |
| Scenario | `F13-SEL-Z-001` |
| Producer task | `corrective-feedback-1-3-gearbox` |
| Evidence mode | `logic-only` |
| Recorded at | `2026-07-24T15:05:25.5134525+07:00` |
| Git HEAD | `2e1dba96a762b789b444d764317b066f32a6ebcc` |
| Result | **PASS** |

## Source under review

| File | SHA-256 |
| --- | --- |
| `.game-art/ui/gearbox-selector/layout-spec.json` | `bac4c0d43f01f2861df1b0d04784295132568be44c9984f376976e019edd6b01` |
| `assets/app/gearbox/lab/GearboxLab.scene` | `d8aed1b3133532425b91cada820ef0222340f74e98a5bb8d0aa57feecb61cd83` |
| `test/gearbox/stage3/cocos-gearbox-lab-source-contract.test.ts` | `015f00ef08b57a9093488da9866cc9c847aed8c8fb77cbb213d7ec143b329964` |

The producer diff changes the selector layout/scene hierarchy and the owning
source-contract test. No producer file was edited by QC.

## Test commands

```text
node tools/run-typescript.mjs --test --test-isolation=none test/gearbox/stage3/cocos-gearbox-lab-source-contract.test.ts
```

Result: 4 tests passed, 0 failed. The
`FB12-SEL-001 and F13-SEL-Z-001` contract passed.

```text
node tools/run-typescript.mjs --test --test-isolation=none test/gearbox/stage3/*.test.ts
```

Result: 27 tests passed, 0 failed, 0 skipped/cancelled/todo.

```text
git diff --check -- assets/app/gearbox test/gearbox/stage3
```

Result: exit 0; only the existing LF-to-CRLF notices were emitted.

## Identity-verified Cocos Skills inspection

Public `/health` on port 1921 returned project `giai-do-vit`, Cocos Creator
`3.8.8`, instance `giaidovit_A4005F85`, service `CocosSkills` and
`serverRunning=true`.

Authenticated read-only `scene_context` returned 27 nodes. Its flattened
hierarchy reported these direct `GearboxSelectorRoot` children in order:
`SelectorPreview` at index 13, `PreviousLevelButton` at index 25 and
`NextLevelButton` at index 26. Both arrows therefore remain root siblings
authored after the preview.

Authenticated `node_inspect` reported:

- Previous: position `(-260, 100.968, 9)`, scale `(1, 1, 1)`, active, with
  `UITransform`, `Sprite` and `Button`.
- Next: position `(260, 100.968, 8)`, scale `(-1, 1, 1)`, active, with
  `UITransform`, `Sprite` and `Button`.

Authenticated component-property reads matched the serialized controller
references: previous Button UUID `a6El18LeZPZo5JQ7oK4qaT` and next Button UUID
`b6C0gIsVdP2pf0o5mWY4oj`. `debug_get_errors(limit=500)` returned count 0.

No screenshot or visual-fidelity observation was captured.
