# Giải Đố Vít — Base Layer technical design

## Stage boundary

This is the approved Gate 0 technical baseline plus an active Stage 1 type-only
contract, not runtime implementation. Stage 2 code remains unopened. The
current neutral TypeScript files require owner revalidation through the pending
cross-layer request; this Base task does not edit them.

## Components and dependencies

```text
BaseLayer.run(input)
  -> LevelCatalogRepository.resolve(input.levelIndex)
      -> packaged catalog asset
      -> schema validator
      -> semantic/reference resolver
      -> immutable LevelDefinition snapshot + digest
  -> LevelBuilder(snapshot, seeded random)
  -> ScrewPuzzleDomain
  -> CocosInputAdapter / CocosPresentationAdapter / AudioAdapter
  -> factual terminal result or typed Base error
```

All dependencies are constructor-injected in the composition root. The Base
module may import neutral run/error primitives but cannot query FeatureRegistry,
storage, progression, wallet, Gearbox or platform services.

## Active Stage 1 repository contract

Stage 1 freezes this typed capability in
`assets/app/gameplay/contracts/level-catalog.ts`; the following is its semantic
summary rather than a future candidate:

```ts
interface LevelCatalogRepository {
  resolve(levelIndex: LevelIndex): Result<Readonly<ResolvedLevelDefinition>, LevelConfigError>;
}

type LevelConfigError =
  | { code: 'level-not-found'; levelIndex: number }
  | { code: 'invalid-level-config'; levelIndex: number; invariant: string; path?: string }
  | { code: 'level-config-integrity'; levelIndex: number; reference: string };
```

`resolve` performs exact lookup only. It cannot use `(index % N)`, return a
default, generate geometry, inspect a screenshot/scene, or read prior output.
It returns a detached recursive immutable snapshot and catalog plus
level-definition digests suitable for replay evidence. The trusted packaged
manifest binds expected per-level digests under its catalog digest; the adapter
independently hashes exact level-resource bytes and mismatch fails integrity.

## Authoring/import versus shipping runtime

At Stage 0, the catalog uses content-addressed
`docs/reference/base-layer/source-layouts/*.json` records to preserve the eight
decoded layouts without copying huge instance lists into every entry. The local
semantic validator proves hashes, counts and selected geometry.

Before Stage 2 production use, an approved project-owned import/build step must:

1. verify the evidence hashes;
2. expand each phase selection into complete layer/plate/transform/archetype/hole
   records;
3. replace source Cocos 2 UUIDs with declared project Cocos 3 asset IDs;
4. validate all references and semantic invariants;
5. emit/package separate complete Base-owned level-definition resources plus a
   trusted catalog manifest that binds their expected digests;
6. hash the manifest and each level resource independently before parsing;
7. make runtime resolution depend only on those packaged project assets.

The shipping runtime must not access `docs`, `.agent-work`, `inputs`, target
PNGs or an external framework checkout.

## Validation pipeline

Validation is two-tiered:

1. AJV draft 2020-12 validates shape, closed properties, types, exact ten-entry
   order and duration constants.
2. Semantic validation checks unique IDs, content hashes, source counts,
   selected layers/plates, finite transforms, archetype/hole capacities,
   phase order, camera/safe-area/copy/media/tutorial/QC references,
   rack/rotation/timer consistency, explicit Level 9/10 reuse and exact
   1,800-second sum. It also simulates the declared seed set with one stream in
   configured phase order and requires every per-phase color count to be
   divisible by `matchSize`.

The current evidence command is:

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
```

Expected: `valid: true`, AJV draft 2020-12 PASS, config version
`1.0.1-gate0-approved`, 10 levels, 13 phases, 8 source layouts, 1,800 seconds,
3 declared seeds, 39 seeded phase-inventory checks and 1,521 semantic
assertions. This validates design data and triple-count compatibility only; it is
not a Cocos resource preflight or action-order solvability proof.

## Deterministic construction

Given the same input, packaged catalog digest and runtime version:

1. resolve the exact entry;
2. instantiate phases/layers/plates in declared order;
3. derive stable plate/hole IDs from level, phase, layer, sibling order, source
   file identity and archetype anchor ID;
4. create one `mulberry32-v1` stream from `randomSeed`;
5. iterate phases in configured order; for each phase choose one color per
   triple, append three copies, Fisher–Yates shuffle only that phase inventory,
   assign by that phase's reverse hole order, then continue the same stream;
6. initialize rack, locks, rotation, tutorial, display timer and counters;
7. enable input only after the state and projections agree.

No Cocos node is authoritative. Scene recreation from the same snapshot must
produce the same semantic IDs and ordered per-phase assignment trace. A global
level shuffle followed by phase slicing is forbidden because it can strand
non-triple color counts inside an independently completed phase.

## Domain transaction model

Tap, transfer, triple removal, compaction, lock update, phase advance and
terminal settlement are explicit transactions. A destination is reserved before
source removal. A transfer either commits exactly once or rolls back both source
and reservation. Late tween/physics callbacks check the run lifecycle and
snapshot identity before mutation.

Per-frame/contact messages stay inside Base. EventHub is not used as a gameplay
bus. Terminal output is emitted only after all transactions settle.

## Cocos 3.8.8 adapters

- Input adapter translates touch/mouse tap and optional horizontal drag into
  domain commands; it owns no rules.
- Presentation adapter projects immutable config and domain snapshots into
  nodes, sprites, labels, tweens and phase/rack/lock state.
- Physics adapter implements higher-layer coverage and plate release against
  Cocos 3.8.8; Cocos 2 serialized behavior is a semantic target, not copied API.
- Audio adapter accepts Base cue IDs; vendor/audio implementation remains behind
  a stable service contract.
- Cleanup registry owns listeners, schedules, tweens, transient nodes, bodies
  and pooled sprites and disposes idempotently on every terminal/error path.

Target runtime is 60 FPS. Performance-sensitive per-frame code uses direct
typed collections; no reflection, decorator-driven registry or generic event
bus is needed.

## Solvability and tests required before Gate 2

Schema/semantic validity is necessary but insufficient. Stage 2 must provide:

- deterministic snapshot/digest and per-phase color-count tests for all ten
  entries and the declared fixed seeds;
- a solver or approved legal replay proving every configured phase can clear
  under the five-playable-slot rack rule;
- covered/rotation/lock/phase/rack reservation invariants;
- pass, full-rack fail, cancellation and every config error path;
- Base independence/module-boundary test;
- BaseLayerLab scenarios using the production API;
- task-specific QC preflight and Chrome evidence for every visible slice.

## Known blockers

The target-only rack/HUD/lock/phase-dot resources, final font/copy, actual
landscape viewport, Levels 6–10 board targets and exact Level 1–5 visual
reconciliation remain blocked by the QC Resource Report. The catalog deliberately
records these gaps instead of embedding flattened screenshots or fake assets.
