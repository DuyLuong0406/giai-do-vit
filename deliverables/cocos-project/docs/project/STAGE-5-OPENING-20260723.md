# Giai Do Vit - Stage 5 opening

## Objective

Integrate the approved `level-progression` feature into the two-phase Gearbox
and Cocos runtime one vertical slice at a time while preserving Base Layer
retention-free boundaries and feature-owned state.

## Scope opened

- Replace Gearbox progression mocks with the typed progression query and
  command capabilities.
- Prove Preparation reads playable/completed state and produces the expected
  immutable `RunInput`.
- Prove Post records a factual Base result through an idempotent progression
  command, persists it, and exposes post-commit events.
- Add save/reload, duplicate-run, missing-feature and command-failure scenarios
  to the integration lab and tests.
- Keep the selected project QC mode **logic-only**: objective logic, runtime
  and build evidence only; no Codex screenshots or subjective visual verdict.

## Still closed

Rewards/economy, additional retention features, Base-domain changes, new
Gearbox phases, platform services, final standalone packaging and framework
repository mutation remain closed. Visual polish and developer visual review
may be performed separately, but cannot be represented as logic-only QC.

## Acceptance boundary

Stage 5 can close only when the real progression capability is wired through
Preparation and Post, Base remains retention-free, state survives save/reload,
duplicate processing is idempotent, feature absence has an explicit fallback
or failure, and integrated logic/runtime/build evidence passes. The project
agent must publish a Gate 5 Review Guide and framework-learning checkpoint
before final-handoff work begins.

## Handoff

Stable integration owner: `integration-agent` (one active task only).
Approved source: Stage 4 commits `2a6c6ff0038f3696823f6c2278c65479fa41d406`
and `6fb1d24`; Gate 4 approval is recorded in the companion document.
Stage 5 must not rewrite retention-private state or open final handoff early.

