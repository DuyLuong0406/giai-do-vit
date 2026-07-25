# QC integrity recovery bootstrap deadlock — 2026-07-25

## Observed state

`agent-workspace validate --full` reports six historical integrity failures:

1. Stage 2 round 01 build evidence is missing; expected SHA-256 `745622ffcc038e082b33b4bbcd15dac20c2fd0ef907bbdaaa328fd191ea43687`.
2. Stage 2 runtime evidence has SHA-256 `77740f4fafc195ef6431d3a4471201ee9a122b53f2ae0dc78b2a2b93c6655342`, while the manifest expects `6b08cc2b693b3e1a2dddc57e72caed2aab12b3b32a00bb1168b75c75007c0336`.
3. Stage 3 round 01 build evidence is missing; expected SHA-256 `6aec1783088350abddc4a355c462e97501271a33848565f4a39563916dbcbc93`.
4. The missing Stage 2 build evidence is referenced as completion evidence by
   the completed task `stage2-reconfigure-and-review-base-logic-only`.
5. The missing Stage 3 build evidence is referenced by resolved finding
   `QC-S3-BUILD-001`.
6. The missing Stage 3 build evidence is referenced by framework request
   `cocos-skills-builder-message-v1`.

Git history shows that commit `1b9fb85` introduced the Stage 2 mismatched runtime trace and its manifest together. The missing build logs were never committed. No original matching files or recoverable backups were found in the project or supplied reference package. The unanchored `build/` ignore rule also matches nested QC evidence directories.

## Integrity rule

The missing or mismatched evidence must not be fabricated, regenerated under an old identity, silently re-hashed, or re-pinned. Existing corrupt historical artifacts must remain available for audit.

## Required recovery

Provide one tested, atomic workspace recovery operation that records this incident, marks the affected historical checks/tasks as untrusted or invalidated, creates replacement revalidation tasks, and restores validator consistency without claiming the old evidence passed. Fix evidence tracking by anchoring the root build ignore rule as `/build/` or explicitly unignoring nested `docs/quality/**/build/**`. The operation must cover schemas, validator/CLI, tests, and generated-game template equivalents only; it must not alter game logic.
