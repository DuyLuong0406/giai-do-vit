# Giải Đố Vít — Base Layer input/output boundary

## Current status

This is the proposed source-aligned boundary for Gate 0 review. It does not
claim that existing Stage 1 TypeScript is current. Stage 1 is paused and its
neutral/Base contracts must be revalidated by their stable owners only after
the developer approves the corrected Gate 0 baseline.

## Immutable RunInput

The cross-layer intent remains exactly:

```ts
interface ScrewPuzzleRunInput {
  readonly levelIndex: LevelIndex; // non-negative safe integer
  readonly randomSeed: RunSeed;    // uint32
}
```

There is no level ID, layout, geometry, target-box state, tutorial state,
duration, reward, first-clear, progression, screenshot or earlier output field.
Preparation selects an allowed index and injects a seed; Base validates both
again. Production may generate a fresh random seed outside Base.

## Derived board input

```text
RunInput.levelIndex
  -> exact candidate catalog entry
  -> approval/digest/schema/hash/count/reference validation
  -> complete source-layout expansion
  -> detached immutable full-board snapshot
```

Indices `0..9` resolve exactly `level-01..level-10`. Index 8 is the explicit
`Customs3` repeat and index 9 is the explicit `Customs4` repeat. Any other or
missing index fails before interaction. The resolver cannot execute the source
runtime repeat formula or construct a replacement from images, scene state or
previous output.

## Seeded construction

Base creates one Mulberry32 stream from `randomSeed`, builds complete triples
for the whole board, applies Fisher–Yates and assigns through reverse runtime
hole traversal. In that traversal, each color's occurrences 1, 4, 7 and so on
emit its ordered target-box queue entries. The first three entries initialize
active boxes in serialized order; the remainder drives replacement in that
same order. Same request, catalog digest and runtime version must reproduce the
same draw count, triple choices, swaps, assignments, target queue, initial box
colors and initial-state digest. Seeded determinism is a project normalization;
it preserves source palette and ordering semantics.

## Typed non-terminal errors

| Error | Required behavior |
| --- | --- |
| `invalid-input` | Reject malformed/missing/extra request data before repository access or scene mutation. |
| `level-not-found` | Reject an index with no exact explicit entry. |
| `invalid-level-config` | Reject closed-schema or semantic failure with stable invariant/path information. |
| `level-config-integrity` | Reject catalog/source digest mismatch or unresolved approved runtime resource. |
| `cancelled` | Confirmed exit after idempotent cleanup; no normal output. |
| `runtime-error` | Unexpected Base-owned fault after applicable cleanup; no normal output. |

Dismissed exit confirmation returns no value and resumes the same immutable
run.

## Factual RunOutput proposal

The eventual neutral contract must model facts from the frozen start identity
and settled terminal only. Exact type names remain Stage 1 owner work.

| Fact group | Required meaning |
| --- | --- |
| Outcome | passed because the board cleared, or failed because the temporary tray settled full; cancellation is not an outcome |
| Identity | level index/ID/revision, catalog ID/version/digest and source-layout ID/hash copied from the frozen start |
| Board counts | total, matched/removed and remaining screws; total plates/holes/triples |
| Color facts | dynamic record for the five configured colors with total/matched/remaining counts |
| Destination facts | completed target boxes, committed target-box screws and committed temporary screws |
| Settlement | zero outstanding reservations, transfers, replacement/drain work and pending terminal transaction |

Normal output must not contain a level definition, geometry, scene node,
screenshot/OCR value, next-level selection, first-clear/replay decision, `X2`,
reward, save result, progression mutation, platform handoff or route/result-screen
instruction.

## Terminal invariants

### Pass

- every configured screw is accounted for and all remaining color counts are
  nonpositive;
- no temporary or target-box reservation/transfer/replacement/drain remains;
- terminal identity matches the frozen start catalog and source-layout hashes;
- exactly one detached immutable factual result wins.

### Failure

- exactly five temporary slots are committed;
- no outstanding reservation or compatible drain can resolve them;
- configured screws remain;
- all counters conserve inventory;
- no progression, reward or routing decision is present.

### Common

- all counters are non-negative safe integers;
- global counts equal the sum of color/destination counts;
- one screw is in exactly one authoritative state;
- output is detached/frozen and terminal settles at most once.

## Ownership after Base

Gearbox Post interprets the factual result and owns victory/failure panels,
first-clear `X2`, reward handoff and navigation. Retention owns unlock and
persistence. Neither owner may rewrite the completed Base snapshot or use output
as a later level definition.
