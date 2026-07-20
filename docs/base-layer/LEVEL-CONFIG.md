# Giải Đố Vít — Level configuration contract

## One level, one explicit immutable definition

Every playable level is a complete entry in the versioned Base-owned catalog.
The schema is
[`config/level-config.schema.json`](config/level-config.schema.json) and the
approved replacement Gate 0 authoring catalog is
[`config/level-catalog.proposed.json`](config/level-catalog.proposed.json).

The catalog content is the approved replacement Gate 0 baseline, but it is not
yet a Stage 2 runtime asset. The filename `level-catalog.proposed.json` is
retained as a stable historical path; its internal lifecycle identity is
`1.0.1-gate0-approved` / `replacement-gate-0-approved`. It is complete enough
for a resolver to construct all selected plates and holes without a screenshot
or previous output. Stage 0 source-layout references are content-addressed
imports. Before shipping, they are expanded into a complete project-owned
packaged Cocos config snapshot; runtime never reads docs/inputs.

The Base-owned type-only boundary is
`assets/app/gameplay/contracts/level-catalog.ts`. It freezes exact lookup,
catalog/entry identity, the non-self-referential exact-byte SHA-256 rule,
detached snapshot identity, private repository shape and typed config errors.
It performs no asset loading, catalog parsing, scene construction or gameplay.
A future trusted packaged manifest must bind the expected algorithm/digest for
each exact level entry and is itself covered by the separately carried catalog
digest. Independently, the outer adapter computes SHA-256 over each individual
packaged level-definition resource before parsing, without newline normalization
or JSON reserialization, then passes the exact ordered ten-record actual-digest
list. The contract validates both shapes/orders/identities and compares every
expected digest with its actual digest; mismatch is `level-config-integrity`.
Only a matching digest is copied onto the frozen catalog entry and resolved
snapshot. The manifest and level resources are separate, so hashes are not
self-referential. This Stage 1 task does not fabricate either packaged resource
from the Stage 0 authoring monolith.

## Required settings for one `LevelDefinition`

| Group | Required settings | Why / invariant |
| --- | --- | --- |
| Identity | `schemaVersion`, `levelIndex`, `levelId`, `displayNumber`, `revision` | Unique, stable and independent of array accidents. Index/ID/display agree. |
| Provenance | classification, one source-layout ID, visual authority, decision status and notes | Separates source evidence from target-first proposals and missing evidence. |
| QC metadata | `targetIds`, coverage, `metadataOnly:true` | Correlates later review; builder ignores it. |
| View | camera and typed safe-area profile IDs, landscape orientation, board origin and scale | Finite deterministic composition; both refs resolve and screenshot canvas is not viewport. |
| Phase order | non-empty `phases[]`, stable ID/order and completion rule | Ordered, unique and contiguous; one phase is explicit when no staged design. |
| Geometry | source layout ID, exact layer or plate-file selection, expected plate/hole counts | Resolver verifies content hash and expands complete transforms/archetypes/holes. |
| Layers/plates | parent layer/order, sibling order, stable source identity, position/quaternion/Z/scale, archetype ID | Fully deterministic z/coverage and construction; all transforms finite. |
| Plate archetypes | runtime prefab ID, source UUID, physics/collider profiles, capacity and exact ordered hole anchors | Every derived hole is stable and constructible. |
| Screws | palette IDs, `assignmentScope`, assignment policy, match size, seed source and `streamOrder` | Scope is `per-phase`; one stream continues through configured phases; every phase inventory is triple-count-compatible and deterministic. |
| Destinations | matching model; rack visible/playable/locked capacities; insertion/removal/failure order; disabled legacy boxes | Capacity/rules explicit; no UI inference. |
| Rotation | enabled, axis, range, degrees/pixel, inertia, coverage effect and provenance | Disabled values are explicit; enabled values are typed project proposals. |
| Numeric locks | ID/phase, initial count, decrement trigger, unlock threshold/effect and provenance | Reference resolves; effect applies once; lock can reach zero. |
| Tutorial | ordered ID/phase/trigger/action/element ref/copy key/dismiss condition | No gesture extracted at runtime from image pixels. |
| Copy/localization | stable copy refs with English defaults, provenance and readiness | Gameplay and tutorial keys resolve; localization implementation remains explicit Stage 2 work. |
| Timer | enabled/visible/duration, terminal flag, expiry behavior and provenance | The proposed timer is display-only; duration target is separate. |
| Terminals | exact pass/fail/cancel and factual-output policy | No reward, progress unlock or next-level construction. |
| Media | declared asset IDs and audio cue IDs | IDs resolve in registry; later QC verifies physical Cocos resources/imports. |
| Presentation | gameplay copy keys, phase/restart/rack-lock flags and conflict label | Base-only flags; result/map/economy remain outside. |
| Balance | difficulty, expected first-clear seconds, protocol and tolerance | Ten entries sum to exactly 1,800 seconds. |

## Shared registries

The catalog includes all eight decoded source-layout records with hashes, four
plate archetypes with exact hole anchors, the five-color source palette,
camera/safe-area/physics/collider profiles, three English-default copy refs,
ten declared asset IDs and seven exact audio UUID mappings. A level references
these stable IDs; it never embeds a Cocos scene-node pointer or external
framework path.

The source-layout registry is evidence-preserving. `Level 1` deliberately
selects one source 3-hole plate; Levels 3–5 select disjoint layer groups as
ordered phases; Levels 9/10 explicitly select `Customs2/Customs3`. The original
eight full layouts remain available and hash-verified regardless of those
project-owned selections.

## Phase-scoped color assignment

All ten revision-2 entries declare:

```json
{
  "assignmentScope": "per-phase",
  "assignmentPolicy": "seeded-per-phase-triples-fisher-yates-reverse-hole-order",
  "streamOrder": "single-stream-configured-phase-order"
}
```

The builder creates one PRNG from `RunInput.randomSeed`. For each phase by
ascending `order`, it creates complete triples for that phase, shuffles only
that phase inventory, assigns through that phase's reverse hole traversal and
continues the same stream into the next phase. It must never shuffle the whole
level and slice colors afterward. The latter reproduces non-triple phase counts
for Level 3 seed 0 (`2/4/6/5/4`).

## Resolution algorithm

```text
validate exact RunInput keys and scalar domains
  -> lookup catalog.levels[levelIndex]
  -> verify entry.levelIndex === levelIndex and exact stable ID
  -> AJV schema validation
  -> verify catalog/source import hashes and identities
  -> resolve registries and phase layer/plate selections
  -> expand every plate + archetype hole into stable project records
  -> verify semantic invariants and seeded per-phase triple-count compatibility
  -> require later solver/legal-replay evidence before Stage 2 activation
  -> detach/freeze snapshot + digest
  -> build Cocos projections
  -> enable interaction
```

Any failure before the freeze returns `level-not-found`,
`invalid-level-config` or `level-config-integrity`; no partial scene remains.

## Semantic invariants

1. Exactly ten unique contiguous entries `0..9` / `level-01..level-10`.
2. Eight unique content-addressed source layouts resolve and match decoded
   layer/plate/hole counts.
3. Registry IDs and level-local phase/lock/tutorial IDs are unique.
4. Every selected layer/plate exists; a plate appears once per level phase
   partition; every source prefab UUID resolves to one archetype.
5. Archetype anchor count equals capacity; derived hole IDs are unique; all
   transforms/anchors are finite.
6. Phase order is contiguous and each phase has positive holes divisible by 3.
7. Palette/camera/safe-area/physics/collider/asset/audio/copy/tutorial/lock and
   QC references resolve; each phase target exists in the normalized target
   manifest and in its level QC set.
8. Rack capacities satisfy `5 + 2 = 7`; match size is 3; deterministic scan and
   compaction rules are named.
9. Rotation and timer enabled/disabled fields are internally consistent.
10. One stream is consumed in configured phase order; all 39 phase/declared-seed
    inventories have per-color counts divisible by `matchSize`.
11. The duration curve sums exactly 1,800 seconds.
12. Level 9 and 10 are explicit entries; no modulo/default/generation path.
13. Screenshots/OCR/captures/prior output are forbidden construction sources.

JSON Schema enforces closed shapes and the fixed ten-entry/duration identities.
The semantic validator enforces cross-reference, hash and expanded-geometry
relationships.

## Validation command

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
```

Expected summary: `valid: true`, AJV draft 2020-12 PASS, version
`1.0.1-gate0-approved`, status `replacement-gate-0-approved`, 10 levels, 13
phases, 8 source layouts, 1,800 expected seconds, 3 declared seeds, 39
phase-inventory checks and 1,521 semantic assertions. The known superseded
Level 3 seed-0 global-scope counts are also
reproduced as `2/4/6/5/4` so the regression cannot silently return.

## Prohibited authoring patterns

- `if missing: use levelIndex % 7 + 1`;
- clone the last loaded scene or read a previous `RunOutput`;
- parse screenshot pixels/OCR or record captured transforms as runtime data;
- let Cocos node order replace explicit layer/sibling order;
- refer to a framework checkout, absolute machine path or mutable external URL;
- accept unknown mechanic/asset/audio IDs;
- patch an active snapshot after interaction begins.

## Change/version policy

Any geometry, mechanic, capacity, timer, balance, asset or target mapping change
increments the catalog config version and affected level revision. The
per-phase assignment/reference correction was approved as catalog
`1.0.1-gate0-approved`, with every affected level at revision 2. Existing
run/replay evidence retains its prior digest. A config revision requires schema
and semantic validation, solver/replay evidence and—when player-visible—a fresh
QC preflight/Chrome comparison. Gate approval never turns a screenshot into
configuration.
