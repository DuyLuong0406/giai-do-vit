# Plate transparency round 01 objective logic

| Field | Value |
| --- | --- |
| Scenario | `F13A-PLATE-ALPHA-001` |
| Evidence mode | `logic-only` |
| Recorded at | `2026-07-24T16:37:39.3806707+07:00` |
| Git HEAD | `2e1dba96a762b789b444d764317b066f32a6ebcc` |
| Result | **PASS** |

## Independent commands

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/cocos-components.test.ts
```

Result: 7 passed, 0 failed. The focused regression proves:

- `PLATE_SILHOUETTE_ALPHA` is exactly `180`;
- every config plate is projected through one shared loop;
- that loop creates exactly two half sprites and assigns alpha `180` to both;
- the generic Sprite helper does not contain the plate-alpha constant, so
  screws, holes, HUD and target boxes do not inherit it.

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
```

Result: 71 passed, 0 failed, 0 skipped/cancelled/todo. This includes exact
10-level config preparation across three seeds, all four plate archetypes,
resource-byte closure, solver/replay, physics, support, lifecycle, transfer,
progress and terminal contracts.

```text
npm.cmd run example
```

Result: PASS; score 100, `targetReached=true`, three actions, battle-pass
progress 100, claimed tier 1 and 250 soft coins.

```text
git diff --check -- assets/app/gameplay/presentation/CocosBaseScenePorts.ts test/base-layer/stage2/cocos-components.test.ts
```

Result: exit 0. Only the existing LF-to-CRLF notices were emitted.

## Immutable source facts

- `assets/app/gameplay/presentation/CocosBaseScenePorts.ts` SHA-256:
  `0da476d3e9f002415fd942d1332404b9d328ee0308b353c5728952f177c5d609`.
- `test/base-layer/stage2/cocos-components.test.ts` SHA-256:
  `5a0d8de8e20f97789fe6539433673b8e729cef5878e206372a30e1e7a6cbbe11`.
- Serialized source authority SHA-256:
  `02784ae226eafe536d285f9506374a75bf50900b029588af8ace3be020e0ddca`.

The corrective change is local to each half Sprite color. It does not mutate
textures, root opacity, physics configuration, config data or Base contracts.

No screenshot or subjective visual check was used.
