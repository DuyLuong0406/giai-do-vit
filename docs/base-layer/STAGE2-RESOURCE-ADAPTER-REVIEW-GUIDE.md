# Stage 2 Base resource/adapter checkpoint — Review Guide

## Objective and expected end state

Verify the coherent enabling slice immediately before Cocos Editor work. The
expected end state is exact QC-authorized resource byte closure, a
resource-preflight-only activation that fails closed on any byte/evidence
drift, and a headlessly tested Cocos-facing run driver. No scene, import-meta,
visual-QC or Gate 2 approval is expected.

## Critical decisions and risks

- `RESOURCE-MANIFEST.json` and `RESOURCE-REPORT.md` are the only resource
  authority. Raw inputs remain unchanged.
- The 22 PNG files and five audio files are exact copies. The exact serialized
  pack and bundle config retain source SpriteFrame metadata, 15 Base prefab
  identities and the Base animation timeline until Editor-owned Cocos 3
  reconstruction.
- Activation schema v2 binds 15 catalog IDs to 29 unique actual project files,
  hashes every supplied `Uint8Array`, rejects extras, and hard-binds the QC
  preflight fingerprints. It says `not-yet-reviewed` and `not-approved` for
  visual review and Gate 2.
- `CocosBaseRunDriver` and the pure input-binding core contain no `cc` import.
  Fake ports test orchestration; the separate engine-only
  `CocosTouchEndInputPort` imports `cc` and binds only explicitly injected
  nodes with `Node.EventType.TOUCH_END`. No scene lookup or wiring is claimed.
- Transfer and drain are split at lift/rotate -> fly cue -> flight/settle;
  replacement is split at shake -> booster cue -> departure/replacement.
  Stable contact IDs are reference-counted per hole/plate pair, and concurrent
  cleanup callers share one teardown promise.
- A one-second maintenance poll and strict `localY < -900` removal remain
  production behavior; wall-clock time never becomes a terminal rule.

## Ordered review path

1. [This guide](STAGE2-RESOURCE-ADAPTER-REVIEW-GUIDE.md) — confirm checkpoint
   scope and explicit stop boundary.
2. [Runtime activation](../../assets/app/gameplay/config/runtime-activation.v2.json)
   — confirm QC fingerprints, catalog digest, 15 resource IDs, 29 unique
   artifact paths, and negative visual/Gate status.
3. [Runtime config](../../assets/app/gameplay/config/runtime-config.ts) and
   [portable SHA-256](../../assets/app/gameplay/crypto/sha256.ts) — confirm
   byte hashing, exact artifact closure, no self-declared path-only approval,
   and verification-fixture separation.
4. [Cocos Base driver](../../assets/app/gameplay/presentation/CocosBaseRunDriver.ts)
   — confirm rules remain in the domain, ports own only projection/I/O, exact
   source timing values, explicit cue boundaries, stable-contact reference
   counts and coalesced cleanup are implemented without domain rules.
5. [TOUCH_END wrapper](../../assets/app/gameplay/presentation/CocosTouchEndInputPort.ts)
   and [pure binding core](../../assets/app/gameplay/presentation/CocosTouchEndInputPortCore.ts)
   confirm explicit node injection, the isolated `cc` import, no name lookup,
   and balanced on/off identity.
6. [Resource/activation tests](../../test/base-layer/stage2/runtime-config.test.ts)
   and [adapter tests](../../test/base-layer/stage2/cocos-adapters.test.ts) —
   confirm source closure, negative matrix, phase/cue order and counts, drain
   order, stable-contact reference counts, rollback, concurrent cleanup and
   inert late callbacks.
7. [Technical design](TECH.md), [acceptance](ACCEPTANCE.md) and [Lab](LAB.md) —
   confirm historical domain evidence is preserved and later Editor/QC work
   remains open.

The binary tree under `assets/app/gameplay/resources/source` needs hash/count
review, not subjective art review. No generated `.meta`, prefab, animation,
scene or vendor file is part of this checkpoint.

## Verification

Run from the game Git root:

```powershell
node tools/run-typescript.mjs --test test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
node --import tsx --test test/base-layer/stage2/runtime-config.test.ts
node --import tsx --test test/base-layer/stage2/cocos-adapters.test.ts
node tools/agent-workspace.mjs validate --full
git diff --check
```

Expected: `54/54`, `9/9`, and `10/10` tests pass respectively; all 30 solver
cases remain solved with `maximumExpanded=93` and `maximumBeam=1`; workspace
validation passes with only any explicitly reported active-output repin
warnings; diff check has no error.

For an independent byte check, enumerate the 29 files below
`assets/app/gameplay/resources/source`, compare the 22 texture and five audio
hashes to QC `plannedRuntimePath` rows, and compare the two serialized hashes
to QC `authority.serializedMainPackSha256` and `mainConfigSha256`.

## Known limitations and handoff boundary

- This Base corrective slice performs no Creator `/health`, REST mutation,
  asset refresh, generated import-metadata, prefab/animation reconstruction,
  scene/Lab edit, Browser Preview or Chrome capture. Any concurrent
  Integration-owned Editor output is outside this guide and is not evidence
  for the headless claims above.
- Source Cocos 2 serialized bytes are evidence inputs, not usable Cocos 3
  prefabs by themselves.
- Actual SpriteFrame trim/pivot/cap-inset import, physics feel, responsive UI,
  font rasterization, animation cadence and audio mix still require the
  Editor-owned construction and independent QC loop.
- The Node suite checks source timing constants and orchestration order; it does
  not execute `cc`, advance Cocos tweens, render pixels or play audible cues.
- No global project setting need was discovered in this headless slice, so no
  cross-layer settings request was created.
- No stage commit is created by the Base writer; the orchestrator owns staging
  and commit boundaries. Next unopened gate: **Gate 2**.
