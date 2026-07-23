# Giải Đố Vít — Base Layer input/output boundary

## Current authority

Gate 1 is approved against Stage 1 commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`, and Stage 2 Base work is open.
The frozen Base-owned contract boundary is implemented in
[`assets/app/gameplay/contracts/level-catalog.ts`](../../assets/app/gameplay/contracts/level-catalog.ts)
and the current production-facing run boundary is
[`assets/app/gameplay/GameBaseLayer.ts`](../../assets/app/gameplay/GameBaseLayer.ts).
Both the Stage 1 regression tests and current Stage 2 tests verify this
checkpoint.

Workflow approval does not rewrite catalog facts: the artifact remains
`2.0.0-gate0-candidate-source-aligned`,
`status=candidate-awaiting-gate0-approval` and `runtimeApproved=false`.
Production still fails closed without a separate runtime activation that binds
the catalog digest and project-owned resources. The named verification fixture
does not approve that activation. No player-visible production claim follows
from the headless domain checkpoint.

## Immutable `RunInput`

The accepted request is exactly:

```ts
interface ScrewPuzzleRunInput {
  readonly levelIndex: LevelIndex; // non-negative safe integer
  readonly randomSeed: RunSeed;    // uint32
}
```

`createScrewPuzzleRunInput` rejects missing, extra or malformed fields and
returns a detached frozen object. There is no level ID, layout, geometry,
target-box state, tutorial state, duration, reward, first-clear, progression,
screenshot or earlier output field. Preparation selects an allowed index and
injects a seed; production randomness is generated outside Base.

## Catalog resolution and provenance

`createLevelCatalogContract`:

1. requires the exact v2 top-level shape and candidate/runtime-false identity;
2. removes only the root `catalogDigest` member, recursively sorts object keys,
   preserves array order and hashes the canonical UTF-8 JSON through an
   injected Cocos-safe SHA-256 function;
3. requires digest
   `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`;
4. verifies exact source/configured totals, source hashes, revision 3,
   provenance, durations, null runtime paths and five Base cues; and
5. detaches and freezes all ten definitions.

Formatting, newline and object-key order changes do not alter the canonical
digest. Semantic values and array order do. Source-layout SHA-256 values remain
exact-byte evidence hashes.

`resolveLevelSnapshot` maps indices `0..9` exactly to
`level-01..level-10` / `Customs1..8,Customs3,Customs4`. Each identity carries
both source authority (`inferred-compiled-build-static`) and project proposal
facts (`source-aligned-project-candidate`, direct or explicit repeat). Any
other index returns `level-not-found` before interaction. Images, scene state,
previous output, formulas and generated defaults cannot supply a definition.

## Deterministic start facts

`createSeededRunStartFacts` uses one Mulberry32 stream from `randomSeed`,
chooses one configured color per complete triple, runs Fisher–Yates over the
whole board and assigns through reverse runtime hole order. Per-color
occurrences 1, 4, 7… emit the target-color queue; its first three values
initialize serialized boxes and the remainder is the replacement queue.

The shuffle matches the compiled-source inclusive loop: for `N = holeCount`,
indices `N - 1` through `0` each consume one draw and record one swap. The last
step is necessarily `index=0`, `swapIndex=0`, so it changes neither the
assignment sequence nor the queue, and no later construction operation reads
the stream. Consequently `trace.swapCount = holeCount` and
`trace.drawCount = tripleCount + holeCount`.

The frozen start facts contain:

- total and per-color screw inventory;
- reverse-order hole/color assignments;
- full target queue, first-three active colors and replacement remainder; and
- PRNG draw/swap counts plus canonical assignment, queue and initial-state
  digests.

The same input, catalog digest and contract version must reproduce every value.
Stage 2 solver/replay verification now proves legal play for all 30 declared
level/seed cases through public lifecycle APIs. It remains headless evidence,
not Cocos adapter, game-feel or visual proof.

## Typed errors

| Code | Required behavior |
| --- | --- |
| `invalid-input` | Reject malformed/missing/extra request data before catalog access or mutation. |
| `level-not-found` | Reject an index with no exact explicit entry. |
| `invalid-level-config` | Reject closed-shape or semantic failure with stable invariant/path information. |
| `level-config-integrity` | Reject canonical catalog or source integrity drift. |
| `cancelled` | Confirmed exit after exactly-once cleanup; no normal output. |
| `runtime-error` | Base-owned construction/output/cleanup invariant failure after applicable cleanup; no normal output. |

A dismissed exit confirmation produces no terminal value and resumes the same
immutable run. Confirmed exit is created by `createCancelledRunError` with
`reason=confirmed-exit` and `cleanup=settled-idempotent`.

## Factual `RunOutput`

The Base validator accepts only this six-group terminal object:

```ts
interface ScrewPuzzleRunOutput {
  readonly outcome:
    | { readonly kind: 'passed'; readonly reason: 'board-cleared' }
    | {
        readonly kind: 'failed';
        readonly reason: 'temporary-tray-settled-full';
      };
  readonly resolvedLevel: ResolvedLevelSnapshotIdentity;
  readonly board: ScrewPuzzleBoardFacts;
  readonly byColor: readonly ScrewPuzzleColorFacts[];
  readonly destination: ScrewPuzzleDestinationFacts;
  readonly settlement: ScrewPuzzleSettlementFacts;
}
```

| Fact group | Required meaning |
| --- | --- |
| Outcome | Board-cleared pass or settled-full-tray failure; cancellation is not an outcome. |
| Identity | Candidate/catalog identity, level/revision, source/proposal provenance, source-layout hash/counts and provisional non-terminal duration copied from the frozen start. |
| Board | Plates; total, removed, matched, temporary and remaining screws. |
| Color | Five canonical rows with total/matched/temporary/remaining conservation against seeded inventory. |
| Destination | Completed boxes, target-box commits, temporary-tray commits and remaining target queue. |
| Settlement | Zero reservations, transfers, replacements, drains and pending terminal transactions. |

`validateScrewPuzzleRunOutput` binds all facts to one verified
input/snapshot/start tuple, checks exact keys and conservation, and returns a
detached recursively frozen result.

Normal output cannot contain a level definition, geometry, scene node,
screenshot/OCR value, next-level choice, first-clear/replay decision, `X2`,
reward, save result, progression mutation, platform handoff or route/result
instruction.

## Terminal invariants

### Pass

- every configured screw is committed to a target box;
- the board, temporary tray and target queue are empty;
- completed target boxes equal the configured triple count;
- identity matches the frozen start; and
- every transaction counter is zero and all plate settlement is complete.

### Failure

- exactly five temporary slots are committed;
- configured screws remain on the board;
- no reservation, transfer, replacement, compatible drain or terminal
  transaction remains;
- no plate-settlement work remains;
- global/color/destination counters conserve inventory; and
- no progression, reward or routing decision exists.

### Error/output parity

`BaseRunCompletion` is `Result<RunOutput, BaseRunError>`. A normal completion
has only `value`; invalid input/config/integrity, cancellation and runtime
failure have only `error`. The test suite rejects an error object as output and
rejects every extra downstream-decision field.

## Ownership after Base

Gearbox Post interprets factual results and owns victory/failure presentation,
first-clear `X2`, reward handoff and navigation. Retention owns unlock and
persistence. Neither may rewrite a completed Base snapshot or use output as a
later level definition. The shared Neutral boundary remains frozen; this
checkpoint neither edits it nor claims Gearbox/retention integration.
