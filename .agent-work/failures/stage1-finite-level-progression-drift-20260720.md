# S1-RET-FINITE-CATALOG-DRIFT

## Finding

**Severity:** P1 contract drift
**Affected effective task:** `stage1-revalidate-progression-after-neutral-accounting`
**Detected after:** replacement Gate 0 approval and finite Gearbox corrective Phase A

The effective historical progression contract models an unbounded unlock
frontier. Its public view exposes `highestUnlockedLevelIndex`, considers every
index at or below that frontier unlocked, advances the current frontier by
`levelIndex + 1`, preserves an initialized index `51` as display level `52`, and
has no finite campaign-completion effect. First-clearing the final approved
level would therefore manufacture index `10` as a public unlock.

The same contract proposes that a negative, non-finite or unsafe parsed legacy
`C_Screw` value falls back to `0`, installs owner state and writes the v1 slot.
That product policy was explicitly pending developer approval and is not part
of the approved replacement Gate 0 baseline.

These behaviors conflict with the completed exact catalog:

- configured product indices are exactly `0..9`;
- scalar-valid values `10`, `12`, `16` and `51` are not configured levels;
- the public playable view must never expose an absent level;
- final first clear needs a distinct finite campaign-completion fact;
- undecided negative/unsafe legacy input must fail closed without installing,
  persisting, deleting or rewriting user data.

## Required correction

Restart the same stable progression owner under a corrective task and preserve
the raw cursor only as private version-1 state. The public detached view must
contain exactly:

- `highestPlayableUnlockedLevelIndex`, guaranteed catalog-backed `0..9`; and
- `campaignStatus: 'in-progress' | 'catalog-completed'`.

The owner must distinguish:

- `advanced` only for first clears `0..8`, with a new index only in `1..9`;
- `catalog-completed` for first clear `9`, with no index `10`;
- `replay` for later configured clears;
- exact stored duplicate receipts and same-run/different-level conflicts.

Primitive run ID and scalar LevelIndex validation occurs first. Ledger duplicate
or conflict resolution occurs before availability/eligibility so an exact retry
remains stable and a conflicting attempted `10/51` cannot bypass idempotency.
Only a new command then checks catalog availability, lock and campaign state.
Every committed or duplicate success requires save; rejected commands do not.

Keep save slot version `1`: no progression runtime or persisted v1 release has
shipped in this project, so inventing version `2` would create a fictional
migration. Preserve valid raw cursors `10`, `12`, `16` and `51` unchanged while
projecting them publicly as playable index `9` plus completed campaign.

Legacy parsing retains the observed no-radix `parseInt(value) || 0` evidence:
missing, empty, nonnumeric and parsed zero resolve to `0`; every nonnegative safe
parsed value remains raw. Negative, unsafe or non-finite results return a typed
deferred-policy condition with no state install, no versioned-slot write and no
raw-key mutation/deletion until the project owner records the explicit defer.

The progression owner must route its Neutral public-contract changes and the
project-owned meta/legacy decision through separate cross-layer requests, then
block until both receipts exist.

## Reproduction / evidence

1. `assets/app/contracts/level-progression.ts` exposes the unbounded
   `highestUnlockedLevelIndex` and only `advanced|replay` effects.
2. `docs/retention/level-progression/CONTRACT.md` advances the frontier to
   `levelIndex + 1` with no catalog-final case.
3. `docs/retention/level-progression/DATA.md` installs fallback `0` and writes
   v1 after negative/unsafe legacy input even though the policy is pending.
4. `docs/retention/level-progression/ACCEPTANCE.md` explicitly preserves index
   `51` and labels the negative fallback proposed.
5. `assets/app/contracts/level-catalog.ts` proves exact availability `0..9`.
6. `.agent-work/requests/stage1-finite-level-progression-contract-20260720.json`
   records the Gearbox consumer requirement.

## Acceptance boundary

Historical tasks, receipts and `assets/app/contracts/first-clear-handoff.ts`
remain immutable provenance. The handoff is dormant and must not be injected or
called by the finite baseline. No runtime, Cocos UI, Gate 1 approval, Stage 2 or
framework mutation is authorized.
