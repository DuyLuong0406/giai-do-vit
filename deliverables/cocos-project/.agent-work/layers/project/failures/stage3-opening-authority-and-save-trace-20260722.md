# Stage 3 opening-authority and save-trace coherence failure

## Status and ownership

- Status: **OPEN / FIX REQUIRED**
- Observed: `2026-07-22T17:40:22.1180355+07:00`
- Owning layer: `project`
- Source task: `stage3-record-opening-and-plan-gearbox`
- Proposed corrective: `stage3-reconcile-opening-authority-and-save-trace`

This evidence records two post-completion documentation blockers found by
independent audit. It authorizes no Gearbox implementation change, production
persistence policy, Stage 4 work, Git staging or commit.

## Failure 1: current authority contradicts the approved Stage 3 opening

The current Project authority already states that Stage 3 Gearbox is open:

- `docs/project/SCOPE.md:23` marks Stage 3
  `OPEN - TWO-PHASE GEARBOX ONLY`;
- `docs/project/ACCEPTANCE.md:19` marks Stage 3 `OPEN`; and
- `docs/project/STAGE-2-PLAN.md:49-55` contains a later Stage 3 follow-on
  addendum.

However, text still presented as current says the opposite:

- `docs/project/ACCEPTANCE.md:50` says Stage 3 is the next unopened stage and
  Gearbox runtime remains closed;
- `docs/project/ACCEPTANCE.md:63` says Stage 3 stays unopened;
- `docs/project/ACCEPTANCE.md:507-508` again says Stage 3 is next unopened and
  Gearbox runtime is closed; and
- the current-state table in `docs/project/STAGE-2-PLAN.md:20-21` says Stage 3
  is unopened and Gearbox runtime is closed.

Historical Stage 2 facts may remain only when explicitly labelled historical
or superseded. Current-state summaries must agree that Stage 3's two-phase
Gearbox and independent Lab are open, while Gate 3, Stage 4 and production
retention remain closed.

## Failure 2: the Stage 3 save trace is underspecified

`docs/project/STAGE-3-PLAN.md:51-53,66-72` and
`docs/project/REVIEW-GUIDE.md:15-16` describe command/save/event ordering,
while `docs/project/SCOPE.md:136-138,276-279` excludes production persistence.
The combined text does not yet state the complete boundary needed to prevent
the injected Stage 3 Lab trace from being interpreted as a production
persistence policy.

The corrected contract must state all of these facts together:

1. the Stage 3 save port is injected Lab/fake trace evidence only;
2. it selects no production storage provider, save slot, schema, durability,
   retry or recovery policy;
3. an `advanced` or `catalog-completed` progression command commits before
   the injected save call; if that save fails, the trace terminates with
   `committed: true` and `persisted: false`, with no success event or
   navigation;
4. no automatic retry, rollback, recovery or durable-idempotency claim exists;
5. a later `replay` still skips save and cannot repair an earlier failed save;
6. `runId` remains correlation-only and no processed-run or save-repair
   ledger exists; and
7. Stage 4 and production persistence remain closed pending explicit Gate 3
   approval.

## Exact corrective scope

Only these public Project documents may change:

- `docs/project/ACCEPTANCE.md`;
- `docs/project/STAGE-2-PLAN.md`;
- `docs/project/STAGE-3-PLAN.md`;
- `docs/project/SCOPE.md`; and
- `docs/project/REVIEW-GUIDE.md`.

Private Project task, failure and receipt evidence may be added under
`.agent-work/layers/project`. No Gearbox, retention, Neutral, Base,
Integration, QC, framework or generated context-pack path is worker-owned by
this corrective.

## Corrective acceptance

The linked corrective passes only when:

1. every current-state Project summary agrees that Stage 3 Gearbox is open;
2. retained Stage 2-closed wording is visibly historical or superseded;
3. the injected save trace has the seven exact boundaries above;
4. Stage 4 and production persistence remain explicitly closed;
5. all five public documents form one coherent Review Guide path; and
6. scoped/full whitespace, layered-doc, framework-learning and workspace
   validation pass, with no worker staging or commit.
