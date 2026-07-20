# Level progression - finite public contract request

## Authority and blocking state

This feature document owns progression semantics. The canonical cross-layer
types must be delivered by `neutral-contracts-agent` in
`assets/app/contracts/level-progression.ts`; this layer does not edit that file
or create a second shipping interface. The current executable test uses a local
consumer projection only and the progression task remains blocked until the
Neutral receipt exists.

Public token remains `LEVEL_PROGRESSION`
(`giai-do-vit.level-progression`). Slot ID and version remain unchanged at
`giai-do-vit.level-progression` / `1`.

## Requested neutral query surface

```ts
interface LevelProgressionView {
  readonly highestPlayableUnlockedLevelIndex: LevelIndex; // exact 0..9
  readonly campaignStatus: 'in-progress' | 'catalog-completed';
}

type LevelProgressionLevelState =
  | { readonly kind: 'locked'; readonly levelIndex: LevelIndex }
  | { readonly kind: 'current-first-clear'; readonly levelIndex: LevelIndex }
  | { readonly kind: 'cleared-replayable'; readonly levelIndex: LevelIndex };

interface LevelProgressionCapability {
  getView(): Readonly<LevelProgressionView>;
  getLevelState(
    levelIndex: LevelIndex,
  ): Result<Readonly<LevelProgressionLevelState>, LevelProgressionQueryError>;
  recordPassedLevel(
    runId: RunId,
    levelIndex: LevelIndex,
  ): Promise<Result<RecordPassedLevelResult, LevelProgressionCommandError>>;
}
```

`getView()` contains exactly the two shown fields. `getLevelState()` accepts
only a configured index and returns typed `level-not-configured` otherwise.
Both queries are detached, frozen and side-effect free: no state mutation,
storage, event, Base call, raw cursor or ledger exposure.

Projection from private state is exact:

| Private cursor | Public highest | Status | Configured level states |
| ---: | ---: | --- | --- |
| `0..9` | same cursor | `in-progress` | lower = replayable, equal = current first clear, higher = locked |
| `>=10` | `9` | `catalog-completed` | all `0..9` = replayable |

## Requested receipts

```ts
type RecordPassedLevelReceipt =
  | {
      readonly effect: 'advanced';
      readonly firstClear: true;
      readonly runId: RunId;
      readonly levelIndex: LevelIndex; // 0..8
      readonly newlyUnlockedLevelIndex: LevelIndex; // 1..9
    }
  | {
      readonly effect: 'catalog-completed';
      readonly firstClear: true;
      readonly runId: RunId;
      readonly levelIndex: LevelIndex; // exactly 9
    }
  | {
      readonly effect: 'replay';
      readonly firstClear: false;
      readonly runId: RunId;
      readonly levelIndex: LevelIndex; // configured 0..9
    };
```

Receipts expose no previous/current raw cursor. `catalog-completed` has no
`newlyUnlockedLevelIndex`; scalar index `10` is never a receipt-created level.
`RecordPassedLevelResult` retains committed/duplicate execution,
`ownerStateChanged`, exact stored receipt and the required-save descriptor.

## Command ordering and eligibility

`recordPassedLevel()` is the only mutation command. It must validate runtime
values despite TypeScript brands and linearize overlapping calls.

1. Validate primitive `runId`, then scalar `LevelIndex`. Invalid values return
   `invalid-command` before ledger access.
2. Look up the durable ledger by valid `runId`.
3. Same run and same level returns the exact stored receipt as `duplicate`, no
   mutation, save required.
4. Same run and different level returns `idempotency-conflict` before catalog
   availability. Thus attempted `10` or `51` is still a conflict.
5. For a new run only, require exact catalog availability; otherwise return
   `level-not-configured`.
6. If cursor is `0..9` and the configured candidate is greater, return
   `level-locked`.
7. Candidate equal cursor `0..8` commits `advanced`, cursor `+1` and one ledger
   record.
8. Candidate/cursor both `9` commits `catalog-completed`, private cursor `10`
   and one ledger record.
9. A lower configured candidate, or any configured candidate with cursor
   `>=10`, commits `replay` and preserves the raw cursor.

A draft/state validation failure returns `state-error`; no partial state is
committed. New command errors contain no save descriptor.

## Required save semantics

Every committed or duplicate success carries:

```ts
save: {
  required: true,
  slotId: LEVEL_PROGRESSION_SAVE_SLOT_ID,
  reason: 'persist-command-ledger-and-frontier'
}
```

Gearbox Post calls the command before `SaveCoordinator.saveAll()` and verifies
the named slot. Command success alone is not Post success. A failed save is
retryable using the same run/envelope; the retry returns the stored receipt and
requests save again. Conflict, malformed, locked, not-configured and
legacy-policy-deferred branches require no save.

## Errors, dependencies and events

The public command error union must distinguish:

- `invalid-command` (`runId` or `levelIndex`);
- `idempotency-conflict` with original/attempted scalar indices;
- `level-not-configured`;
- `level-locked`;
- `state-error`.

Required implementation dependencies are neutral `LevelIndex`, `RunId`,
catalog availability, `FeatureState`, save binding/coordinator contracts and an
injected raw-key bootstrap adapter. A diagnostic sink is optional.

Forbidden dependencies are concrete Base/Gearbox implementations, a service
locator, selector/map/result presenters, economy/reward/wallet, energy, shop,
navigation and `FIRST_CLEAR_HANDOFF`. The historical handoff contract/value `2`
remains dormant provenance and is never injected or called.

No public progression event is defined in Stage 1. Critical completion uses the
command `Result` followed by required save; an event may never substitute for
either.
