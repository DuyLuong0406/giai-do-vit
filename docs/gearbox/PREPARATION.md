# Preparation - selector and Challenge authorization

## Contract

Preparation owns the complete headless entry projection: selected configured
level, label binding, board-preview binding, arrow availability, state-dependent
Challenge enablement, final authorization query and immutable Base input.

It consumes the canonical catalog, `LevelProgressionCapability.getLevelState`,
run identity and seed sources, and the independent Base interface. It owns no
private progression state.

## Ephemeral selector projection

The contract trace uses one detached frozen projection with exactly these
facts:

```text
selectedLevelIndex
selectedLevelLabel.displayNumber
boardPreview.levelId
boardPreview.sourceLayoutId
stateKind
challengeEnabled
arrows.previousAvailable / arrows.nextAvailable
```

The label and preview bindings come from the exact configured catalog entry.
The state comes only from a validated same-index `getLevelState` result.
`challengeEnabled` is false only for `locked`; both `playable` and `completed`
are true. The projection is disposable presentation context, not feature-owned
campaign data.

## Browse algorithm

1. Validate the current projection and configured index.
2. Follow only an available previous or next arrow.
3. Resolve the adjacent configured catalog entry; never wrap, clamp or create
   an absent index.
4. Query and validate the new entry's exact same-index state.
5. Return a new frozen projection while leaving the prior projection unchanged.

Browse performs zero run construction and zero Base calls. The executable
trace visits exactly `0,1,2,3,4,5,6,7,8,9` and separately proves playable
index `5` browses to locked index `6` with Base count zero.

## Challenge algorithm

1. Validate the selected projection against the canonical catalog.
2. Record the attempt. If Challenge is disabled, stop with zero final query and
   zero Base calls.
3. For an enabled projection, immediately query
   `getLevelState(selectedLevelIndex)` again.
4. Validate the returned exact state shape and require its `levelIndex` to equal
   the selected index.
5. Stop before run construction for locked, typed-error, malformed,
   mismatched-state or unconfigured results.
6. For same-index `playable` or `completed`, create one run identity, one uint32
   seed and exactly `{ levelIndex, randomSeed }`.
7. Call Base exactly once.
8. Stop on Base cancellation, error or invalid successful output.
9. Create the exact five-key completed envelope only for validated factual
   output, then expose it to Post.

The final query is the authorization fact. A prior enabled projection is never
sufficient by itself.

## Stop matrix

| Condition | Final queries | Run construction | Base calls | Post entries |
| --- | ---: | ---: | ---: | ---: |
| locked projection | 0 | 0 | 0 | 0 |
| playable projection becomes locked | 1 | 0 | 0 | 0 |
| final typed error | 1 | 0 | 0 | 0 |
| malformed or mismatched final state | 1 | 0 | 0 | 0 |
| unconfigured selection | 0 or 1 | 0 | 0 | 0 |
| playable `5` remains playable | 1 | 1 | 1 | ready |
| completed `0` remains completed | 1 | 1 | 1 | ready |
| Base cancellation or error | 1 | 1 | 1 | 0 |
| invalid successful output | 1 | 1 | 1 | 0 |

## Acceptance ownership

- `PRE-CON-001`: Preparation is one of exactly two Gearbox phases.
- `PRE-CON-002`: selector data is ephemeral and an enabled Challenge requires
  a final exact same-index query before construction.
- `PRE-FIN-001`: configured browsing, including `5 -> locked 6`, calls Base
  zero times.
- `PRE-FIN-002`: locked, stale, typed-error, malformed, mismatched and
  unconfigured paths call Base zero times.
- `PRE-FIN-003`: playable `5` and completed `0` each call Base exactly once
  with the exact two-key input after the final query.
