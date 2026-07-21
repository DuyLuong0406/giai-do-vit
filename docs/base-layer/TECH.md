# Giải Đố Vít — Base Layer technical design

## Stage boundary

Corrected Gate 0 is approved at commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`. Stage 1 is active only for the
ordered contract refreeze; Gate 1, Stage 2, runtime gameplay and player-visible
production remain closed. The catalog artifact remains
`candidate-awaiting-gate0-approval` with `runtimeApproved=false`.

## Contract component boundary

```text
BaseLayer.run(input)
  -> validate exact two-field request
  -> LevelCatalogRepository.resolveExact(levelIndex)
      -> keep workflow approval separate from candidate/runtime facts
      -> verify catalog canonical digest
      -> verify source-layout bytes/hash/identity/counts
      -> copy every source layer, plate, transform and hole
      -> resolve profiles and media
      -> freeze immutable full-board snapshot
  -> WholeBoardColorBuilder(snapshot, injected seed)
  -> ScrewPuzzleDomain
  -> Cocos input/presentation/physics/audio adapters
  -> factual terminal output or typed error
```

The current Base-owned contract is
[`assets/app/gameplay/contracts/level-catalog.ts`](../../assets/app/gameplay/contracts/level-catalog.ts).
It imports only the game-kit `Result` type, does not consume the parked Neutral
files, and freezes the Base handoff that Neutral will independently refreeze
next. Runtime dependencies remain constructor-injected in the composition
root. Base cannot query FeatureRegistry, storage, progression, wallet, Gearbox
or platform services during a run.

## Exact repository behavior

The future repository accepts only an exact safe integer index. It returns one
detached immutable definition or a typed `level-not-found`,
`invalid-level-config` or `level-config-integrity` error. It cannot use the
source repeat formula, return a default, generate geometry, inspect a screenshot
or scene, or read earlier output.

Before any node/listener creation it verifies:

- catalog ID, version, status, activation approval and canonical digest;
- entry index, ID, revision and candidate provenance;
- source-layout evidence path, SHA-256, identity and exact counts;
- complete all-layer/all-plate geometry flags, ordering and finite transforms;
- view, input, colors, plate lifecycle, destination, coverage, motion, progress,
  terminal and tutorial profile references;
- source asset/audio IDs and approved project runtime mappings;
- whole-board triple divisibility and deterministic construction invariants.

The current authoring candidate intentionally keeps media runtime paths null.
Activation must fail until an approved Stage 2 import creates project-owned
resources and a new approved runtime catalog.

## Authoring evidence versus shipping resources

Normalized geometry under `docs/reference/base-layer/source-layouts` is
content-addressed authoring evidence. A later approved build step must verify
those hashes and emit complete Base-owned definitions under the Cocos project.
Shipping code cannot read `docs`, `.agent-work`, `inputs`, screenshots, OCR or
an adjacent framework checkout.

External quality checkpoint IDs remain in quality-owned mappings and never
enter the emitted runtime definition.

## Deterministic construction

For the same input, catalog digest and runtime version:

1. resolve the exact entry and full board;
2. derive stable layer, plate, hole and screw identities in source runtime
   order;
3. create one Mulberry32 stream from `randomSeed`;
4. choose one palette value per board triple and append three equal values;
5. apply Fisher–Yates to the whole inventory;
   the compiled-source loop covers indices `holeCount - 1` through `0`, so it
   consumes exactly `holeCount` draws/swaps and ends with a deterministic
   `0 <-> 0` no-op;
6. assign through reverse runtime hole traversal while emitting a target color
   on each color's 1st, 4th, 7th and later every-third occurrence;
7. assert a `holeCount / 3` target queue with per-color multiplicity
   `colorCount / 3`;
8. shift its first three values into active boxes in serialized order and keep
   the remainder for replacements in that same order;
9. capture `tripleCount + holeCount` total draws, `holeCount` swaps and the
   color/assignment/queue trace plus initial-state digest; the terminal no-op
   cannot change assignments or queues and no later step consumes randomness;
10. initialize five temporary slots, progress, plate state and presentation;
    then enable tap input.

A production orchestration flow may supply a newly generated uint32 seed. Base
never reads clock randomness directly.

## Transaction and lifecycle model

Coverage rejection, destination reservation, source removal, transfer,
commit/rollback, box completion, replacement, temporary drain, plate
maintenance and terminal settlement are explicit transactions. Late
tween/physics/audio callbacks validate lifecycle and run identity before
mutation. Cleanup owns input listeners, schedules, tweens, transient nodes,
bodies and audio handles and is idempotent.

Per-frame/contact traffic stays inside Base. EventHub is not used to complete a
critical gameplay command.

## Cocos 3.8.8 adapters

- Input adapter translates pointer/touch taps into domain commands and owns no
  rules.
- Presentation adapter projects immutable config and domain state into source
  art, Vietnamese labels, target boxes, tray, progress and tutorial nodes.
- Physics adapter ports higher-layer coverage and plate lifecycle semantically;
  obsolete Cocos 2 APIs are not copied.
- Audio adapter resolves exactly the five Base gameplay cue IDs behind an
  injected service; the win/lose result cues remain outside Base.
- Lab adapter invokes the same repository and production Base API.

## Required evidence before runtime activation

- AJV and semantic validation of the packaged runtime catalog;
- exact index/error and recursive immutability tests;
- deterministic construction tests for all ten entries and declared seeds;
- approved legal replay or solver proof for every entry/seed;
- coverage, reservation, rollback, replacement, drain, pass/failure and cancel
  transaction tests;
- Base independence/module-boundary tests;
- BaseLayerLab scenarios using production APIs;
- task-specific Resource Report and Cocos Browser Preview/Chrome evidence for
  every visible slice;
- measured duration evidence under the approved five-player/three-seed
  protocol.

Until the ordered Stage 1 owner chain, Gate 1 approval and later runtime
resource/QC gates pass, the JSON remains authoring evidence and must not be
loaded by production gameplay.
