# Giải Đố Vít — Base Layer technical design

## Stage boundary

Gate 1 is approved against the frozen Stage 1 commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`, and Stage 2 is open only within
the approved Base Layer and QC-preflight scope. The `S2-BL-00` headless domain
checkpoint is implemented and independently re-reviewed. The catalog remains
`candidate-awaiting-gate0-approval` with `runtimeApproved=false`. A later
Stage 2 enabling checkpoint now adds a separate QC-resource-preflight
activation and a headless-safe Cocos-facing driver, without changing that
catalog field. No Cocos Editor import metadata, prefab/animation reconstruction,
scene, Lab, Browser Preview, visual QC, Gate 2 or web-build claim is made.

## Contract component boundary

```text
GameBaseLayer.run(input)
  -> validate exact two-field request
  -> RuntimeLevelRepository.prepareForProduction(levelIndex)
      -> require a separate RuntimeCatalogActivation
      -> verify catalog canonical digest
      -> bind the exact QC resource-preflight report/manifest fingerprints
      -> hash every declared copied binary artifact from its actual bytes
      -> require exact 15-ID / 29-artifact closure with no extra file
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

The candidate intentionally keeps media runtime paths null. At the historical
`S2-BL-00` domain checkpoint, no runtime activation existed and its headless
tests used only the explicit `createVerificationFixture` path. The current
resource/adapter checkpoint now supplies a separate schema-v2
`RuntimeCatalogActivation` that binds the canonical catalog digest, QC resource
preflight authority and exactly 15 Base resource IDs to 29 unique
`db://assets/app/gameplay/` artifacts with lowercase SHA-256 values. That
activation enables fail-closed production construction from the verified byte
closure; it explicitly remains `not-yet-reviewed` for visual output and
`not-approved` for Gate 2, so it is not production visual or gate approval.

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
`runtime-error/base-driver-cleanup`, and the domain is aborted. Concurrent
cleanup calls for the same run share one teardown promise. The executable
headless seam proves input/physics/schedule disposers, presentation unmount and
audio stop run once after pending callbacks settle; concrete tweens, transient
nodes, bodies and audio handles remain Cocos Integration responsibilities.

Per-frame/contact traffic stays inside Base. EventHub is not used to complete a
critical gameplay command.

## Cocos 3.8.8 adapter boundary

- `CocosBaseRunDriver` now coordinates injected input, presentation,
  scheduling, physics and audio ports around the public run-scoped session.
- Input translates tap/cancel callbacks into domain commands and owns no rule.
  `CocosTouchEndInputPort` is the isolated engine-only wrapper: its explicitly
  injected hole/cancel nodes bind `Node.EventType.TOUCH_END`, while the pure
  binding core proves balanced handler/disposer behavior without loading `cc`.
- Presentation receives immutable snapshots plus source timing values and
  explicit phase calls. The driver orders transfer lift/rotate -> fly cue ->
  flight/settle, full-box shake -> booster cue -> departure/replacement, and
  drain lift -> fly cue -> flight/settle; it never writes domain state.
- Scheduling owns the exact one-second maintenance cadence. Physics forwards
  stable contact identities and live full transforms semantically. The driver
  reference-counts each `(holeId, plateId)` contact set, so only first enter and
  last exit reach the domain; the domain alone enforces strictly-higher layers.
- Audio resolves exactly the five Base gameplay cue IDs; win/lose cues remain
  Gearbox Post-owned.
- A future Lab presentation must invoke the same repository and production
  Base API; no runnable BaseLayerLab is claimed by this checkpoint.

The orchestration file and input-binding core deliberately have no `cc` import,
so their command ordering, cue counts, contact reference counts, cancellation
and cleanup are headlessly executable. The thin `CocosTouchEndInputPort` is
verified by source scan plus that pure seam; it is not runtime-executed by Node.
Other concrete `cc` components, generated importer metadata, reconstructed
prefabs/animation and scene wiring are outside this Base checkpoint.

## Stage 2 resource and adapter checkpoint

- The QC Resource Manifest/Report is the sole resource authority.
- The project owns byte-identical copies of all 22 Base PNG/SpriteFrame native
  files and five Base audio files, plus the exact serialized source pack and
  bundle config that contain all 15 Base prefab identities and the one Base
  animation identity.
- `runtime-activation.v2.json` maps all 15 catalog-required Base IDs to 29
  unique project resource files. Repository creation recomputes SHA-256 from
  every supplied `Uint8Array`, rejects missing/tampered/extra files, and binds
  the exact catalog canonical digest and QC-preflight fingerprints.
- The activation explicitly records `not-yet-reviewed` visual status and
  `not-approved` Gate 2 status. It is implementation enablement only.
- Headless adapter tests cover full pass, contact rejection, transfer rollback,
  lifecycle failure, one-second maintenance, explicit transfer/replacement/
  drain phase order and cue counts, stable-contact reference counting,
  concurrent cleanup and inert late callbacks through the public Base session.
  They assert timing constants and call order, not elapsed Cocos animation,
  physics feel, rendered projection or audible playback.

## Evidence at the earlier domain checkpoint (historical)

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

Still required at that earlier checkpoint before production activation or Gate 2:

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
