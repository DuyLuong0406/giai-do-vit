# Level progression - session contract design

## Classification and current phase

- Feature ID: `level-progression`.
- Classification: `simple` retention feature.
- Presentation mode: `headless` for Stage 1 contract evidence.
- Active task:
  `stage1-refreeze-session-level-progression-from-selector-evidence`.

This feature owns only one explicitly injected session progression state for
the exact configured catalog indices `0..9`. It is independently executable
without a concrete Base Layer or Gearbox. The current task defines a contract
model and executable traces; it does not implement a production runtime.

## Player meaning

An in-progress fixture names exactly one configured current playable index.
For current index `n`:

- configured indices below `n` are `completed` and replayable;
- configured index `n` is `playable`;
- configured indices above `n` are `locked`.

A catalog-completed fixture classifies every configured index `0..9` as
`completed` and replayable. Completion never creates index `10`.

The accepted command transitions are:

1. passing the current playable index `0..8` completes it and makes exactly the
   next configured index playable;
2. passing current playable index `9` completes the finite catalog;
3. passing an already completed index returns `replay` and does not advance;
4. a locked, invalid or unconfigured command returns a typed error without
   mutating session state; and
5. overlapping commands are linearized, so two passes for the same current
   level produce one `advanced` or `catalog-completed` effect followed by a
   `replay`, never two advances.

`runId` is copied into the receipt for correlation only. It is not a durable
deduplication key and the feature owns no command ledger.

## Lifecycle in this Stage 1 model

### Entry

The caller must supply one exact fixture:

```ts
type SessionLevelProgressionState =
  | {
      kind: 'in-progress';
      currentPlayableLevelIndex: ConfiguredLevelIndex;
    }
  | {
      kind: 'catalog-completed';
    };
```

There is deliberately no optional argument and no production default. The
fixture is validated against the injected canonical catalog and copied into
private immutable state before the capability is exposed.

### Query

`getLevelState(levelIndex)` is side-effect free. It validates exact catalog
availability, projects `locked | playable | completed`, and returns only the
detached frozen Neutral state shape.

### Passed-level command

`recordPassedLevel(runId, levelIndex)` validates both positional values and
exact catalog availability, then evaluates and commits one serialized session
transition. It returns the canonical Neutral receipt
`advanced | catalog-completed | replay` or a typed error.

Gearbox Post is the future authorized caller, but this feature contract does
not import or execute Gearbox or Base. Canonical-pass validation remains
Gearbox-owned.

## Ownership and exclusions

This feature owns:

- its private session-state union;
- exact state projection for configured indices;
- serialized session transitions; and
- the concrete implementation of the accepted Neutral capability in the
  headless contract trace.

It does not own or approve:

- a production initial/default state;
- persistence, reload durability, save coordination, slot, schema or version;
- migration, legacy `C_Screw`, raw cursors or a command ledger;
- durable idempotency or run history;
- reward eligibility, economy, wallet or `X2` grant behavior;
- selector UI, browsing, Challenge behavior, result UI or navigation;
- Base gameplay, a concrete Gearbox, Cocos runtime, Lab or production assets.

The visible `X2` panel remains a Gearbox presentation fact only. This feature
has no reward API and emits no event in Stage 1.

## Acceptance authority

[`ACCEPTANCE.md`](ACCEPTANCE.md) owns `RET-SESSION-001..008`. Passing those
headless traces makes this owner output `FIX_READY` for orchestrator review; it
does not approve Gate 1, Stage 2, persistence or runtime implementation.
