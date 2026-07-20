# Giai Do Vit - Replacement Gate 0 architecture

## Status and authority

This architecture is the approved replacement Gate 0 boundary for Stage 1
contract revalidation. Approval is recorded in
[`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md) against full commit
`e5a2543e94b8f0280d21ae821a60a69c37292784`. It does not authorize runtime
implementation. Historical contracts produced after commit `9792254`,
including the Stage 1 proposal preserved at `203bda5`, describe an older
eight-layout/repeat model and must be revalidated by their stable owners.

The independent game repository consumes only its copied, pinned framework
snapshot. Runtime code, project configuration and generated deliverables must
not import from, link to or read an adjacent framework checkout.

## Layer ownership

| Layer/owner | Owns and mutates | Must not own |
| --- | --- | --- |
| Base Layer | Catalog repository, immutable level snapshot, phases/layers/plates/holes/screws, color matching, rack, rotation, locks, tutorial, display timer, physics and factual terminal state | Unlocks, wallet, energy, shop, persistence, result campaign routing |
| Gearbox Preparation | Query unlocked state, select an allowed exact catalog level, create run identity and seed, invoke Base | Gameplay simulation, persistent state, reward mutation |
| Gearbox Post | Interpret factual run output, call typed retention commands, save required state, then present optional result flow | Directly mutate feature state or reinterpret invalid Base output |
| `level-progression` retention | Private version-1 compatibility cursor and idempotent ledger; finite public playable index `0..9` plus campaign status | Exposing raw cursor, manufacturing level `10`, level geometry, Base state, wallet/energy/shop state |
| Economy retention, if approved | Private coin wallet, idempotent grants/spend and persistence | Base results, progression state, UI routing |
| Energy retention, if approved | Private energy state, recovery/consume policy and persistence | Base state or progression state |
| Shop feature, if approved | Private catalog/purchase state and presentation contract | Direct mutation of another feature |
| Composition root | Instantiate owners, resolve typed capabilities, inject dependencies, seal registry | Global runtime service location from feature code |
| Quality-control owner | Target packs, Resource Reports, Chrome captures, comparisons and findings | Producer implementation or self-approval |

Cross-layer commands and queries use neutral typed capabilities. Events are
post-commit notifications only; a critical command may not wait for an event to
complete. Each retention feature owns only its private state.

## Base run boundary

The intended immutable input remains exactly:

```ts
interface RunInput {
  readonly levelIndex: number;
  readonly randomSeed: number;
}
```

`levelIndex` is a zero-based exact catalog key and `randomSeed` is a uint32 seed
for the named deterministic stream. Display number, geometry, mechanic flags,
timer, media IDs and balance targets are resolved inside Base. They are not
duplicate input fields.

The catalog/repository is an injected Base-owned dependency. It is neither
`RunInput` nor `RunOutput`, and it cannot be reconstructed from an earlier run.

## Exact configuration load path

```text
RunInput.levelIndex + RunInput.randomSeed
  -> injected Base-owned LevelCatalogRepository
  -> exact levelIndex lookup
  -> JSON Schema validation
  -> catalog/source hash and reference validation
  -> semantic validation
  -> resolve complete packaged project configuration
  -> detached, deep-immutable LevelDefinition snapshot + digest
  -> deterministic board builder
  -> interaction enabled
```

The repository must contain a fully packaged game-owned copy of the approved
catalog and its registries. Stage 0 content under `docs/reference` and `inputs`
is authoring/import evidence only. Production cannot read `docs`, `inputs`,
`.agent-work`, screenshot pixels, OCR output, captured Cocos nodes, mutable URLs
or an external framework root.

Exact lookup is mandatory. The following are architecture violations:

- `levelIndex % 7 + 1` or any other modulo repeat;
- defaulting to the last/first loaded layout;
- generating a missing entry;
- cloning an earlier scene or consuming a prior `RunOutput`;
- allowing array position or Cocos sibling order to replace stable IDs/order.

Missing, schema-invalid, integrity-invalid or semantically invalid config must
return a typed pre-interaction error such as `level-not-found`,
`invalid-level-config` or `level-config-integrity`. No partial board may remain
interactive.

## Playability and selection invariant

A level can be selected and started only when both conditions are true:

```text
progression says levelIndex is unlocked
AND
Base catalog has one exact valid entry for levelIndex
```

The candidate catalog has the finite domain `0..9`. A migrated or legacy unlock
frontier above 9 does not manufacture playable indices. Preparation and the
selector must clamp their candidate list to catalog-backed entries while the
progression owner preserves and explicitly reconciles its private migration
policy. Public progression exposes only `highestPlayableUnlockedLevelIndex`
`0..9` and `campaignStatus: in-progress | catalog-completed`; the raw
`progressionCursor` stays private. Safe raw cursors `>=10` project to playable
index `9` plus catalog completion without rewriting the raw value.

## Resolved level model

Each approved entry must resolve all identity, provenance, camera/safe-area,
phase order, plate/layer geometry, archetypes/hole anchors, color policy,
destination/rack rules, rotation, numeric locks, tutorials, display timer,
terminal policy, media IDs, copy references and balance metadata described by
[`../base-layer/LEVEL-CONFIG.md`](../base-layer/LEVEL-CONFIG.md).

The builder creates one deterministic PRNG from `randomSeed`, visits phases in
explicit order, creates complete color triples per phase, performs a phase-local
Fisher-Yates shuffle, assigns that inventory, and continues the same stream into
the next phase. A whole-level shuffle followed by phase slicing is forbidden;
it can produce a phase that is not triple-count-compatible.

Triple-count compatibility is only a construction invariant. It is not a
solvability proof. A solver or recorded legal replay must prove every activated
level in Stage 2.

## Base output boundary

Base returns only factual terminal information needed by Post and diagnostics:
pass/fail state, selected level identity/revision/digest, deterministic run
facts and validated accounting. It does not grant coins, advance progression,
choose a map node, persist state or present `Epic!` as a reward decision.

Confirmed cancellation is a typed run error/no-output path. Unexpected runtime
and configuration errors are explicit. The display timer, where configured, is
nonterminal and cannot create a timeout result.

The current Neutral/Base Stage 1 boundary replaces the historical source
three-box/five-slot, `Customs1..8`, source-repeat and
`temporary-tray-full` assumptions with exact configured identity, phase and
dynamic-palette accounting. Historical accounting corrections remain evidence;
they do not reactivate old output shapes or authorize runtime.

## Gearbox boundary

Gearbox remains exactly two phases:

1. **Preparation** gathers typed unlock/catalog information, handles optional
   selection UI, creates run metadata and invokes Base with the exact input.
2. **Post** validates/interprets factual output, invokes explicitly approved
   typed retention commands, performs required saves, then handles optional
   result UI and route continuation.

Preparation must reject an unlocked-but-unconfigured selection before Base
interaction. Post must perform zero retention effects for invalid output,
cancellation or Base errors. Each claim/grant is an idempotent command returning
`Promise<Result>` and is marked committed only after the grant succeeds.

Target-only result/map elements are explicitly deferred as follows:

- `Epic!`, emoji and rays: future Post/presentation owner;
- `+50` and coin icon/value: future economy command plus result presentation;
- map nodes, locks and `PLAY`: future Preparation, progression query and map
  presentation owners;
- energy, shop and navigation: future independent feature/presentation owners;
- hard badge: future authored progression metadata/presentation, never Base
  difficulty inference;
- `first-clear-handoff.ts`: dormant Neutral provenance, not injected or called.

None is part of the current Gate 1 candidate baseline. Their fidelity
obligations and opening conditions are owned by
[`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md); no
placeholder behavior may simulate them.

## Persistence and services

Base has no persistent state. Each approved retention feature owns a versioned
slot, migration, validation and save behavior. Services such as storage, audio,
haptics or portal APIs sit behind stable injected `game-kit` contracts. Vendor
APIs never leak into Base or retention domain code.

The progression slot remains version `1`; no runtime or persisted version-1
release exists, so version `2` would invent migration history. Observed
no-radix `parseInt(value) || 0` compatibility is preserved for missing, empty,
nonnumeric, zero and nonnegative safe parsed values. Safe raw cursors including
`10`, `12`, `16` and `51` remain private and unchanged. Negative, unsafe or
non-finite truthy parsed values return typed `legacy-policy-deferred` with no
state install, versioned/raw write, delete, ready capability or product mapping.

The composition root resolves capabilities once, injects constructors and then
seals the registry. `FeatureRegistry` must not become a global service locator.

## Quality boundary

Every player-visible slice requires, in order:

```text
Target Output Pack
  -> Resource Report preflight PASS
  -> Cocos Browser Preview in Google Chrome
  -> target-versus-actual visual/game-feel/balance comparison
  -> FIX_REQUIRED loop or independent QC PASS
```

The replacement Gate 0 package contains normalized targets but no production
resource preflight, Cocos preview or Chrome PASS. Configuration/schema
validation cannot substitute for visual QC or legal-play evidence.

## Active Stage 1 revalidation sequence

1. Base/config owner freezes the repository, immutable snapshot and new factual
   run boundary.
2. Neutral-contract owner updates only the cross-layer types actually required.
3. Gearbox owner revalidates catalog-bound selection and the new result shape.
4. Progression owner reconciles finite ten-level bounds and map states.
5. Project owner records the explicit finite-frontier, legacy fail-closed and
   meta-feature defer decisions before progression finalization or any deferred
   owner activates. This decision is now recorded in
   [`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md).

Stage 1 is active only for this ordered contract work. No downstream historical
receipt becomes current merely because Gate 0 is approved or this document
exists. Each stable owner must hydrate the approved correction, produce current
evidence and pass Gate 1. Stage 2 and runtime implementation remain closed.
