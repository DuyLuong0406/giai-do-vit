# Stage 2 global Cocos import metadata

## Disposition

**PASS - ready for orchestrator lifecycle close.** The exact 28
Integration-owned Cocos metadata files are present, parseable, imported, unique
and resolved by the authenticated `giai-do-vit` Cocos Creator 3.8.8 AssetDB.

This result is a deterministic-import check only. It changes no TypeScript
source, Base behavior, catalog, scene, build, visual output or Gate 2 state.

## Task context decision

The first mandatory hydration attempt required `164802` tokens against the
task budget of `90000`. The orchestrator removed only
`stage2-base-resource-adapter-output` from this task's `contextPackIds` because
that pack recursively hydrates Base gameplay/resource implementation unrelated
to the exact global `.meta` registration. The task retained
`stage2-cocos-project-setup` and the unchanged `90000` budget.

After that decision, validation passed and hydration resolved the pinned order
`project-core -> stage2-gate1-approved-handoff -> stage2-cocos-project-setup`
at `38869 / 90000` tokens. All 15 returned entries were read completely before
activation. No context-pack definition or generated context pack was edited by
the Integration writer.

## Verification result

| Check | Result |
| --- | --- |
| Exact requested metadata paths | `28/28`; missing `0`; unexpected owned metadata `0` |
| Matching source files/directories | `28/28` |
| JSON parse and `imported=true` | `28/28` |
| Importer split | `18` TypeScript, `10` directory |
| RFC-4122 v4 UUID format | `28/28` |
| Expected UUID unique across project metadata identities | `28/28` |
| Entire project metadata parse | `98/98` primary metadata files |
| Entire project UUID uniqueness | `98` primary and `142` primary/subasset identities; duplicates `0` |
| Authenticated AssetDB URL/UUID/type match | `28/28` |
| Script registry match | `18/18` expected scripts among `36` project scripts |
| Cocos diagnostics | `debug_get_errors=0`; error-filtered console `0` |
| Requested TypeScript source diff/status | `18/18` unchanged; diff bytes `0` |

Editor identity used for the AssetDB oracle:

- project: `giai-do-vit`
- Cocos Creator: `3.8.8`
- Skills for Cocos: `1.3.0`
- instance: `giaidovit_A4005F85`
- authenticated endpoint: `127.0.0.1:1921`
- automation mode: `full-auto`

The access token was not printed or persisted in evidence.

## Exact metadata inventory

| Path | Importer | UUID | SHA-256 |
| --- | --- | --- | --- |
| `assets/app/bootstrap/GameBootstrap.ts.meta` | `typescript` | `0d5b3d98-d7df-424e-8723-262604b97fcf` | `4eb876978af1d3574084660100e05e17420bc139c73e35b2b925cd400a7b8bfc` |
| `assets/app/bootstrap/createGameRuntime.ts.meta` | `typescript` | `c8eef7da-f12b-4bfd-aa8a-6d321d11f647` | `68eb945f72d8986af366001ad02802672594bb4cf7440cad1869d0a40e5b13d3` |
| `assets/app/platform/ProjectAdsBridge.ts.meta` | `typescript` | `69ca31d9-eae3-45e9-91a1-5042d791ccec` | `ba369610efca73d6aa08b296baed4dd84686dd27bfb164cc2681d4504f0fd25e` |
| `assets/app.meta` | `directory` | `f3ee1f3f-dc00-4309-929b-106d1e846d76` | `fffacf0e7003ac61edecf36091d43c39df74aa831c8a8b25cf63a37882ae5b72` |
| `assets/app/bootstrap.meta` | `directory` | `eda09204-7569-44ee-9e0d-2139057d43a0` | `65e94e875bff72b299d2bcfe1ce6050366e8d11c96713d72cc4a91ae6f3602b5` |
| `assets/app/contracts.meta` | `directory` | `72c9b055-4908-4a9e-92b4-ca813ebb47aa` | `f3c786099b252f9f6efe4873e34e0a3ec6727326b35b764772730783c8bad3ec` |
| `assets/app/gameplay.meta` | `directory` | `c0ee0f87-2ee7-4b9b-b98c-1288909a387d` | `d9159d3cd32b3a0baecec4c5d4574f7325d5213b7388db6811d6f9dd4cbf529d` |
| `assets/app/platform.meta` | `directory` | `cee98909-66ac-4ae1-a68d-39913ec8a19c` | `4ea639997cc64d1a896bca2a0343ee1000d19c3afa84928bafaae371313e2a8c` |
| `assets/game-kit.meta` | `directory` | `ab852771-b8b6-4d1f-a771-8a6f0f5ca2fd` | `b669eb942eca120bc537fc84f28cf38a17f4a50dd09f23b9708221076ea33c25` |
| `assets/game-kit/src.meta` | `directory` | `129fccf9-2ab5-4afd-b4ab-283a357d6ca4` | `6dd76453fd33482cf14293c2457627f0ba8ab108efd1a29679ae3482522be277` |
| `assets/game-kit/src/contracts.meta` | `directory` | `427ff267-8c45-4ff8-8b65-022d67a96d46` | `d812e775c868b3b2fd0d93a0e6365e03719f0962d80bb74d51c7c8de9eec4712` |
| `assets/game-kit/src/contracts/inventory.ts.meta` | `typescript` | `f5f50627-f808-4367-96ce-994ee9ff3840` | `8b650b00015f90be2dc4b5e91025327900c133e3b431d67956a82f30da894803` |
| `assets/game-kit/src/contracts/service-tokens.ts.meta` | `typescript` | `9bb876f7-6d16-43b6-b09a-2d935ce1b337` | `44f892865c1e7f089c6bbdce247ca339fff9502064980aae43916667ce5c5a9e` |
| `assets/game-kit/src/contracts/services.ts.meta` | `typescript` | `0238cf98-33cc-4015-8450-b74712523653` | `cebe237167d3e253cf8a88e5cf6aaba2b577b472148e2eeeaa957d5e57988fe1` |
| `assets/game-kit/src/core.meta` | `directory` | `ec4b15a7-8fd3-4580-b300-0681c3a53f3a` | `6e409c505296ce010c3a2b962709774a97283ad223a0c546abad6cd4f289f02c` |
| `assets/game-kit/src/core/EventHub.ts.meta` | `typescript` | `7b1be3bc-1135-441d-a8d9-20d7cc472fb1` | `f638b5184c228e80c9f00b2dd01faa3f960c1c9259f848c4eb3b2ea9aa53b15e` |
| `assets/game-kit/src/core/FeatureRegistry.ts.meta` | `typescript` | `7e9a9117-893a-4c46-a66a-fbc8cf70b141` | `764b947a6660354f5524a45751cb9f3cc4407bccd8db3cc21fc539aec4174438` |
| `assets/game-kit/src/core/FeatureState.ts.meta` | `typescript` | `bd35bc0b-ec7f-4c84-a719-d8da6ba881f0` | `9f09264aa8dc09f3d5a608f119e8ec6caa5b90fed163b2b6d34fa16ad2e6b229` |
| `assets/game-kit/src/core/Gearbox.ts.meta` | `typescript` | `46fdb6a3-a954-4749-83c1-35835087ac3d` | `880ab3c846f5cec570513b70fef4a4a5268b30c911a99b10042f5bfcb32dfd52` |
| `assets/game-kit/src/core/RewardGrantService.ts.meta` | `typescript` | `fba8d6df-3488-40fc-8eaf-4f3311fbc1b4` | `bb39e243fc7b5de1fcdabfc2fbfea929e45ef3bd558c11a1803f15c93cb853ee` |
| `assets/game-kit/src/core/SaveCoordinator.ts.meta` | `typescript` | `c6493f92-6483-449c-a0cc-2226bb1c3e37` | `8b4b93ff3234e5eaa8c77b2feb4aebb7b5b5da61f8f13e566e8da1d550880ee6` |
| `assets/game-kit/src/core/result.ts.meta` | `typescript` | `553eca77-31a7-41dc-9cee-6c87c0b200d0` | `a36d0fcc31ed8ba0844eea928b956f874aac2b6157ff54ec2ff8e5fae6c8e39f` |
| `assets/game-kit/src/core/tokens.ts.meta` | `typescript` | `3cd6ed4f-54d4-4c4f-b6b7-4daec881d986` | `17444a5eadd84f547a73e7098a0238150b3c8061cf66c036e1d5614adc7837c8` |
| `assets/game-kit/src/index.ts.meta` | `typescript` | `73acf4d4-60c5-4a2d-a7a3-b1bdc5e4067e` | `0fdf100c241dbe378233cb56604a005d80678ce69b86620baec526d68a2bac62` |
| `assets/game-kit/src/services.meta` | `directory` | `48a66148-59bb-4ffa-a147-71d8ce937eef` | `b83fe9fa06fcb690f77b17eeb78b471c6f816f81532530f371193df362047062` |
| `assets/game-kit/src/services/BridgeAdsService.ts.meta` | `typescript` | `d0b1f454-f56e-4492-9167-e41a67e9a39f` | `d517e06aae583994029cefa0f0ccd1c904c533187f5b99f59084159a004ffd51` |
| `assets/game-kit/src/services/defaults.ts.meta` | `typescript` | `33b643c0-df2a-4c40-82c2-7564e8a9ea8b` | `79685fc0e5a1012e66a55166bde914d7f30679c0292c68f0ceceedf8db9f3c9a` |
| `assets/game-kit/src/services/storage.ts.meta` | `typescript` | `2566d916-bae8-47ce-8a18-9c46d7fcd06f` | `9f3bd4d66966e26b3a376103f546bb79df8a43ee3ae2ee2d28359480df89332a` |

Every TypeScript metadata file is `171` bytes and every directory metadata
file is `169` bytes. TypeScript metadata uses importer version `4.0.24`; folder
metadata uses `1.2.0`. All records have empty `files`, `subMetas` and `userData`
objects, consistent with Creator-generated imports.

## Lifecycle boundary

The worker leaves this task active with a private
`PASS_READY_FOR_ORCHESTRATOR_CLOSE` receipt. The lifecycle command refreshes
Integration-affecting generated context packs owned by the orchestrator, so the
orchestrator must run:

```powershell
node tools/agent-workspace.mjs complete --project . --task stage2-register-global-cocos-import-metadata --evidence docs/integration/cocos/STAGE2-GLOBAL-COCOS-METADATA.md,.agent-work/layers/integration/receipts/stage2-register-global-cocos-import-metadata-20260722.json
```

## Review Guide

Objective and expected state: the exact 28 task-owned metadata files resolve
their original folders/scripts in Cocos Creator without UUID collisions or
source changes.

Review in this order:

1. This evidence: confirm the counts, editor identity, exact inventory and
   negative boundaries.
2. The private receipt: confirm hydration trim authority, 28 hashes, full
   project UUID scan, AssetDB/script-registry results and zero errors.
3. The 28 `.meta` files: generated/vendor metadata needs only spot-checking
   against the table; do not deeply review unchanged source TypeScript.
4. The task record after orchestrator close: confirm `completed`, evidence paths
   and a valid workspace.

Verification command and expected result:

```powershell
node tools/agent-workspace.mjs validate --project . --full --json
```

Expected: `valid: true`. Known limitation: this evidence proves imports only;
it does not run a build or approve visual output, Base gameplay, QC or Gate 2.
