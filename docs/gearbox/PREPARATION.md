# Giai Do Vit - Finite Preparation contract

## Purpose and ownership

Preparation owns the complete path from Gearbox entry to a validated normal
Base envelope. It owns only transient orchestration:

- the canonical ten-entry selection snapshot;
- one selected configured index and its progression eligibility;
- one run ID, one injected seed and the exact immutable Base input;
- Base invocation timing and validation of the canonical completion/envelope;
- typed stop results that guarantee Post is skipped.

It does not own level definitions, a raw unlock cursor, migration, persistence,
first-clear truth, rewards, result UI, map routing or any concrete retention
state.

## Injected dependencies

| Dependency | Preparation use | Boundary |
| --- | --- | --- |
| `LevelCatalogCapability` | Read one canonical summary and exact availability. | Identity/availability only; no geometry or generated fallback. |
| Finite progression capability | Read finite view and per-level state. | Public query only; raw cursor and migration stay private. |
| Selection input/presenter | Return bounded browse/start/close intent. | No map, badge, economy or result presentation in this baseline. |
| Run ID generator | Create one nonblank identity after eligible Start. | Not consumed for rejected selection. |
| `RunSeedSource` | Return one uint32 seed. | Base randomness never reads clock or `Math.random()`. |
| Clock | Record nonnegative start/end facts. | Timing never creates a Base outcome. |
| `ScrewPuzzleBaseLayer` | Execute the exact frozen input. | No concrete progression/platform dependency. |

Composition resolves and injects dependencies once. Preparation does not use a
runtime service locator.

## Required finite progression query

The public detached view contains exactly:

```ts
interface LevelProgressionView {
  readonly highestPlayableUnlockedLevelIndex: LevelIndex; // guaranteed 0..9
  readonly campaignStatus: 'in-progress' | 'catalog-completed';
}
```

Preparation also needs a typed per-level query whose result distinguishes:

- `locked`: Start forbidden;
- `current-first-clear`: Start allowed;
- `cleared-replayable`: Start allowed.

The actual persisted `progressionCursor` is not public. A migration may retain
raw `10`, `12`, `16` or `51`, but the query clamps the playable view to index
`9` and reports `catalog-completed`. Preparation never sees, rewrites or derives
levels from the raw value.

This query is requested from the progression owner; the local Stage 1 trace
projection is not a second neutral contract.

## Selector snapshot and browse rules

The transient snapshot contains only:

| Fact | Rule |
| --- | --- |
| entries | Exact frozen canonical catalog summary entries `0..9`. |
| selectedLevelIndex | Initializes to the finite public highest playable index. |
| displayNumber | Comes from the selected catalog entry, never `index + 1` against an unconfigured scalar. |
| levelState | Current typed progression state for that exact configured entry. |
| campaignStatus | Public finite campaign status for copy/trace only. |
| left/right enabled | True only when an adjacent canonical entry exists. |

Browsing steps through catalog entries, not arithmetic permission. With the
approved dense summary, left stops at `0` and right stops at `9`. Indices `10`
and `51` remain scalar-valid for parsing but have no selector entry and cannot
start. A malformed progression view whose reported highest index is not in the
catalog fails `invalid-progression-view` rather than clamping inside Gearbox.

## Execution algorithm

1. Begin the Preparation trace after outer busy exclusion succeeds.
2. Obtain the canonical catalog summary and finite progression view.
3. Require exact availability for the public highest playable index; initialize
   the selector from that catalog entry.
4. Apply browse inputs only when the adjacent canonical entry exists.
5. On Start, re-read exact availability and progression level state. Reject
   `not-configured` or `locked` before run ID and seed consumption.
6. Create and validate one run ID.
7. Resolve and validate one uint32 seed.
8. Call `createScrewPuzzleRunInput()` with exactly `levelIndex` and
   `randomSeed`; no catalog, definition, display, progression or route field is
   appended.
9. Record `startedAtMs`, call Base once with the same frozen input and await the
   typed result.
10. On success, call `createScrewPuzzleBaseRunCompletion()` defensively. Then
    call `createScrewPuzzleCompletedRun()` with the completion's same canonical
    output-validation context and ordered timing facts.
11. Return the five-key envelope plus the separate context to Post. No normal
    output is manufactured for an error.

## Stop/error boundaries

| Stop | Point | Required effects |
| --- | --- | --- |
| `busy` | Before Preparation | No selector/run/Base/Post data. |
| `selection-closed` | Before Start | No run ID, seed, Base or Post; host policy remains outside this contract. |
| `invalid-progression-view` | Public highest index has no exact catalog entry or view shape is invalid. | No run ID, seed, Base or Post. |
| `not-configured` | Selected scalar has no exact catalog entry. | No run ID, seed, Base or Post. |
| `locked` | Progression level state is not start-eligible. | No run ID, seed, Base or Post. |
| `invalid-run-id` / seed error | Factory/source fails. | No Base or Post. |
| Base `level-not-found`, config/integrity/input error | Base fails closed. | No envelope/Post/effect. |
| Base `cancelled` or `runtime-error` | Base returns typed error. | No output substitution/envelope/Post/effect. |
| `invalid-base-completion` | Wrapper/context/output fails exact validation. | No envelope/Post/effect. |
| `invalid-envelope` | Five-key envelope validation fails. | No Post/effect. |

For all skip-Post cases the effect vector is zero progression, save, handoff,
reward, navigation and result presentation calls. Error causes remain available
to headless diagnostics; events/timeouts never convert them to success.

## Stage 1 evidence and dependency

`PRE-CON-001/002` retain exact input/envelope and error/cancellation ownership.
`PRE-FIN-001/002/003` replace the historical high-frontier selector with the
canonical finite catalog and zero-effect boundary. The executable Phase-A trace
passes against a local consumer projection. Final acceptance waits for the
progression and neutral receipts, after which Gearbox must import the delivered
capability and rerun the same traces.
