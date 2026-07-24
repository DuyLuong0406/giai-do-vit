# Feedback 1.3 Base objective logic evidence

| Field | Value |
| --- | --- |
| Scenarios | `F13-PHYS-001`, `F13-BOX-BATCH-001` |
| Producer task | `corrective-feedback-1-3-base-layer` |
| Evidence mode | `logic-only` |
| Recorded at | `2026-07-24T15:17:00.6311888+07:00` |
| Git HEAD | `2e1dba96a762b789b444d764317b066f32a6ebcc` |
| Result | **PASS** |

## Source under review

| File | SHA-256 |
| --- | --- |
| `assets/app/gameplay/domain/ScrewPuzzleDomain.ts` | `374aa6ca63383d1f6e268be9b07e654eda07a584121fc9d429a034ec43a3527a` |
| `assets/app/gameplay/presentation/CocosBaseRunDriver.ts` | `4f5cc44103a0b48203c29ff75a4e4fa29643e8dc48d0ca55e6855a9a2b41223e` |
| `assets/app/gameplay/presentation/CocosBaseScenePorts.ts` | `31bcbd1dd8415190775a577249f99e14aef75b0a387911c2bad3afb5ebea6716` |
| `test/base-layer/stage2/cocos-adapters.test.ts` | `8e17a8883bad3a6b0a2a9625e170e5ce82eda6eaa8ea310839599152bf2f63a9` |
| `test/base-layer/stage2/cocos-components.test.ts` | `3519015f002be96c36e7820dddd21dac0d8881698bd61462a6b6466b0a312f33` |
| `test/base-layer/stage2/domain-transactions.test.ts` | `0b4e22d8c9af52abc4a323765a352bae97f4dfed9857c318d4ead51cfd8559f9` |

QC inspected the producer diff and made no producer-file edit.

## Test commands

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/cocos-adapters.test.ts test/base-layer/stage2/cocos-components.test.ts test/base-layer/stage2/domain-transactions.test.ts
```

Focused result: 35 passed, 0 failed, 0 skipped/cancelled/todo.

```text
node tools/run-typescript.mjs --test --test-isolation=none test/base-layer/stage2/*.test.ts
```

Full Stage 2 result: 59 passed, 0 failed, 0 skipped/cancelled/todo.

```text
git diff --check -- assets/app/gameplay test/base-layer/stage2
```

Result: exit 0; only existing LF-to-CRLF notices were emitted.

## `F13-PHYS-001`

- The `ScenePhysicsPort` source contains one plate-owned
  `addComponent(RigidBody2D)` site and contains no `SupportAnchor`, support-body,
  support-collider, support-node or per-hole `new Node` path.
- Every hole fixture is a `CircleCollider2D` attached to its owning plate node,
  with its authored local center and radius 27, and is retained in that plate's
  collider collection.
- Plate bodies are created native `Static`. They switch to native `Dynamic`
  only for `released` or `falling`; plate-owned fixtures enable with that
  dynamic state, preserving the approved parity group and removing the
  independent fixed-anchor jam path.
- Domain maintenance removes only a released/falling plate at strict
  `localY < -900`. The regression proves `-900` is retained, `-900.001` is
  removed, duplicate maintenance is ignored and terminal output remains gated
  until settlement.

## `F13-BOX-BATCH-001`

- Lifecycle work is claimed exactly once by transaction ID, replacement
  ownership is single-flight per box, and animations start independently while
  authoritative settlement remains ordered.
- The controlled three-box test observed three distinct replacement starts,
  maximum in-flight count 3 and zero settlements before the shared barrier.
  After release it observed three transitions, three distinct completions,
  three `replacement-settled` projections and exactly one domain settlement
  per transaction.
- Each replacement branch preserves the 1.2-second authored duration; the
  concurrency assertion proves wave makespan follows the maximum branch rather
  than the sum of three branches.
- Compatible drains reserve distinct tray slots and distinct
  `(boxIndex, boxSlotIndex)` claims. Two lift actions start before either
  flight; reverse settlement succeeds once, while duplicate callbacks are
  ignored without checksum mutation.
- The projection-tail regression holds the older physics projection and proves
  the newer snapshot cannot start or overwrite it until ordering is released.

## Identity-verified Cocos Skills checks

Public `/health` on port 1921 returned project `giai-do-vit`, Cocos Creator
`3.8.8`, instance `giaidovit_A4005F85`, service `CocosSkills` and
`serverRunning=true`.

Authenticated read-only `asset_info` resolved `ScrewPuzzleDomain.ts`,
`CocosBaseRunDriver.ts` and `CocosBaseScenePorts.ts` as three imported
`cc.Script` assets. `debug_get_errors(limit=500)` returned count 0.

No screenshot or visual-fidelity observation was captured.
