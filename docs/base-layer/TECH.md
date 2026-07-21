# Giải Đố Vít — Base Layer technical design

## Stage boundary

Gate 1 is approved against the frozen Stage 1 commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`, and Stage 2 is open only within
the approved Base Layer and QC-preflight scope. The `S2-BL-00` headless domain
checkpoint is implemented and independently re-reviewed. The catalog remains
`candidate-awaiting-gate0-approval` with `runtimeApproved=false`; no Cocos
presentation, resource activation, Lab, Browser Preview, QC or web-build claim
is made by this checkpoint.

## Contract component boundary

```text
GameBaseLayer.run(input)
  -> validate exact two-field request
  -> RuntimeLevelRepository.prepareForProduction(levelIndex)
      -> require a separate RuntimeCatalogActivation
      -> verify catalog canonical digest
      -> verify source-layout bytes/hash/identity/counts
      -> copy every source layer, plate, transform and hole
      -> resolve profiles and media
      -> freeze immutable full-board snapshot
  -> WholeBoardColorBuilder(snapshot, injected seed)
  -> ScrewPuzzleDomain
  -> injected BaseRunDriver session
  -> exactly-once driver cleanup
  -> factual terminal output or typed error
```

The frozen Base-owned catalog contract is
[`assets/app/gameplay/contracts/level-catalog.ts`](../../assets/app/gameplay/contracts/level-catalog.ts).
The current Stage 2 implementation adds
[`runtime-config.ts`](../../assets/app/gameplay/config/runtime-config.ts),
[`GameBaseLayer.ts`](../../assets/app/gameplay/GameBaseLayer.ts), the portable
SHA-256 implementation and the geometry, domain, solver and replay modules
under `assets/app/gameplay`. Runtime dependencies remain constructor-injected
in the composition root. Base cannot query FeatureRegistry, storage,
progression, wallet, Gearbox or platform services during a run.

## Exact repository behavior

The runtime repository accepts only an exact safe integer index. It returns one
detached immutable definition or a typed `level-not-found`,
`invalid-level-config` or `level-config-integrity` error. It cannot use the
source repeat formula, return a default, generate geometry, inspect a screenshot
or scene, or read earlier output.

Before any driver session is opened it verifies:

- catalog ID, version, status, activation approval and canonical digest;
- entry index, ID, revision and candidate provenance;
- source-layout evidence path, SHA-256, identity and exact counts;
- complete all-layer/all-plate geometry flags, ordering and finite transforms;
- view, input, colors, plate lifecycle, destination, coverage, motion, progress,
  terminal and tutorial profile references;
- source asset/audio IDs and approved project runtime mappings;
- whole-board triple divisibility and deterministic construction invariants.

The current candidate intentionally keeps media runtime paths null. Production
construction therefore also requires a separate `RuntimeCatalogActivation`
that binds the canonical catalog digest, an approval identity and exactly 15
Base resource IDs to unique `db://assets/app/gameplay/` paths and lowercase
SHA-256 values. No such activation exists yet. Headless tests use the explicit
`createVerificationFixture` path and do not turn the candidate into an approved
production catalog.

## Authoring evidence versus shipping resources

Normalized geometry under `docs/reference/base-layer/source-layouts` remains
content-addressed authoring evidence. Stage 2 now includes exact project-owned
copies under `assets/app/gameplay/config`, and the runtime repository verifies
their bytes, hashes, identities and counts before parsing. Shipping code reads
only those injected project-owned bytes; it cannot read `docs`, `.agent-work`,
`inputs`, screenshots, OCR or an adjacent framework checkout. Packaged bytes
alone do not constitute Cocos import/resource or visual approval.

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
maintenance and terminal settlement are explicit transactions. Replacement
and drain use pending actions plus active counters. Plates move through
`secured -> released -> falling -> removed`; removal requires maintenance to
observe strict `localY < -900`. Live coverage is recomputed from full current
transforms with inclusive world-space SAT and only strictly higher layers can
cover a screw.

Every transfer, replacement, drain, coverage-contact, plate-transform,
plate-motion and plate-maintenance callback validates the active lifecycle.
Those seven callback categories are inert after pass, failure or cancellation,
and the terminal checksum binds transforms, dynamic/local-y state, contacts and
pending lifecycle work.

`GameBaseLayer` admits one active run. It validates and prepares the exact
catalog snapshot before opening one injected driver session. Execution always
flows through exactly-once driver cleanup before a normal output or typed
cancellation is returned; a cleanup failure overrides cancellation as
`runtime-error/base-driver-cleanup`, and the domain is aborted. Adapter-owned
listeners, schedules, tweens, transient nodes, bodies and audio handles remain
future Cocos responsibilities.

Per-frame/contact traffic stays inside Base. EventHub is not used to complete a
critical gameplay command.

## Future Cocos 3.8.8 adapters

- Input adapter translates pointer/touch taps into domain commands and owns no
  rules.
- Presentation adapter projects immutable config and domain state into source
  art, Vietnamese labels, target boxes, tray, progress and tutorial nodes.
- Physics adapter ports higher-layer coverage and plate lifecycle semantically;
  obsolete Cocos 2 APIs are not copied.
- Audio adapter resolves exactly the five Base gameplay cue IDs behind an
  injected service; the win/lose result cues remain outside Base.
- Lab adapter invokes the same repository and production Base API.

## Evidence at this domain checkpoint

Passed headlessly:

- exact packaged catalog/source bytes, canonical digest, hashes, identities,
  counts and 10-index lookup;
- all 30 level/seed preparations and legal solver/replay proofs;
- coverage, transfer, rollback, replacement, drain, plate, terminal,
  cancellation and cleanup ordering;
- replay identity/checksum/destination tamper rejection;
- production fail-closed behavior without activation, portable SHA-256 parity
  including lone-surrogate replacement, and forbidden production-source scan;
- unchanged Stage 1 regression suite and independent corrective re-review.

Still required before production activation or Gate 2:

- AJV and semantic validation of the packaged runtime catalog;
- Base independence/module-boundary tests;
- actual project-owned Cocos resource imports and an approved activation
  manifest;
- production presentation, input, physics, scheduling and audio adapters;
- BaseLayerLab scenarios using production APIs;
- task-specific Resource Report and Cocos Browser Preview/Chrome evidence for
  every visible slice;
- measured duration evidence under the approved five-player/three-seed
  protocol.

The candidate package is therefore verified domain input, not activated
production content. Gate 2 remains unopened until the remaining adapter,
resource, Lab, player-visible QC and integration evidence is complete.
