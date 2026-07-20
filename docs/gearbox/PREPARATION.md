# Giai Do Vit - Preparation phase

## Purpose and ownership

Preparation owns the complete entry path from a Gearbox RunContext through a
normal completed Base envelope. It owns:

- selector initialization, browsing, lock state and start/close routing;
- one ephemeral selection snapshot and trace;
- one runId, one injected uint32 seed and the exact immutable Base input;
- the Base invocation and start/end timing facts;
- mapping Base cancellation/errors to explicit Preparation failures that skip
  Post.

It does not derive a layout, create screw colors, mutate progression, read raw
storage, save, decide first-clear truth, call the platform handoff or present a
Post result. Those responsibilities remain with Base, retention, integration or
Post as defined by [the project architecture](../project/ARCHITECTURE.md).

## Injected dependencies

| Dependency | Preparation use | Boundary |
| --- | --- | --- |
| LevelProgressionCapability | Read getView, isLevelUnlocked and optional isFirstClear hints. | Query only; never call recordPassedLevel. |
| Selector presenter | Display selection state and return start, browse or close actions. | Project presentation is visual-approved later; the phase stays testable with a headless fake. |
| Run ID generator | Create one non-blank identity after an allowed Start action. | Validate through createRunId; do not use raw IDs as capability names. |
| RunSeedSource | Return one validated uint32 seed. | Injected adapter; Preparation and Base never read Math.random or the clock as gameplay randomness. |
| Clock | Record startedAtMs and endedAtMs. | Timing facts only; elapsed time never creates a normal Base outcome. |
| BaseLayer | Run exactly the canonical immutable input. | No concrete retention or platform dependency. |

Composition resolves these dependencies once, injects them, then seals the
registry. Preparation must not resolve capabilities dynamically during play.

## Selector query and state rules

Preparation first takes a detached progression view. Its ephemeral selector
snapshot contains:

| Fact | Rule |
| --- | --- |
| highestUnlockedLevelIndex | Read from the typed progression view; never copied into RunInput. |
| selectedLevelIndex | Initialize exactly to the highest unlocked index without an upper clamp. |
| displayLevel | selectedLevelIndex + 1, presentation only. |
| unlocked | Ask isLevelUnlocked for the current selected index. |
| firstClearHint | Ask isFirstClear for selector copy/trace only; Post ignores it as authority. |

Arrow handling preserves the compiled reference boundary:

- left decrements only when selectedLevelIndex is greater than 0;
- right increments only when selectedLevelIndex is less than 50;
- a normal fresh profile therefore browses indices 0..50;
- initialization at stored frontier 51 is not clamped, displays level 52 and
  may start because it is unlocked;
- after left moves 51 to 50, right remains blocked at 50.

The same no-clamp initialization rule applies to any later valid frontier, but
only the index-51 case is directly required by the compiled evidence. A locked
selection may be displayed but Start is rejected. Start rechecks both neutral
LevelIndex validity and isLevelUnlocked so stale UI state cannot bypass the
query owner.

## Execution algorithm

1. Receive RunContext and begin a Preparation trace. RunContext source and
   requestedAtMs are orchestration facts, not Base input.
2. Query getView and initialize the selector as specified above.
3. Process browse actions by the fixed arrow rules, refreshing unlocked and
   first-clear hint queries after each accepted selection change.
4. On Close, return a typed selection-closed Preparation error/route. Do not
   create runId, seed, input or Base state.
5. On Start, validate the selected LevelIndex and recheck isLevelUnlocked. On
   rejection, remain in the selector and record selection-rejected; no run
   identity or seed is consumed.
6. Create and validate one runId for this accepted attempt.
7. Await RunSeedSource.nextSeed. On unavailable/runtime error, return an
   explicit Preparation failure and do not call Base.
8. Call createScrewPuzzleRunInput with exactly levelIndex and randomSeed. The
   result must be frozen and have no display, layout, progression, first-clear,
   reward, route or platform field.
9. Record startedAtMs immediately before BaseLayer.run(input), then pass the
   same frozen object without translation or enrichment.
10. If Base returns a normal output, record endedAtMs, create and validate the
    exact ScrewPuzzleCompletedRun, and return it to Gearbox.
11. If Base returns cancelled, invalid-input or runtime-error, map it to a
    Preparation PhaseError with the original code/message/cause, create no
    envelope and skip Post.

The Base public boundary validates the input again. Preparation validation is
not permission for Base to trust runtime data or mutate before its own check.

## Normal envelope invariants

A successful Preparation result has exactly:

- the one validated runId created for this accepted attempt;
- the unchanged canonical input passed to Base;
- the unchanged normal canonical output returned by Base, validated against all
  terminal invariants including `removedScrewCount >= completedTargetBoxCount *
  3 + temporaryTrayCommittedCount`;
- finite non-negative startedAtMs and endedAtMs with end not before start.

Preparation calls createScrewPuzzleCompletedRun before returning. It cannot add
selector, first-clear, save, handoff, reward or navigation facts. Only normal
passed or failed output can form the envelope. Dismissing the in-run exit modal
is internal Base continuation and never causes a Preparation return.

## Explicit Preparation failures

| Code/family | Trigger | Required observable effect |
| --- | --- | --- |
| busy | Gearbox is already executing. | Rejected before Preparation starts; active run is unchanged. |
| selection-closed | Player chooses the selector close action. | No Base/Post/progression action; request the approved host close route. |
| selection-rejected | Invalid or locked selected index, or presenter rejects entry. | Stay/return to selector with no runId, seed or Base call. |
| invalid-run-id | ID generator returns a value rejected by createRunId. | No seed/Base call; diagnostic retained. |
| seed-unavailable or seed-runtime-error | Injected seed source fails. | No input/Base call; return to selector with diagnostic. |
| invalid-input | Input factory or Base rejects the exact input. | No normal output/envelope and no Post. |
| cancelled | Base confirmed-exit cancellation. | No normal output/envelope; route to selector without progression. |
| runtime-error | Base fails unexpectedly. | No output/envelope/Post; return safely with diagnostic. |
| invalid-envelope | Normal Base data cannot form the exact envelope, including an output rejected with invariant removed-accounting. | Reject before Post, preserve the nested canonical cause for diagnostics and do not reinterpret the facts. |

Phase errors are typed results. Event acknowledgements and timeouts are never
used to infer that Preparation, Base or routing succeeded.

## Gate 1 acceptance ownership

PRE-CON-001 owns the normal selector/query/runId/seed/input/envelope path,
including index-51 initialization. PRE-CON-002 owns busy, rejection, seed/input
failure, Base error and confirmed-cancellation skip behavior. Exact fixtures,
actions, oracles and future test paths are in [ACCEPTANCE.md](ACCEPTANCE.md).
