# Giai Do Vit - Gearbox flow

## Stage 1 status and authority

This document freezes the project Gearbox flow for Gate 1. It is a headless
contract and test plan, not a Stage 3 implementation or player-visible approval.
The canonical cross-layer types remain in
[the neutral Stage 1 contract](../contracts/STAGE-1-CONTRACTS.md). Base-owned
terminal semantics are defined in
[the Base input/output contract](../base-layer/INPUT-OUTPUT.md), and progression
command/save semantics are defined in
[the level-progression contract](../retention/level-progression/CONTRACT.md).

## Exactly two phases

The runtime Gearbox contains exactly these phases:

1. Preparation owns entry, selector routing, immutable input creation and the
   complete Base invocation. It returns a completed-run envelope only after a
   normal settled Base pass or puzzle failure.
2. Post accepts that normal envelope, interprets its factual outcome, performs
   required commands and saving, optionally calls the first-clear handoff, and
   presents the result.

Busy rejection, top-level routing and the Base Layer are boundaries around the
two phases. They are not additional Gearbox phases. Migration, persistence and
platform implementations remain owned by their injected capabilities.

## End-to-end sequence

### Entry and Preparation

1. Gearbox rejects a second execute call while one execution is active.
2. Preparation queries the progression view and opens the selector at the
   highest unlocked index without clamping it.
3. The selector applies the reference arrow behavior: left is allowed only
   above index 0 and right is allowed only below index 50. Ordinary browsing is
   therefore 0..50, while initialization at index 51 remains valid and displays
   level 52. After moving left from 51 to 50, right does not return to 51.
4. Start is accepted only for a valid index reported as unlocked by the typed
   progression query. A locked or malformed selection is rejected before a run
   identity, seed or Base call is created.
5. Preparation creates one runId, obtains one uint32 seed from the injected
   source and canonicalizes exactly levelIndex plus randomSeed.
6. Preparation records startedAtMs immediately before calling Base with that
   frozen input.
7. A normal settled Base pass or failure is validated, including the canonical
   removed-screw accounting lower bound, endedAtMs is recorded, and Preparation
   creates the exact ScrewPuzzleCompletedRun envelope with the unchanged input
   and output. An under-accounted output fails with nested invariant
   removed-accounting and never reaches Post.
8. A Base cancellation, invalid-input error or runtime error creates no
   envelope and skips Post. Confirmed cancellation routes back to the selector;
   an unexpected error routes back with diagnostics. Dismissing the exit modal
   never leaves Base and resumes the same run.

### Post for a factual failure

1. Post validates the completed envelope and sees failed/temporary-tray-full.
2. It does not call any progression command, SaveCoordinator or first-clear
   handoff.
3. It presents the reference failure result.
4. The result action requests selector routing. The new Preparation entry
   queries the current highest unlocked index; Post does not embed progression
   state in the route.

### Post for a factual pass

1. Post calls recordPassedLevel with the envelope runId and input levelIndex.
2. A command error is a critical Post failure. There is no save, handoff or
   success presentation.
3. Every command success - new advanced, new replay or duplicate - requires
   SaveCoordinator.saveAll and confirmation that the named progression slot
   succeeded with no matching save issue.
4. Save failure is critical and retryable. There is no handoff or success
   presentation.
5. After a successful required save, an advanced receipt may call the optional
   handoff with the deterministic identity first-clear:<runId> and opaque value
   2. A duplicate advanced receipt may safely retry that same idempotent
   request. Replay receipts never call it.
6. Missing or failed optional handoff is recorded as a diagnostic result. It is
   noncritical, cannot roll back progression and cannot block standalone play.
7. Post presents first-clear or replay success from the authoritative command
   receipt, not from the earlier Preparation hint.
8. The result action requests selector routing, where the next Preparation
   query observes the saved frontier.

The command -> required save -> optional advanced-only handoff -> result order
is a deliberate transactional Gate 1 boundary. The reference shows the visible
first-clear screen and a compiled external value-2 call, but did not instrument
their exact storage/event ordering.

## Failure, retry and route matrix

| Condition | Owner/result | Post entered | Retry and route rule |
| --- | --- | --- | --- |
| Another Gearbox execution is active | Gearbox busy | No | Keep the active execution; reject the overlap without creating selector/run data. |
| Selector closes | Preparation selection-closed | No | Request the approved host close/end-game route; no Base or progression work. |
| Selection is invalid or locked | Preparation selection-rejected | No | Stay in selector with unchanged progression and allow another choice. |
| Run ID or seed source fails | Preparation typed error | No | No Base call; preserve an explicit diagnostic and return to selector. |
| Base returns cancelled | Preparation cancelled | No | Confirmed exit returns to selector; no output or envelope. |
| Base returns invalid-input or runtime-error | Preparation typed error | No | Cleanly return to selector with diagnostics; never manufacture failed output. |
| Envelope validation fails, including removed-accounting | Preparation invalid-envelope | No | Preserve the canonical validation cause, treat it as explicit Preparation failure and do not pass untrusted facts to Post. |
| Normal puzzle failure | Successful Post failure branch | Yes | Show failure, then return to highest-unlocked selector; no command/save/handoff. |
| Progression command fails | Critical Post error | Yes | Keep the completed envelope for a policy-approved Post retry; no success UI. |
| Required save fails after command commit | Critical Post error | Yes | Retry Post with the same envelope/runId. The owner returns duplicate and requests save again. |
| Optional advanced handoff fails | Successful Post with diagnostic | Yes | Do not roll back or block result. A later same-ID request is safe if Post is retried. |
| Result presenter fails | Explicit Post error after recorded prior effects | Yes | Do not hide the error or roll back saved progression; retry uses the same envelope. |

## Completion boundary

Gearbox publishes or returns completion only after the selected Post branch has
completed. EventHub notifications are post-commit facts and never substitute
for progression command, required save, optional handoff or presenter results.
Stage 1 does not implement these phases. Stage 3 must prove the full ordered
trace through production APIs and mock capabilities before any concrete
retention integration.
