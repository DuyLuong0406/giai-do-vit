# Giải Đố Vít — Base Layer input/output boundary

## Replacement Gate 0 authority

The exact Stage 1 TypeScript surface under `assets/app/contracts/base-run.ts`
is preserved historical evidence from an unapproved Gate 1 proposal. It assumes
source modulo layout derivation, source target boxes and a five-slot temporary
tray. The reopened target-first catalog uses exact lookup, a unified rack and
optional phases/rotation/locks. The neutral-contract owner must therefore
revalidate the executable surface after replacement Gate 0 approval.

This document states the Base-owned semantic requirement without editing that
foreign contract.

## Immutable RunInput

The proposed request remains exactly:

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

## Typed non-terminal errors

| Error | Required behavior |
| --- | --- |
| `invalid-input` | Reject malformed/extra input before repository access or scene mutation. |
| `level-not-found` | Reject an index with no exact explicit entry; do not repeat/generate. |
| `invalid-level-config` | Reject schema/semantic failure with stable invariant/path. |
| `level-config-integrity` | Reject missing/hash-mismatched evidence/import or unresolved packaged reference. |
| `cancelled` | Confirmed exit after cleanup; no normal output. |
| `runtime-error` | Unexpected Base-owned fault after applicable idempotent cleanup; no normal output. |

Dismissed exit confirmation returns no value and resumes the same run. An
enabled display timer reaching zero also returns no value and does not end play.

## Factual RunOutput requirements

Stage 1 must select and freeze an exact neutral type satisfying these facts:

| Fact | Meaning |
| --- | --- |
| `outcome` | settled `passed/all-phases-cleared` or `failed/rack-full`; cancellation is not an outcome |
| resolved identity | stable `levelId`, level revision and catalog/config digest actually executed |
| phase facts | total and completed phase counts |
| screw facts | configured total, removed/matched and remaining counts by configured palette |
| rack facts | settled playable committed count; zero pending reservations/transfers at terminal |
| mechanic facts | optional accepted action/rotation/lock completion counts only when needed for verification |

The exact field names and whether diagnostic counts belong in the normal output
or a detached trace are Stage 1 neutral-owner decisions. Regardless of shape,
the following are forbidden:

- `LevelDefinition`, phase geometry, transforms, asset records or catalog data;
- screenshot/OCR/captured-scene values;
- next-level selection or generated layout;
- first-clear/replay/unlock decisions;
- `+50`, coin/wallet/energy/shop/reward grants;
- save result, platform handoff or navigation/result-screen instruction.

## Terminal invariants

### Pass

- every configured phase is complete;
- every configured screw is matched/removed;
- playable rack is empty;
- zero active transfers/reservations/triple removals;
- result identity/digest matches the frozen start snapshot.

### Failure

- exactly five playable rack positions are committed;
- no pending matching triple can remove them;
- at least one configured screw remains;
- zero active transfers/reservations;
- no progression/reward/route decision is present.

### Common

- total/remaining/removed counters are non-negative integers and conserve every
  configured screw exactly once;
- matched removal counts are divisible by three;
- completed phase count is within `0..phaseCount`;
- one terminal snapshot wins at most once and is detached/frozen before return.

## Lifecycle matrix

| Boundary | Base result | Downstream rule |
| --- | --- | --- |
| valid input/config | interactive run | no output yet |
| missing/invalid config | typed config error | no scene, envelope or Post |
| final phase settled | factual pass | Preparation may form a run envelope; Post decides progression/result |
| rack full settled | factual failure | Post may present failure; no automatic progression/reward |
| exit dismissed | same run resumes | no result/envelope |
| exit confirmed | typed `cancelled` | no output/envelope/Post |
| runtime fault | typed `runtime-error` | cleanup; no false output |
| display timer reaches zero | run remains active | no timeout output |

## Revalidation impact on preserved Stage 1 surface

The following old assumptions cannot be reused without neutral-owner review:

- `AUTHORED_LAYOUT_IDS` limited to `Customs1..8` as the only output identity;
- modulo layout derivation for indices above 7;
- `completedTargetBoxCount`, source five-slot tray accounting and source color
  remaining semantics as the exact new output shape;
- failure reason `temporary-tray-full` rather than the proposed unified rack;
- no phase/rotation/lock factual verification surface.

The two-field input, deterministic seed, typed cancellation/error boundary,
settled factual output principle and Base independence remain valid design
intent. No Stage 1 implementation opens until replacement Gate 0 is approved
and the neutral owner completes revalidation.
