# Giải Đố Vít — Base Layer input/output boundary

## Approved Gate 0 authority and active Stage 1 boundary

The replacement Gate 0 baseline is approved and Stage 1 contract revalidation
is active. Request `stage1-config-driven-run-contract-20260720` is completed by
the Neutral owner and receipt
`stage1-replace-config-driven-neutral-run-contract-20260720` is consumed here.
The current `assets/app/contracts/base-run.ts` and neutral catalog surface now
model exact ten-level availability, frozen-start output validation, the exact
Base success wrapper and the five-key completed envelope. This document records
the Base-owned producer obligations without editing those foreign contracts.

## Immutable RunInput

The approved cross-layer intent remains exactly:

```ts
interface ScrewPuzzleRunInput {
  readonly levelIndex: LevelIndex; // non-negative safe integer
  readonly randomSeed: RunSeed;    // uint32
}
```

There is no `levelId`, layout/prefab, phase list, object transform, tutorial,
timer, difficulty, first-clear, reward, progression, route, screenshot or output
field. Preparation selects an allowed index and injects a seed; Base validates
both again.

## Derived level input

`levelIndex` is a lookup key, not permission to generate a board. Base derives
configuration only through:

```text
RunInput.levelIndex
  -> exact LevelCatalogRepository entry
  -> schema/hash/reference/semantic validation
  -> immutable ResolvedLevelDefinition snapshot
```

For this catalog:

- index `0..9` resolves exactly `level-01..level-10`;
- index 8 is the explicit Level 9 entry referencing `Customs2`;
- index 9 is the explicit Level 10 entry referencing `Customs3`;
- any other/missing index fails `level-not-found` before interaction;
- no source modulo repeat, default layout, screenshot parser, scene clone or
  prior `RunOutput` is allowed.

The snapshot is Base-private immutable run input derived before construction.
It is not appended to the cross-layer RunInput and is not returned as output.

Catalog identity uses `giai-do-vit.base-levels`,
`1.0.1-gate0-approved`, `replacement-gate-0-approved`, and a lowercase SHA-256
digest over the exact trusted packaged catalog-manifest bytes. That manifest
binds one expected algorithm/digest to every exact `0..9`/`level-01..level-10`
entry; its catalog digest is carried beside rather than inside the manifest.
Independently, the source byte sequence for each actual digest is the complete
raw content returned for one project-owned packaged level-definition resource
at its packaged path. The outer adapter hashes each sequence before parsing,
without newline normalization or JSON reserialization, and passes the exact
ordered actual-digest records using
`sha256-exact-packaged-level-definition-bytes-v1`. Base compares every expected
manifest digest with its independently computed actual resource digest before
copying it onto the frozen catalog-entry and resolved-snapshot identities; any
mutation/newline mismatch is `level-config-integrity` before interaction. The
manifest and level resources are separate, so no digest is self-referential.
The current monolithic
`level-catalog.proposed.json` remains Stage 0 authoring evidence, not fabricated
production per-level resources. An active run retains both digests even if a
future catalog is loaded.

## Deterministic seed

Base creates one `mulberry32-v1` stream from `randomSeed`. It iterates phases in
configured order without resetting the stream. For each phase it creates a
separate complete-triple inventory, Fisher–Yates shuffles only that inventory
and assigns through that phase's reverse hole traversal before continuing the
same stream. It never reads clock, storage, portal state or `Math.random()` for
gameplay. Same input + catalog digest + runtime version must yield the same
resolved IDs, per-phase draw/color/swap/assignment trace and initial state
digest.

A global level inventory followed by phase slicing is invalid: it can leave a
phase with per-color counts not divisible by `matchSize`. The Stage 0 validator
checks the declared three-seed set for triple-count compatibility only; Stage 2
still owns solver/legal-replay proof under coverage, locks and rack capacity.

## Frozen-start validation bridge

Before interaction, Base calls
`createRunOutputValidationContextFromSnapshot()` with exactly three authorities:

1. a catalog returned by Base's verified `createLevelCatalogContract()`;
2. the resolved immutable Base snapshot identity; and
3. seeded run-start facts copied from that snapshot after deterministic
   construction: positive `phaseCount` plus the dense configured-order palette
   inventory and totals.

The Base catalog factory reuses Neutral's catalog constants, digest brands and
canonical summary factory. The bridge compares all nine cross-layer identity
fields—level index/ID/revision, catalog ID/version/algorithm/digest and level
definition algorithm/digest—then asks Neutral to canonicalize the context. The
private lifecycle status is checked but does not cross the boundary. Structural
catalog clones, identity drift, invalid phase/palette facts and all hidden,
symbol or foreign keys fail as typed `invalid-level-config` before interaction;
Neutral context errors are wrapped as the Base error with invariant, path and
cause rather than leaking a second error code.

The canonical context contains exactly `resolvedLevel`, `phaseCount` and
`paletteInventory`. It is neither `RunInput` nor `RunOutput`; it contains no
definition, geometry, mechanic, seed, reward, progression or route data. Palette
totals are copied from the frozen seeded start state, never inferred from a
terminal. Focused evidence fixes Level 1 seed 0 at ordered totals
`0/3/0/0/0`, and Level 3 seed 0 at two phases, 57 screws and ordered totals
`15/24/12/6/0` for yellow/green/pink/orange/brown.

## Typed non-terminal errors and game-local extension

| Error | Required behavior |
| --- | --- |
| `invalid-input` | Reject malformed/extra input before repository access or scene mutation. |
| `level-not-found` | Reject an index with no exact explicit entry; do not repeat/generate. |
| `invalid-level-config` | Reject schema/semantic failure with stable invariant/path. |
| `level-config-integrity` | Reject missing/hash-mismatched evidence/import or unresolved packaged reference. |
| `cancelled` | Confirmed exit after cleanup; no normal output. |
| `runtime-error` | Unexpected Base-owned fault after applicable idempotent cleanup; no normal output. |

The Neutral game-local `BaseRunError` extends the pinned game-kit union with the
three catalog/config members. The Base-owned catalog contract aliases those
Neutral error interfaces and keeps `ScrewPuzzleBaseRunError = BaseRunError`;
it does not redeclare a second structural error authority. This remains a
game-local compatibility boundary, not a game-kit/framework mutation.

Dismissed exit confirmation returns no value and resumes the same run. An
enabled display timer reaching zero also returns no value and does not end play.

## Factual RunOutput requirements

The current Neutral contract freezes an exact, detached type satisfying these
facts. Optional action, rotation and lock counters do not belong in normal
output; later diagnostics may carry them in a detached Base trace.

| Fact | Meaning |
| --- | --- |
| `outcome` | exactly `passed/all-phases-cleared` or `failed/rack-full`; cancellation is not an outcome |
| resolved identity | the exact nine-field identity copied from the canonical frozen-start context, including both digest algorithms and digests |
| phase facts | `phaseCount` and `completedPhaseCount` |
| global screw facts | `totalScrewCount`, `matchedScrewCount`, `rackCommittedScrewCount`, `remainingScrewCount` and `removedScrewCount` |
| dynamic palette facts | one readonly `byPalette` record for every configured palette ID, with total/matched/rack-committed/remaining counts; no fixed five-property object |
| terminal settlement | zero outstanding reservations, active transfers and pending match/removal transactions |

The following are forbidden:

- `LevelDefinition`, phase geometry, transforms, asset records or catalog configuration beyond the required resolved identity;
- screenshot/OCR/captured-scene values;
- next-level selection or generated layout;
- first-clear/replay/unlock decisions;
- `+50`, coin/wallet/energy/shop/reward grants;
- save result, platform handoff or navigation/result-screen instruction.

The catalog availability summary is a separate readonly neutral query surface.
The Base repository and `LevelDefinition` remain private. Neither the catalog,
its entry list nor its configuration is `RunInput` or `RunOutput`.

On a successful normal terminal, Base must call
`createScrewPuzzleBaseRunCompletion()` and return the exact frozen two-key
`{ output, outputValidationContext }` value. Preparation then passes that same
canonical context explicitly to `createScrewPuzzleCompletedRun()`. The completed
run remains exactly `runId`, `input`, `output`, `startedAtMs`, `endedAtMs`;
the context is never embedded in the five-key envelope. Foreign or geometry
fields fail exact-shape validation at both boundaries.

## Terminal invariants

### Pass

- every configured phase is complete;
- `completedPhaseCount === phaseCount`;
- `matchedScrewCount === totalScrewCount` and `removedScrewCount === totalScrewCount`;
- playable rack is empty;
- remaining count is zero;
- zero active transfers/reservations/triple removals;
- result identity/digest matches the frozen start snapshot.

### Failure

- `rackCommittedScrewCount === 5` and every rack count in `byPalette` is less
  than three, proving no committed triple is pending;
- `completedPhaseCount < phaseCount`, proving a fully completed run cannot be
  reported as rack-full failure;
- `remainingScrewCount > 0`;
- zero active transfers/reservations;
- no progression/reward/route decision is present.

### Common

- all counters are non-negative safe integers;
- `totalScrewCount === matchedScrewCount + rackCommittedScrewCount + remainingScrewCount`;
- `removedScrewCount === matchedScrewCount + rackCommittedScrewCount`;
- each `byPalette` row and the sum of its rows agree exactly with the global
  counters; palette IDs equal the configured palette set with no missing,
  duplicate or extra ID;
- every palette's total and matched counts are divisible by three; its
  remaining and rack-committed counts need not be;
- completed phase count is within `0..phaseCount`;
- one terminal snapshot wins at most once and is detached/frozen before return.

## Lifecycle matrix

| Boundary | Base result | Downstream rule |
| --- | --- | --- |
| valid input/config | interactive run | no output yet |
| missing/invalid/integrity-failed config | typed config error | no scene, envelope or Post |
| final phase settled | factual pass | Preparation may form a run envelope; Post decides progression/result |
| rack full settled | factual failure | Post may present failure; no automatic progression/reward |
| exit dismissed | same run resumes | no result/envelope |
| exit confirmed | typed `cancelled` | no output/envelope/Post |
| runtime fault | typed `runtime-error` | cleanup; no false output |
| display timer reaches zero | run remains active | no timeout output |

## Consumed replacement Stage 1 surface

The completed Neutral replacement removes these invalidated assumptions without
aliases:

- `AUTHORED_LAYOUT_IDS` limited to `Customs1..8` as the only output identity;
- modulo layout derivation for indices above 7;
- `completedTargetBoxCount`, fixed five-property remaining colors and source
  target-box/temporary-tray accounting as the output shape;
- failure reason `temporary-tray-full` rather than the proposed unified rack;
- no configured identity, phase or dynamic-palette binding for factual output.

The two-field input, deterministic seed, typed cancellation boundary, settled
factual output principle and Base independence remain valid. Base executable
evidence now consumes the canonical context and wrapper, rejects identity/phase/
palette drift and is ready for independent Stage 1 audit. Gate 1, Stage 2,
runtime, solver and player-visible QC remain unopened.
