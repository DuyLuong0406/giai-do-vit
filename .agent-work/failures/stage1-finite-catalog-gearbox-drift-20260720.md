# S1-GB-FINITE-CATALOG-DRIFT

## Finding

**Severity:** P1 contract drift
**Affected completed task:** `stage1-freeze-gearbox-contract`
**Detected after:** replacement Gate 0 approval and completed finite Base/Neutral catalog contracts

The historical Gearbox contract was frozen against an unbounded progression
frontier. Preparation initializes from `highestUnlockedLevelIndex`, preserves a
raw index `51` / display `52` edge and can reason about levels that do not exist
in the approved product catalog. Post also retains an optional first-clear
handoff that is not part of the replacement Gate 0 baseline.

That behavior is incompatible with the completed catalog contract:

- the product has exactly ten configured entries, indices `0..9`;
- `LevelIndex` is a scalar domain, so values such as `10` and `51` may be
  scalar-valid but are explicitly `not-configured`;
- Base accepts only exact catalog availability and never uses modulo, default,
  generated, screenshot or prior-output fallback;
- the current Stage 1 baseline has not approved map, economy, `+50`, hard-badge,
  reward, energy, shop or first-clear handoff behavior.

If retained, Preparation could manufacture an invalid RunInput for an absent
level and Post could perform an unapproved downstream effect. This violates the
finite ten-level contract before implementation.

## Required correction

Restart the same stable Gearbox owner under a corrective task and replace the
historical contract with exactly two finite phases:

1. **Preparation** browses only canonical catalog entries `0..9`, initializes
   from the finite public progression view, starts only a configured and
   progression-eligible level, and creates the exact two-field Base RunInput.
2. **Post** accepts only a canonical completed Base envelope. Cancellation,
   Base errors, invalid envelopes and `rack-full` failure have zero progression,
   save, handoff, reward or navigation effects. A pass invokes the finite
   progression command and required save; baseline Gearbox does not inject or
   call the historical handoff.

The corrected Gearbox task must request the public finite progression contract
from its stable owner, block until that receipt exists, then prove all finite
edges with executable headless traces. No runtime, Cocos scene, player-visible
QC, Gate 1 approval or Stage 2 work is authorized by this correction.

## Reproduction / evidence

1. Inspect `docs/gearbox/PREPARATION.md` and its raw frontier/index-51 selector
   cases.
2. Inspect `docs/gearbox/POST.md` and its optional first-clear handoff path.
3. Compare with `assets/app/contracts/level-catalog.ts`, which owns exact
   availability for the ten configured entries.
4. Compare with the completed Base task and receipt:
   `.agent-work/layers/base-layer/tasks/stage1-freeze-config-driven-base-contract.json`
   and
   `.agent-work/layers/base-layer/receipts/stage1-freeze-config-driven-base-contract-final-20260720.json`.
5. Confirm replacement Gate 0 approval in
   `docs/project/GATE-0-APPROVAL-20260720.md` and current work order in
   `docs/project/STAGE-1-PLAN.md`.

## Acceptance boundary

The historical task and receipt remain immutable evidence. The corrective task
must not rewrite them, must not edit progression-owned or Neutral-owned files,
and must not claim Gate 1 or runtime completion.
