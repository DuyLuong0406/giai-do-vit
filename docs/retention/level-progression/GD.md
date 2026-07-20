# Level progression - finite ten-level game design

## Classification and current phase

- Feature ID: `level-progression`.
- Classification: `simple` retention feature.
- Current presentation mode: `headless` for corrective Stage 1 contract work.
- Active task: `stage1-replace-finite-level-progression-contract`.

This feature remembers campaign progress for the exact configured catalog
`level-01..level-10` (indices `0..9`). It is permanent and non-expiring. The
current task freezes domain semantics and executable traces only; it creates no
Cocos nodes, map, result screen or runtime feature implementation.

## Player rules

1. A fresh compatible profile starts with raw private `progressionCursor = 0`.
2. The public view exposes only the highest playable configured index and
   whether the finite campaign is still in progress or completed.
3. While the cursor is `0..9`, lower configured indices are replayable, the
   cursor index is the current first-clear level, and higher configured indices
   are locked.
4. First-clearing an index `0..8` advances exactly once and unlocks only the
   next configured index `1..9`.
5. First-clearing index `9` records `catalog-completed`; it never creates or
   unlocks scalar index `10`.
6. After completion, every configured index `0..9` is replayable and no new
   first-clear exists.
7. Only a canonical passed Base envelope may cause Gearbox Post to call
   `recordPassedLevel(runId, levelIndex)`. Base failure, cancellation, config
   error or invalid envelope has zero progression effects.
8. The command receipt is the authoritative `advanced`,
   `catalog-completed` or `replay` fact. A pre-run query is only a start-state
   fact.
9. Every committed command and exact duplicate success requires the named
   progression save. A rejected command requires no save.

## Finite view versus private compatibility cursor

The raw `progressionCursor` is private persistence compatibility data. Valid
raw values `10`, `12`, `16`, `51` and other non-negative safe integers are
preserved rather than rewritten. They all project to the same finite public
view:

```text
highestPlayableUnlockedLevelIndex = 9
campaignStatus = catalog-completed
```

Neither Gearbox nor UI can read the raw cursor or interpret it as a level.
Scalar-valid indices `10` and `51` remain `not-configured` in the Base catalog.
The historical display-level-52 behavior is preserved only as reference
evidence, not as an approved product level.

## Lifecycle

### Entry

The feature initializes from versioned slot
`giai-do-vit.level-progression`, version `1`. A valid slot wins and the raw
legacy key is not read. When no valid v1 state exists, the bootstrap adapter may
evaluate `C_Screw` under [DATA.md](DATA.md).

Observed `parseInt(value) || 0` compatibility is retained for missing, empty,
nonnumeric, zero and non-negative safe values. Negative, unsafe or non-finite
results return typed `legacy-policy-deferred`; they install no owner state,
write no v1 slot and never alter/delete the raw key. The project owner must
record this explicit defer before the progression task can finish.

### Progression

Post calls the command only for a passed configured run. A new success commits
one immutable receipt plus one durable ledger record atomically. An exact retry
returns that stored receipt without a second mutation. Same-run/different-level
reuse is a conflict even when the attempted scalar is unconfigured.

### Return

After the command and required save succeed, Gearbox may continue its headless
baseline flow. Map routing, hard badges, `Epic!`, emoji/rays, `+50`, wallet,
energy, shop and result presentation are deferred project concerns, not
progression behavior.

## Ownership and independent operation

The feature owns only:

- private v1 cursor/ledger state and validation;
- finite readonly query projection;
- idempotent passed-level command and receipts;
- save binding and safe legacy-bootstrap boundary.

It never owns puzzle/config data, Base output, selection orchestration,
SaveCoordinator ordering, concrete UI, navigation, reward/economy, energy,
shop, platform services or the dormant first-clear handoff. It remains testable
with the neutral catalog/types and fake persistence, with no concrete Base or
Gearbox implementation.

## Acceptance authority

`RET-CON-001` and `RET-FIN-001..006` in [ACCEPTANCE.md](ACCEPTANCE.md) own the
finite contract. Phase-A traces are executable now. Final Stage 1 completion is
blocked on a Neutral public-contract receipt and a Project defer/learning
receipt. Gate 1, Stage 2 and runtime remain closed.
