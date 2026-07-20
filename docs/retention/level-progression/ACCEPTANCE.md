# Level progression - corrective Stage 1 acceptance

## Status and boundary

`RET-CON-001` and `RET-FIN-001..006` own the finite ten-level progression
contract. Current Phase-A docs and the private-domain trace are
**FIX_READY / BLOCK_READY** once both cross-layer requests are routed. They do
not claim a runtime feature, persistence adapter, Cocos UI, visual QC, Gate 1
or Stage 2.

## Acceptance matrix

| ID | Requirement | Current evidence/status |
| --- | --- | --- |
| `RET-CON-001` | Simple headless feature owns only private v1 cursor/ledger; slot is exactly `giai-do-vit.level-progression`, version `1`; no Base/Gearbox/platform/UI dependency. | Focused trace verifies slot/version and minimal public surface. **PASS Phase A** |
| `RET-FIN-001` | Public view contains exactly finite `highestPlayableUnlockedLevelIndex` `0..9` plus `campaignStatus`; raw cursor is absent. | Cursor `4` and high `10/12/16/51` projection traces. **PASS Phase A; Neutral receipt pending** |
| `RET-FIN-002` | Configured query returns typed locked/current-first-clear/cleared-replayable; scalar `10/51` is never a level. | Complete finite state matrix and availability rejection. **PASS Phase A; Neutral receipt pending** |
| `RET-FIN-003` | `advanced` only for `0..8`, `catalog-completed` only for first clear `9` with no index `10`, later configured clears replay, high raw cursors stay unchanged. | Advance/final/replay executable traces. **PASS Phase A** |
| `RET-FIN-004` | Order is primitive validation, exact duplicate/conflict, then new-run availability/eligibility; exact stored receipt survives reload. | Invalid primitive, attempted `10/51` conflict, duplicate and reload traces. **PASS Phase A** |
| `RET-FIN-005` | Every committed/duplicate advanced/completed/replay success requires save; rejected commands do not mutate or request save. | Success matrix and locked/not-configured zero-effect traces. **PASS Phase A; Neutral receipt pending** |
| `RET-FIN-006` | Observed safe legacy parsing is preserved; negative/unsafe/non-finite policy is deferred with no install, slot write, raw write or delete. | Legacy fixture and four-counter zero-effect traces. **PASS Phase A; Project defer receipt pending** |

## Required detailed oracles

### Finite view and state

- Cursor `0..9` projects to the same playable index and `in-progress`.
- Cursor `>=10` projects to playable `9` and `catalog-completed` without
  rewriting the private value.
- At cursor `n <= 9`: lower entries replay, `n` is current first clear, higher
  entries lock. At cursor `>=10`, all exact entries replay.
- Public objects are detached/frozen and contain no `progressionCursor`, old
  `highestUnlockedLevelIndex`, geometry, map or economy data.

### Commands and receipts

- A valid new run at frontier `0..8` appends one `advanced` record and names
  only `1..9` as newly unlocked.
- A valid new run at cursor/level `9` appends one `catalog-completed` record,
  moves only the private cursor to `10` and has no newly-unlocked field.
- A configured replay appends one record and preserves cursor, including raw
  `10/12/16/51`.
- Same valid run/level returns the stored receipt with no append; same run and
  different scalar returns conflict before availability.
- Invalid primitive data precedes ledger lookup. New `10/51` is
  `level-not-configured`; a configured future index is `level-locked`.

### Persistence and legacy

- Slot version remains `1`; no fictional v2 migration exists.
- Every committed or duplicate success identifies the exact required slot.
- `parseInt(value) || 0` fixture behavior covers missing/empty/nonnumeric/zero,
  whitespace/sign, prefix text, hexadecimal and high safe integers.
- Negative, unsafe and non-finite truthy parsed values return
  `legacy-policy-deferred` and leave all state/storage mutation counters zero.
- A valid v1 load must bypass the raw key; a safe import is complete only after
  required save. These I/O paths remain Stage 4 implementation tests.

## Verification

Run from the independent game Git root:

```powershell
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\finite-progression-contract.test.ts
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
node tools\agent-workspace.mjs validate --project . --full --json
```

Focused Phase-A expected result is `13/13`. Final progression evidence must
rerun after importing the delivered Neutral contract and project defer receipt.

## Review guide

Objective: verify a finite, idempotent v1 progression boundary that never turns
a compatibility cursor into a level. Review in this order:

1. This file: confirm acceptance state and blocked dependencies.
2. [CONTRACT.md](CONTRACT.md): confirm exact view, effects, command precedence
   and save rules requested from Neutral.
3. [DATA.md](DATA.md): confirm private cursor, v1 persistence and zero-effect
   legacy defer.
4. The focused executable trace: confirm final clear, high cursors, duplicate,
   conflict, locked/not-configured and legacy cases.
5. [GD.md](GD.md), [UI-UX.md](UI-UX.md) and [ELEMENTS.md](ELEMENTS.md): confirm
   map/result/economy/handoff remain unopened.

Critical risks are leaking the raw cursor, exposing index `10`, checking
availability before conflict, omitting duplicate save, silently normalizing a
negative legacy value or reviving the handoff. Generated context packs and
historical invalidated receipts do not need deep semantic review.

Known limitations: Neutral and Project receipts are pending; storage/runtime,
concurrency through real `FeatureState`, Lab, Cocos presentation and Chrome QC
remain later stages. No worker commit or Gate 1 approval is claimed.
