# Stage 3 selector UI and Cocos GearboxLab logic-only execution preflight

Acceptance `QC-S3-PREFLIGHT-001`: **PASS**. The facts below establish
implementation readiness only; later producer output still requires an
independent logic/runtime/build review round.

| Check | Objective pre-implementation fact | Result |
| --- | --- | --- |
| Approval | `docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md` hashes to `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d`; manual visual-review owner is `developer`. | **PASS** |
| Task contract | Producer task `stage3-implement-selector-ui-and-cocos-gearbox-lab` is player-visible, selects `logic-only`, names `qc-stage3-selector-ui-and-cocos-gearbox-lab`, and depends on this preflight. | **PASS** |
| Gearbox core | Production Preparation/Post, structural `BaseLayerRunAdapter`, same-API pure `GearboxLab` and five existing Stage 3 test files are present. Existing owner evidence records native and `tsx` Stage 3 core `16/16`, complete regression `114/114`, and zero failed/skipped tests. | **PASS** |
| Failure matrix | Existing tests/docs cover finite browse, final same-index authorization, locked/stale/malformed zero-Base stops, immutable input, exact-object envelope authority, busy release, cancellation/Base error, factual failure, command certainty, replay, save failure and ordered command/save/event/navigation traces. | **PASS** |
| Selector fixture | The verification plan freezes configured `0..9`, completed `0..4`, playable `5`, locked `6..9`, initial selection `5`. This is test input, not output-derived progression. | **PASS** |
| Inventory approval | Approved inventory-set file hashes to `57feafb6259113590ce844790a002fcc7339e99d952aed77504b1b16ee5c306e`; semantic set hash is `sha256:4b670513fb8d80f783e0ba21d79655766e951fd1806220b574ec385cd66f1dae`; all three states have 100% coverage, zero unresolved elements, minimum confidence 0.98 and important missing assets `NONE`. | **PASS** |
| Source PNG closure | All ten supplied source PNGs currently match their manifest bytes and SHA-256. Nine are available for exact copying; no generated/reskinned replacement is authorized. | **PASS** |
| Existing background reuse | Base-owned background exists at the exact 334-byte/SHA-256 binding and already has imported ImageAsset, Texture2D and SpriteFrame metadata. No selector copy is needed. | **PASS** |
| Import route | Gearbox owns `assets/app/gearbox/resources/selector`; Creator-generated metadata and the exact runtime resource map can bind the nine new imports. Adjacent `assets/app/gearbox.meta` is already separately routed to Integration. | **PASS** |
| Production Cocos route | Planned `CocosGearboxLabComponent.ts` and `GearboxLab.scene` must compose the existing production selector/Preparation/Post/Base adapter APIs; a separate Lab-only gameplay implementation is prohibited. Their current absence is the implementation work this preflight enables, not claimed evidence. | **PASS** |
| Cocos identity | The intended identity is `service=CocosSkills`, `version=1.3.0`, `editorVersion=3.8.8`, `instanceId=giaidovit_A4005F85`, `projectName=giai-do-vit`. Current health unavailability/reload is not implementation evidence and is not a preflight blocker. | **PASS (conditional entry guard)** |
| REST entry guard | The endpoint/port is ephemeral. The producer must rediscover the current endpoint and token and require `/health` to match the intended identity immediately before every mutation/build; no token may enter logs or source. If it does not match, that operation must stop. | **PASS** |
| Scene persistence gap | Pinned Skills For Cocos 1.3.0 has save/open/context/list but no first-scene create/Save As operation. Exactly one narrow manual **Save As** may therefore be requested during implementation if `GearboxLab.scene` has not yet been persisted. This is an implementation step, not a preflight blocker; all later supported mutations return to REST. | **PASS** |
| Runtime evidence route | The planned component/extension can expose one bridge plus ready/action/result/error markers for objective state, Base-entry and Post-effect traces. QC will collect only non-image traces and console facts. | **PASS** |
| Fresh build route | The pinned Creator/REST workflow defines the route for a fresh Web Mobile GearboxLab build once the entry guard passes. Reuse of the Stage 2 Base build is explicitly forbidden; the later round must hash and boot the newly produced bytes. | **PASS** |
| Browser route | Codex in-app Browser is available for an objective standalone boot and marker/trace smoke against the exact fresh build. It will not capture screenshots or perform visual inspection. | **PASS** |
| Evidence separation | Distinct future paths are reserved for logic test output, Cocos runtime trace and build/boot output. | **PASS** |
| Error oracle | The later round requires zero GearboxLab/Base error markers, zero Cocos console errors, zero browser console errors and no unhandled rejection. | **PASS** |
| Forbidden output | QC will create no image, screenshot, viewport claim or subjective visual/game-feel/balance verdict. Developer manual review and exact-commit snapshots stay outside QC state. | **PASS** |

## Source readiness census

Preflight independently rehashed all ten manifest-bound PNGs:

```text
checked=10
byte/hash matches=10
failed=0
copied by Stage 3 implementation=9
reused existing Base background=1
important missing assets=NONE
```

The nine destination files do not exist yet and their Creator-generated UUIDs
cannot truthfully be known before import. The later runtime resource map must
record the actual generated import metadata and the verification round must
query AssetDB to prove it. Preflight readiness must not be misreported as import
completion.

## Activation and later review sequence

1. The orchestrator creates/reconfigures the untouched quality check through
   the official lifecycle tool and pins this plan and preflight by SHA-256.
2. The stable Gearbox producer implements only its declared paths.
3. Before any Cocos operation it repeats current endpoint/token discovery and
   exact `/health` identity; if needed, the developer performs the one narrow
   first-scene **Save As**.
4. The producer imports through Creator, composes the same production APIs,
   adds deterministic machine-readable markers and creates a fresh Web Mobile
   GearboxLab build.
5. Independent QC runs the logic matrix, production Cocos runtime scenarios and
   exact fresh-build boot as three separately hashed evidence buckets.

## Preflight disposition

`PASS_EXECUTION_PREFLIGHT`: the approved logic contract, core/failure matrix,
exact source resources, Cocos identity route, production composition path,
objective Browser smoke path and fresh-build path are ready for implementation.

This is not a QC review verdict, asset-import completion, runtime/build result,
visual approval, task completion, snapshot, Gate 3 decision or Stage 4 opening.
