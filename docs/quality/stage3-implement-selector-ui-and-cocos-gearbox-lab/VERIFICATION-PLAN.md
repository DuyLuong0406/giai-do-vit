# Stage 3 selector UI and Cocos GearboxLab logic-only verification plan

| Field | Value |
| --- | --- |
| Quality check | `qc-stage3-selector-ui-and-cocos-gearbox-lab` |
| Producer task / layer | `stage3-implement-selector-ui-and-cocos-gearbox-lab` / `gearbox` |
| Evidence mode | `logic-only` |
| Approval evidence / SHA-256 | `docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md` / `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |
| Manual visual-review owner | `developer` |
| Approved inventory set / semantic hash | `.game-art/ui/gearbox-selector/inventory-set.json` / `sha256:4b670513fb8d80f783e0ba21d79655766e951fd1806220b574ec385cd66f1dae` |
| Plan disposition | `PASS_PLAN_READY` |

## Objective boundary

Independent QC will verify only deterministic logic, production Cocos runtime
behavior and a fresh web build/boot. It will not capture screenshots, record a
viewport claim, inspect appearance interactively, or judge visual fidelity,
game feel or balancing. Those dimensions remain unassessed and belong to the
developer's separate manual review.

The selector fixture used by every state scenario is exactly:

```text
configured indices: 0..9
completed-replayable: 0..4
playable: 5
locked: 6..9
initial selection: 5
```

No test may wrap, clamp, use modulo, synthesize a missing entry, or replace this
fixture with an output-derived state.

## Acceptance and deterministic scenarios

| Acceptance ID | Bucket | Deterministic scenario and operation | Required machine fact | Failure condition |
| --- | --- | --- | --- | --- |
| `QC-S3-APPROVAL-001` | control | Hash the project logic-only approval and approved selector inventory bindings before activation. | Approval SHA-256 and semantic-set SHA-256 equal the values above; important missing assets are `NONE`; manual visual owner is `developer`. | Hash/owner drift, unresolved inventory element, or important missing asset. |
| `QC-S3-PLAN-001` | control | Validate this plan and `EXECUTION-PREFLIGHT.md`. | Acceptance IDs, deterministic fixture, commands, typed facts, asset bindings and failure criteria are complete. | Any required route or oracle is absent. |
| `PRE-*`, `POST-*`, `GBX-S3-*` | logic | Run all existing Stage 1 and Stage 3 Gearbox tests under native and `tsx`, including the existing 16-test Stage 3 core/failure matrix. | Existing Gearbox core remains `16/16` on each runtime; finite browse, exact-object authority, busy release, cancellation/error stops, factual output preservation, command certainty, replay and effect ordering all remain passing with zero required skips. | Existing core count regresses, any required test fails/skips, Base output is rewritten, or an unapproved side effect appears. |
| `GBX-S3-UI-CATALOG-001` | logic/runtime | Open the Cocos selector at index `5`; browse to both catalog ends and back using its production callbacks. | Projection visits only `0..9`; display numbers are `1..10`; catalog IDs/source layouts match config; arrows stop at `0` and `9`; browsing performs zero Base entries. | Wrap/clamp/modulo/fallback, wrong label/preview identity, missing index, or any Base entry while browsing. |
| `GBX-S3-UI-STATES-001` | logic/runtime | Load the exact default fixture and query every configured index through the production selector adapter. | Indices `0..4` project `completed`, index `5` projects `playable`, indices `6..9` project `locked`; Challenge enablement is true only for completed/playable; state callout identity matches the typed state. | State projection differs, state is cached across a changed query, or UI state mutates progression ownership. |
| `GBX-S3-UI-LOCKED-001` | logic/runtime | Invoke Challenge on each locked index `6..9`, then run a stale `playable -> locked` final-query case. | Each invocation terminates before run ID/seed/input construction with exactly zero production Base entries, zero Post command, zero save/event/navigation and a typed stop trace. | Any Base entry or downstream effect occurs, or the final same-index query is skipped. |
| `GBX-S3-UI-CHALLENGE-001` | logic/runtime | Challenge one completed index and playable index `5` with fixed uint32 seeds through the production Cocos selector bridge. | Each eligible request performs one final same-index query, creates a detached frozen input with exactly `{ levelIndex, randomSeed }`, and calls `BaseLayerRunAdapter` exactly once. | Extra/mutable input field, wrong index/seed, adapter bypass, duplicate Base call, or direct access to Base scene internals. |
| `GBX-S3-UI-BASE-RETURN-001` | logic/runtime | Exercise Base cancellation, factual board failure and factual pass, then return control to the selector. | Cancellation returns its typed error and no Post command; factual failure remains byte/fact equal and invokes no command; selector returns to a non-busy state with the selected index preserved; canonical pass alone reaches Post. | Selector remains busy/hidden, selection drifts, cancellation becomes output, factual output changes, or a non-pass submits progression. |
| `GBX-S3-COCOS-LAB-001` | logic/runtime | Run GearboxLab `preparation`, `post` and `together` modes using the same production APIs and explicit default fixture. | Modes expose machine-readable projection/result/trace records; all ten indices execute through one factory; renamed equivalent scenarios have equal comparison digest and different level/seed facts do not. | Separate Lab-only gameplay implementation, missing mode/index, nondeterministic digest, or trace without scenario/input binding. |
| `GBX-S3-RUNTIME-BRIDGE-001` | runtime | Hold the first eligible Base call pending, issue a second Challenge, then settle cancel/failure/pass branches and inspect ordered traces. | Second request returns typed `busy` before a second arm/Base entry; busy releases on every terminal path. Passing `advanced`/`catalog-completed` traces `command -> save -> event -> navigation`; `replay` traces command only; save failure reports `committed:true,persisted:false` with no event/navigation. | Second Base entry, stuck busy state, wrong effect order, replay save/event, or false rollback/retry/repair claim. |
| `GBX-S3-IMPORT-001` | logic/runtime | Hash imported selector resources and query Cocos AssetDB/import metadata after Creator finishes importing. | Nine copied PNGs match the table below exactly; the existing Base background is reused without a duplicate; every copied PNG has Creator-generated ImageAsset, Texture2D and SpriteFrame metadata with unique UUIDs and matching raw/crop/offset/cap-inset facts. | Byte/hash drift, hand-authored metadata, missing/duplicate UUID, wrong importer facts, generated/reskinned substitute, or copied background. |
| `QC-S3-COCOS-IDENTITY-001` | runtime | Immediately before every REST mutation/build, discover the current Skills endpoint/token and call `/health` without logging the token. | `projectName=giai-do-vit`, `editorVersion=3.8.8`, `instanceId=giaidovit_A4005F85`, `service=CocosSkills`, `serverRunning=true`; scene/node/component/asset/console/build operations target that verified instance only. | Identity mismatch, stale endpoint, unavailable required skill, exposed token, or mutation before verification. |
| `QC-S3-MARKERS-001` | runtime | Boot the production GearboxLab scene and execute the catalog/state/locked/eligible/cancel/return matrix while collecting non-image console and bridge traces. | One ready marker, scenario-correlated traces for every requested action, zero GearboxLab/Base error markers and zero Cocos/browser console errors. | Missing/duplicate readiness, uncorrelated trace, any error marker, uncaught rejection, Cocos error or browser console error. |
| `QC-S3-BUILD-001` | build | Produce a fresh Cocos Creator 3.8.8 Web Mobile GearboxLab build, record its inventory/tree hash, serve that exact directory and boot it with the Codex in-app Browser. | Build exits successfully, contains the configured GearboxLab start scene and required bundles, and the exact built bytes boot to the ready marker and complete one locked plus one eligible objective trace with zero marker/console errors. | Reused Stage 2 build, nonzero build exit, inventory/hash drift after build, missing asset/scene/bundle, boot failure, or any runtime/console error. |
| `QC-S3-MANUAL-BOUNDARY-001` | control | Inspect the independent QC round for forbidden evidence/claims. | No image, screenshot, viewport record or subjective visual/game-feel/balance verdict exists; any snapshot/manual decision stays outside QC state. | Forbidden evidence or claim appears, or manual review/snapshot changes the QC result. |

## Exact selector resource bindings

The producer copies these nine source PNGs byte-for-byte into
`assets/app/gearbox/resources/selector/`, preserving each source filename. The
source manifest remains the authority for crop, offset and cap-inset values.

| ID | Source filename and destination filename | Bytes | Raw pixels | SHA-256 |
| --- | --- | ---: | --- | --- |
| `selector-shell` | `58862f8e-598a-48bb-9263-594473d89b54.e567d.png` | 13,243 | 616x436 | `c243ea44daf85c9eb3960e47a8a3c629c80e0260233f2cc6683a4ec0650521c5` |
| `challenge-button` | `dde723b7-4ff5-4a32-8802-b54df5f3660b.c4b24.png` | 5,749 | 220x88 | `3f1c6f2e32f05d8a92a8233eee1d3205a907894bba87d24d29d99118ad13d638` |
| `selector-preview-composite` | `493a889f-449f-4950-bc7d-4a970aa2deb4.9cb57.png` | 21,887 | 562x414 | `060796fea76b60013b46e6043e3d8501a288536aa7619e833ff1d9473e994cc0` |
| `first-clear-panel` | `5b81b4f0-69a5-4d86-9682-e3db9a10b9d5.fe030.png` | 9,086 | 134x134 | `1686442358c2a9b74addf8445b4783e013e80e715eb9ca96e04a0f46e0ee67b4` |
| `reward-tile` | `483d54c0-54cd-4d40-a8a0-bdd036b82a7b.4030d.png` | 11,003 | 142x142 | `e6d3e08663ed0a5c6d0437c583bfceea273c5bb16db9d369cd626ee1cf0259aa` |
| `reward-token` | `c1173506-8c5a-44f6-980f-f8daabf763a1.e47bb.png` | 6,123 | 140x140 | `987ef04e7c30253f3078ca624f62c02fc347c18c4f6e06dc2c903bb578b74f9e` |
| `selector-arrow` | `ba1efa8c-0506-4aa9-adcb-5cc3fca486ed.13e8b.png` | 6,398 | 76x72 | `36c7d5dc491ec8232707e05cd3919c5356c081b770f815a88684726936761cd5` |
| `locked-state-callout` | `2ba69f57-b193-4857-85b6-eedcbeb450fc.8bf88.png` | 5,109 | 178x62 | `d6842ef74a988c1e543bc68dfe02155a91ae1d1b9ab5b1d7b88ebedcb7ac4bcc` |
| `completed-state-callout` | `55803f01-5c97-4f2c-8cd2-f8dc33826c9a.690cb.png` | 4,983 | 178x62 | `a97aa41c140f2d711ad73eb2996c66cf47049f495f27ca1209b9be76a49eb822` |

The background is reused in place from
`assets/app/gameplay/resources/source/textures/2ecbb30f-b984-4916-b77c-8b4455e675bf.435ec.png`
at 334 bytes, 6x6 pixels and SHA-256
`a2e565bf1a229761c60163dd770370f68bdc4c94ea07e63b40f9b38513d36726`.
Its current Creator metadata identifies imported ImageAsset UUID
`31952e86-4893-46fb-88f2-30afc8035b6f`, Texture2D subasset `@6c48a` and
SpriteFrame subasset `@f9941`; the selector must reference it rather than copy
or reimport it.

For each new PNG, `.game-art/ui/gearbox-selector/runtime-resource-map.json`
must record semantic ID, source path, destination path, bytes, SHA-256, importer,
top-level UUID, Texture2D UUID, SpriteFrame UUID, raw size, frame rect, offset,
cap insets, pivot, sampler settings and import completion. Metadata must be
generated by Cocos Creator, never written by hand.

## Required commands and objective runtime route

Run from `D:\workspace\cocos-games\giai-do-vit`:

```powershell
node tools\run-typescript.mjs --test test\gearbox\stage1\*.test.ts test\gearbox\stage3\*.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'
node tools\run-typescript.mjs --test test\gearbox\stage1\*.test.ts test\gearbox\stage3\*.test.ts
Remove-Item Env:COCOS_TYPESCRIPT_RUNTIME

node tools\run-typescript.mjs --test test\contracts\*.test.ts test\base-layer\stage1\*.test.ts test\base-layer\stage2\*.test.ts test\gearbox\stage1\*.test.ts test\gearbox\stage3\*.test.ts test\retention\level-progression\stage1\*.test.ts
```

The producer must then use the identity-verified Cocos Skills REST surface for
asset refresh/import, scene/node/component/console and fresh Web Mobile build
operations. QC uses the Codex in-app Browser only to boot the exact fresh build
and collect objective markers/traces; it captures no image.

## Independent round artifact contract

The later QC round must use three distinct files:

- `rounds/01/logic/test-output.txt`;
- `rounds/01/runtime/cocos-runtime-trace.json`; and
- `rounds/01/build/build-and-boot.txt`.

`rounds/01/VERIFICATION.md` must pin all three by exact SHA-256. One file cannot
satisfy more than one bucket. This plan does not execute or pass that round.
