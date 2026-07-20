# Giải Đố Vít — Base Layer data ownership

## Authoritative data chain

The Base run has one level-data authority:

```text
immutable RunInput { levelIndex, randomSeed }
  -> injected Base-owned LevelCatalogRepository
  -> exact levelIndex lookup (no modulo/fallback)
  -> JSON Schema + hash/reference + semantic validation
  -> resolved and detached immutable LevelDefinition snapshot
  -> deterministic builder/domain state
  -> frozen seeded start facts + canonical output-validation context
  -> interaction
  -> factual RunOutput only
```

For the approved Gate 0 baseline, decoded geometry under `docs/reference` is a
content-addressed evidence/import source. The authoring/build pipeline must resolve
it and package the complete project-owned snapshot under the Cocos project. The
shipping runtime must never read documentation, `.agent-work`, screenshots,
OCR, scene captures or a previous output.

## Read-only configuration model

| Config object | Owned content | Validation boundary |
| --- | --- | --- |
| `LevelCatalog` | catalog/version/status, authority policy, registries, balance protocol, exactly ten entries | One catalog ID/version; exactly indices 0–9 and IDs `level-01..10`. |
| `LevelDefinition` | identity/revision/provenance, view, phases, summary, screws, rack, controls, locks, tutorial, timer, terminals, media, presentation flags and balance target | Immutable after resolution; every field explicit. |
| `SourceLayoutRecord` | evidence path/hash plus expected source counts | Stage 0 import only; hash and decoded identity/counts must match before snapshotting. |
| `PhaseDefinition` | stable ID/order, selected source geometry and completion rule | Non-empty, contiguous order; selected plates resolve once; phase holes positive/divisible by 3. |
| `PlateArchetype` | source identity, future runtime prefab ID, physics/collider profiles, exact ordered hole anchors | Unique IDs/anchors; anchor count equals capacity; finite coordinates. |
| `ViewDefinition` | camera profile, landscape orientation, board origin/scale, typed safe-area profile | Finite transform; both camera and safe-area refs resolve. |
| `CopyRef` | stable copy key, English default, intended-design provenance and localization readiness | Every gameplay/tutorial key resolves; Stage 2 localization readiness remains explicit. |
| `ScrewPolicy` | five palette IDs, `per-phase` assignment scope, phase-local triple/Fisher–Yates/reverse traversal, match size, seed source and single-stream phase order | All colors resolve; match size 3; one stream continues through configured phases; global-level shuffle/slicing forbidden. |
| `DestinationDefinition` | unified rack model, 7/5/2 capacities, insertion/removal/failure rules, disabled source-box record | Capacities agree and deterministic ordering is named. |
| `RotationDefinition` | enabled flag, axis, angle range, sensitivity, inertia and coverage effect | Disabled means `none/0`; enabled means finite ordered range. |
| `NumericLockDefinition` | lock/phase ID, initial count, decrement trigger, threshold and typed effect | Phase resolves; count non-negative; effect known and idempotent. |
| `TutorialStep` | ordered trigger/action/target/copy/dismiss policy | Phase/element/copy IDs resolve; order unique. |
| `TimerDefinition` | enabled/visible/duration/expiry/terminal policy | Disabled is null/none; enabled is positive and nonterminal in this proposal. |
| `MediaDefinition` | project asset IDs and audio cue IDs | Every ID is declared in the catalog registry; later resource preflight verifies actual Cocos paths/imports. |
| `QcMetadata` | target checkpoint IDs and coverage label | Metadata only; never interpreted by the builder. |
| `LevelBalance` | difficulty label and measured first-clear target | Ten values sum exactly 1,800 seconds. |

The concrete schema is
[`config/level-config.schema.json`](config/level-config.schema.json); the
approved replacement Gate 0 authoring data is
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json).

## Immutable resolved snapshot

The repository resolves all Stage 0 includes before returning a snapshot. A
resolved plate record contains stable project IDs, phase/layer/sibling order,
finite local transform, archetype ID, ordered hole IDs/anchors, physics profile,
collider profile and asset ID. No evidence path remains necessary to construct
the Cocos nodes. The complete resolved object is recursively frozen (or copied
into immutable domain value objects) before interaction. Its identity includes
the lowercase SHA-256 expected by the catalog-digest-covered trusted manifest
and independently computed from the exact individual packaged level-definition
bytes by the outer adapter before parsing without normalization or
reserialization. The snapshot exists only after expected and actual match.

Catalog hot reload may produce a new version only for a future run. An active
run retains the catalog and level-definition digests it started with.

Before interaction, the Base bridge combines the factory-verified catalog,
resolved snapshot identity and seeded `phaseCount`/ordered palette totals. The
catalog contributes a process-canonical Neutral summary; the snapshot must
match all nine cross-layer identity fields and the approved private status.
Neutral then returns the detached context with exactly `resolvedLevel`,
`phaseCount` and `paletteInventory`. Context failures are mapped to
`invalid-level-config` with Base invariant/path/cause. The context contains no
geometry or definition and is never reconstructed from `RunOutput`.

## Run-local authoritative state

| Runtime state | Contents | Never authored from config/output |
| --- | --- | --- |
| Lifecycle | `loading`, `interactive`, `exit-confirmation`, `settling`, `passed`, `failed`, `cancelled`, `errored` | Terminal winner and listener status. |
| Identity | input, level ID/revision, catalog version/digest, exact packaged level-definition digest and fixed seed | No mutable caller enrichment. |
| Output validation | canonical resolved nine-field identity, configured phase count and ordered seeded palette totals captured at start | Never terminal-derived; no geometry, mechanic or retention data. |
| Phase | current phase index, resolved selected plates/holes and phase completion | Current index is runtime state; ordered phase list is config. |
| Random stream | one `mulberry32-v1` state/draw count plus ordered per-phase choice/shuffle/assignment traces | No reset per phase, clock or `Math.random()`; no whole-level shuffled inventory. |
| Plates/holes | remaining screws, coverage/contact counts, active/dynamic/fallen flags and physics transform | Current contacts/velocity are runtime facts, not config edits. |
| Screws | stable screw/hole identity, color, present/removed/transfer state | Color assignment is deterministic run state. |
| Rack | seven slot projections with five playable; empty/reserved/committed color | Occupancy/reservations are never saved as level data. |
| Matches | deterministic candidate triple, removal/compaction transaction | Derived from committed rack state. |
| Locks | current count and applied-effect flag | Initial count/effect comes from config; progress is runtime-only. |
| Rotation | active pointer, board angle and coverage-recompute status | Bounds/sensitivity come from config. |
| Timer | remaining display seconds for enabled levels | It cannot alter configured duration target or terminal state. |
| Transfers | source, destination, route phase, commit/rollback and active count | No scene node is authoritative. |
| Counters | total/removed/matched/remaining screws, completed phases and action facts | UI labels are projections only. |

## Core invariants

1. Validation, resolution and frozen-start context creation finish before node
   creation, listeners or mutable run state.
2. Catalog indices and IDs are unique/contiguous; index 8/9 resolve explicit
   Level 9/10 entries, never source modulo logic.
3. Source evidence hashes/counts match; all selected layers/plates and every
   archetype, camera, safe-area, media, copy, tutorial and QC target reference
   resolve.
4. Phase, plate, derived hole, lock and tutorial IDs are unique in their scope;
   transforms are finite and layer/sibling order deterministic.
5. Each phase and level screw total is positive and divisible by three; each
   phase receives its own complete-triple inventory. The single PRNG stream is
   consumed in configured phase order and each per-phase color count is
   divisible by `matchSize` for the declared validation seeds.
6. One accepted screw owns one exclusive rack reservation. Commit or rollback
   occurs exactly once.
7. A triple removal consumes exactly three committed screws of one color, then
   compacts deterministically without duplication/loss.
8. A lock effect applies at most once when its count reaches zero.
9. Terminal output settles only with zero reservations/transfers and at most
   once, and it must match the same frozen-start identity/phase/palette context.
10. Normal output contains facts only and cannot contain a LevelDefinition,
    catalog entry, screenshot/OCR data, reward, progression, save or route.

Invariant 5 is a triple-count compatibility guard, not a solver certificate.
Coverage, ordering, locks and five-slot rack pressure still require Stage 2
solver/legal-replay evidence for every catalog entry and seed.

## Typed start failures frozen for Stage 1

| Code | Meaning | Boundary |
| --- | --- | --- |
| `invalid-input` | malformed `levelIndex` or `randomSeed` | Before catalog lookup. |
| `level-not-found` | exact index has no explicit entry | Before interaction; no fallback. |
| `invalid-level-config` | schema/semantic/context invariant fails | Before interaction; include stable invariant/path/cause, not raw scene state. |
| `level-config-integrity` | content hash/reference cannot resolve | Before interaction; no partial build. |
| `runtime-error` | unexpected owned failure after start | Idempotent cleanup; no factual output. |
| `cancelled` | player confirms exit | Idempotent cleanup; no factual output. |

The completed Neutral replacement owns these error interfaces and the extended
game-local `BaseRunError`. Base aliases them rather than maintaining duplicate
structural shapes. Its bridge returns only the catalog-error subset during
pre-interaction resolution; `invalid-run-output-validation-context` remains a
Neutral implementation detail wrapped as `invalid-level-config`.

## Persistence and cross-layer exclusions

Base owns no save slot and exposes no private state reference. Level unlock,
map bounds, coin balance, first clear, rewards, energy, shop, result reaction,
command idempotency and navigation belong outside Base. EventHub cannot be used
to complete an action, match, lock, phase or terminal transaction.
