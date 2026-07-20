# Giai Do Vit - Finite Gearbox flow

## Corrective Stage 1 status

This document replaces the invalidated unbounded `0..50/51` Gearbox proposal.
The active product catalog contains exactly ten canonical entries, indices
`0..9`. This is a headless Stage 1 contract and executable trace oracle; it is
not a Stage 3 implementation, result screen, map, Cocos runtime or Gate 1 PASS.

The Base boundary is frozen in
[INPUT-OUTPUT.md](../base-layer/INPUT-OUTPUT.md), and the catalog/run factories
live in the neutral contracts. The finite progression capability is still a
cross-layer dependency. Gearbox remains blocked after this Phase-A draft until
the progression owner supplies and the neutral owner publishes that current
contract.

## Exactly two phases

Gearbox has exactly these phases:

1. **Preparation** reads canonical catalog availability and the finite public
   progression view, performs bounded selection, creates the exact immutable
   `{ levelIndex, randomSeed }`, invokes Base and validates a normal completion.
2. **Post** revalidates the exact completed envelope. A factual pass calls the
   finite progression command and then the required save. Every other path has
   the explicitly declared zero-effect or error result.

Busy rejection, Base execution, persistence and application routing are
boundaries around those phases. They are not additional Gearbox phases.

## Canonical finite Preparation flow

1. Reject a concurrent Gearbox execution before creating Preparation data.
2. Read the canonical `LevelCatalogSummary`; its exact entries are the only
   browsable candidates and are ordered `0..9` / `level-01..level-10`.
3. Read the progression view. Its public fields are only
   `highestPlayableUnlockedLevelIndex` and `campaignStatus`. The highest
   playable index must itself be catalog-available; raw persisted cursors such
   as `10`, `12`, `16` or `51` never cross this query boundary.
4. Initialize selection at `highestPlayableUnlockedLevelIndex`. Left/right may
   move only to an adjacent entry already present in the canonical summary.
   Thus left stops at `0`, right stops at `9`, and scalar-valid indices `10` or
   `51` remain `not-configured` rather than hidden levels.
5. Start only when the catalog says `available` and progression reports the
   level state as `current-first-clear` or `cleared-replayable`. `locked` and
   unconfigured selections are rejected before run ID, seed or Base work.
6. Create one validated run ID and one injected uint32 seed. Construct the exact
   two-field input and call Base with that frozen value unchanged.
7. Base success must be the canonical two-key
   `{ output, outputValidationContext }` completion. Preparation validates the
   output again with the same context and creates the exact five-key envelope.
   The validation context remains beside the envelope; it is never embedded in
   `RunInput`, `RunOutput` or the envelope.
8. Return a completed-run bundle to Post only for a normal canonical
   `passed/all-phases-cleared` or `failed/rack-full` output.

`level-not-found`, `invalid-level-config`, `level-config-integrity`, malformed
input, confirmed cancellation, Base runtime failure, invalid completion and
invalid envelope all skip Post. No failed output is fabricated for an error.

## Finite Post flow

### Invalid, cancelled or Base-error path

These paths never produce a completed envelope, so Post is not entered. The
effect vector is exactly zero progression commands, saves, handoffs, rewards,
navigation actions and result presentations.

### Factual rack-full path

Post revalidates the envelope, records the factual `rack-full` branch and
completes headlessly. It performs zero progression commands and zero saves. It
also performs zero handoff, reward, map/navigation and result-UI work. Failure
presentation/routing may be proposed later only through separately approved
player-visible scope.

### Factual pass path

1. Revalidate the exact envelope against the same canonical frozen-start
   context.
2. Call the finite `recordPassedLevel(runId, levelIndex)` command exactly once
   for this Post attempt.
3. Treat a command error as critical. Do not save or perform any later effect.
4. For every successful `committed` or `duplicate` result, call the required
   `SaveCoordinator` path and verify the named progression slot succeeded.
5. Treat save failure as critical and retain the same envelope/run ID for a
   safe Post retry. The duplicate owner receipt still requires save.
6. Complete headlessly after accepted save. Do not call the dormant historical
   first-clear handoff and do not grant or present reward, coin, energy, shop,
   map, hard-badge or celebration behavior.

The authoritative receipt effect is finite:

- `advanced` is possible only when clearing index `0..8` first time and may
  name one newly playable index `1..9`;
- `catalog-completed` is the first clear of index `9`, names no index `10`, and
  leaves the public highest playable entry at `9`;
- `replay` changes no unlock frontier;
- `duplicate` returns the original stored receipt and still requires save;
- same run ID with another attempted index is a conflict owned by progression.

## Ordered trace matrix

| Input/result | Preparation | Post | Required effects |
| --- | --- | --- | --- |
| Unconfigured scalar `10`/`51` | Reject before run identity | Not entered | All zero |
| Catalog-available but `locked` | Reject before run identity | Not entered | All zero |
| Base config/integrity error | Return typed Preparation failure | Not entered | All zero |
| Confirmed cancellation/runtime error | Return typed Preparation failure | Not entered | All zero |
| Invalid Base completion/envelope | Fail closed with nested cause | Not entered | All zero |
| Canonical `rack-full` | Create exact envelope | Validate and finish headlessly | All zero |
| Canonical pass + command error | Create exact envelope | Stop at command error | One command; no save/later effects |
| Canonical pass + command success + save failure | Create exact envelope | Stop at save failure | One command, one save; no later effects |
| Canonical pass + accepted save | Create exact envelope | Finish headlessly | One command, one required save only |

## Phase-A evidence and block

[`finite-contract-traces.test.ts`](../../test/gearbox/stage1/finite-contract-traces.test.ts)
uses the production neutral catalog/input/output/envelope factories and
Gearbox-owned fakes to prove the bounded selector, exact input/envelope,
zero-effect paths, final catalog completion and command-before-save ordering.
Its local finite progression projection is a consumer expectation only. It must
be removed in favor of the current neutral capability after the progression
receipt is delivered. Until then this corrective task is **BLOCK_READY**, not
complete.
