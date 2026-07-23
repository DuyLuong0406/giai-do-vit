# Giai Do Vit - Stage 4 opening

## Objective

Implement the first production retention feature, `level-progression`, as an
independently executable and testable module. It owns player level access and
completion state without importing or mutating Base or Gearbox internals.

## Scope opened

- typed progression query and command contracts for the ten configured levels;
- private state for playable/completed access and idempotent pass recording;
- production persistence slot, schema version and migration path;
- independent success, rejection, duplicate, save/restore and migration tests;
- a headless lab that uses the same production APIs and records state/event
  traces; and
- logic-only QC artifacts (no Codex screenshots or subjective visual verdict).

## Still closed

Rewards/economy grants, other retention features, new Gearbox behavior, Base
changes, platform services, final integration, final standalone handoff and
framework-repository mutation remain out of scope. Any cross-layer need must be
reported as a request to the owning layer.

## Acceptance boundary

Stage 4 may close only when the feature proves first-level/default access,
forward unlock, replay idempotency, locked-level rejection, atomic persistence,
versioned migration and event ordering through independent tests and the lab.
The Stage 4 owner must publish a completion receipt and Review Guide, then the
orchestrator runs the logic-only QC check before requesting Gate 4.

## Handoff

Stable owner: `retention-level-progression-agent`.
Active task: `stage4-implement-level-progression-runtime`.
The owner must read the existing `docs/retention/level-progression/*` contract
docs and write only its declared retention/test scopes. Stage 5 and later
features remain unopened.
