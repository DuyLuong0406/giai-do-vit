# Giai Do Vit - Finite Gearbox data

## Ownership

Gearbox owns transient orchestration values only. It has no save slot and keeps
no persistent frontier, command ledger, catalog definition, Base board,
currency, energy, shop, map or platform state.

Canonical types remain with their owners:

- `level-catalog.ts`: catalog identity and exact availability;
- `base-run.ts`: immutable input, canonical Base completion, factual output,
  frozen-start context and completed envelope;
- the pending finite `level-progression.ts`: public view, per-level state,
  command result/receipt and save requirement;
- pinned game-kit: Gearbox two-phase lifecycle and `SaveCoordinator` report.

The historical first-clear handoff contract is not active Gearbox data. Its
literal `2` is not a reward amount and is neither read nor copied by the finite
flow.

## Per-execution values

| Value | Lifetime | Meaning | Forbidden content |
| --- | --- | --- | --- |
| `RunContext` | One outer execution | Entry source/timestamp for diagnostics. | Gameplay seed, raw progression cursor or feature state. |
| `FiniteSelectionSnapshot` | One Preparation selector session | Canonical entries, selected entry, finite campaign status and typed level state. | Unconfigured scalar, geometry, map node, reward or mutable owner state. |
| `ScrewPuzzleRunInput` | One Base call | Exact frozen `{ levelIndex, randomSeed }`. | Catalog/definition, display, progression, reward, route. |
| `ScrewPuzzleBaseRunCompletion` | Base return boundary | Exact `{ output, outputValidationContext }`. | Foreign fields or mutable wrapper. |
| `CompletedRunBundle` | Preparation success through Post/retry | Exact five-key envelope plus the same separate canonical context. | Context embedded in envelope, save/result/route fields. |
| `GearboxTrace` | One phase attempt | Ordered immutable observations and call counts. | Authoritative feature state or success inferred from events. |
| `HeadlessPostResult` | Successful Post return | Rack-full/no-effects or pass effect/execution after accepted save. | Reward grant, map route, result UI or private progression data. |

## Finite selection snapshot

The requested shape is a detached immutable projection:

```ts
interface FiniteSelectionSnapshot {
  readonly entries: readonly LevelCatalogEntrySummary[]; // exact 0..9
  readonly selectedLevelIndex: LevelIndex;                // one available entry
  readonly displayNumber: number;                         // from catalog entry
  readonly levelState:
    | 'locked'
    | 'current-first-clear'
    | 'cleared-replayable';
  readonly campaignStatus: 'in-progress' | 'catalog-completed';
  readonly leftEnabled: boolean;
  readonly rightEnabled: boolean;
}
```

The public progression view contributes only
`highestPlayableUnlockedLevelIndex` and `campaignStatus`. Raw
`progressionCursor` is private and may preserve legacy values above `9` without
manufacturing an entry. Gearbox validates the public highest index against the
canonical catalog and fails closed if it is unavailable.

The snapshot is replaced after an accepted browse action and never passed to
Base or persistence.

## Completed-run bundle

Preparation retains this internal pair for Post:

```text
{
  run: ScrewPuzzleCompletedRun,                         // exact five keys
  outputValidationContext: Canonical...ValidationContext // separate
}
```

The context is produced before Base interaction from trusted catalog/snapshot
facts and returns inside the canonical Base completion. It is used only to
revalidate output and envelope; it is not serialized as player/profile data.

Cancellation, config/integrity/input errors, runtime errors and invalid
completions never produce the bundle.

## Requested finite progression surface

Gearbox requires the neutral capability to expose behavior equivalent to:

```ts
getView(): {
  highestPlayableUnlockedLevelIndex: LevelIndex; // catalog-backed 0..9
  campaignStatus: 'in-progress' | 'catalog-completed';
}
getLevelState(levelIndex):
  | 'locked'
  | 'current-first-clear'
  | 'cleared-replayable';
recordPassedLevel(runId, levelIndex): Promise<Result<...>>;
```

The command success contains `execution: committed|duplicate`, the exact stored
receipt effect `advanced|catalog-completed|replay`, and a required save marker
for slot `giai-do-vit.level-progression`. An `advanced` receipt may name only
`1..9`; `catalog-completed` contains no newly unlocked index. The feature owns
all mutation, cursor interpretation, ledger and error precedence.

The local declarations in the Phase-A trace test are temporary consumer
expectations, not production authority. Final Gearbox evidence must import the
neutral contract delivered through the cross-layer receipt.

## Ordered trace

Minimum Preparation steps:

1. `preparation/started`
2. catalog summary/view read and validated
3. selector initialized/browsed
4. exact availability checked
5. progression level state checked
6. run ID and seed created only after eligibility
7. exact input created
8. Base started
9. Base completed or typed error
10. exact completion/envelope validated when normal

Minimum Post steps:

1. `post/started`
2. envelope validated or rejected
3. factual rack-full or pass branch
4. progression command started/result for pass only
5. required save started/result for command success only
6. headless completion

Each trace record is immutable and may carry attempt, sequence, run ID and
detached factual detail. No trace/event acknowledgement is an owner command or
save proof.

## Effect counters and retry identity

The Stage 1 harness records exact counts for progression, save, handoff, reward,
navigation and result presentation. The latter four remain zero in every
baseline scenario. Rack-full and every invalid/skip-Post path have all six zero.

For Post retry, `runId`, input, output, timing and validation context remain
stable. Duplicate owner success still requests save. Retrying Post never reruns
Base or creates a new run identity.

## Persistence exclusion

Gearbox does not persist selector state or command results. It only verifies a
`SaveCoordinator` report for the owner-required progression slot. Private
cursor/ledger state and legacy migration belong exclusively to progression.
