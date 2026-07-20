# Giai Do Vit - Project architecture

## Ownership map

| Boundary | Stable owner | Owns | Must not own |
| --- | --- | --- | --- |
| Base Layer | `base-layer-agent` | Puzzle rules, layouts, seeded shuffle, board state, physics/presentation and factual terminal result | Progression, first-clear, rewards, persistence or selector routing |
| Neutral contracts | `neutral-contracts-agent` | Run/error/capability types and exported typed tokens | Concrete gameplay, retention state or navigation |
| Gearbox | `gearbox-agent` | Exactly Preparation and Post plus the run envelope | Puzzle rules or private retention state |
| Level progression | `retention-level-progression-agent` | Versioned private progression state, migration, query and idempotent command | Base state, result UI or platform calls |
| Integration | `integration-agent` | Composition root, storage/seed/platform adapters and end-to-end wiring | Reinterpreting layer rules |
| Quality control | `quality-control-agent` | Target packs, resource reports, Chrome evidence, comparisons and findings | Producer output |

Every owner writes only its declared workspace scopes. Cross-layer changes require a request and receipt.

## Frozen Base run boundary

`RunInput` is immutable and contains exactly:

| Field | Owner | Meaning |
| --- | --- | --- |
| `levelIndex` | Preparation selects; Base consumes | Zero-based selected level identity. Base alone derives display level and authored layout mapping. |
| `randomSeed` | Injected production seed source or fixed test fixture | Unsigned 32-bit seed used by the Base deterministic random stream. |

There are no first-clear, reward, progression, route, layout-object or display-label fields in `RunInput`.

The random algorithm is the named contract `mulberry32-v1`. It consumes uint32 state and must produce the same draw sequence across JavaScript runtimes. The algorithm version is a contract constant, not a third input field. Production obtains a uint32 from an injected seed-source interface owned outside the Base Layer; tests and labs provide fixed seeds. Base code must not read clock, storage, portal state or `Math.random()` directly.

`RunOutput` contains gameplay facts only. Its normal terminal outcome is the discriminated fact `passed` or `failed`; it contains no reward, first-clear, unlock, save, platform or navigation decision.

Every canonical terminal output also satisfies the corrected accounting lower bound:

```text
removedScrewCount >= completedTargetBoxCount * 3 + temporaryTrayCommittedCount
```

Completed-box screws and committed tray screws are disjoint removals from authored plates; partially filled target boxes may make the factual removed count larger, so this is not an equality. An under-accounted payload is `invalid-run-output` with invariant `removed-accounting`. Preparation cannot form a completed envelope from it, and defensive Post validation performs no progression, save, handoff or result effect.

### Lifecycle and errors

- Start: Preparation validates/creates the immutable input and invokes the Base run. The Base validates uint32 seed and non-negative integer level index before committing a run.
- Pass completion: all required screw counts reach zero; return factual `passed`.
- Puzzle failure: five temporary slots are committed with no outstanding reservation; return factual `failed`. This is a normal completion and may enter Post.
- Exit cancel: dismissing the confirmation resumes the same Base run and produces no terminal result.
- Confirmed exit: terminate with `BaseRunError.cancelled`; do not manufacture `RunOutput` and do not invoke Post.
- Invalid input or unexpected Base error: return a typed Base error and do not invoke Post.
- Timeout: no normal gameplay timeout exists. A host watchdog, if later required, is an integration failure boundary and never a factual puzzle outcome.

Selector navigation belongs to Preparation/top-level orchestration. Post may present pass/fail results and return a typed completion to the top level; it does not make navigation a Base fact.

## Two-phase Gearbox

Gearbox has exactly two phases:

1. Preparation queries the highest unlocked index, displays/selects an allowed level, creates a unique `runId`, obtains a production seed, constructs the two-field `RunInput`, invokes Base, and forms a run envelope containing the unchanged input/output and timing facts.
2. Post accepts only a normally completed `passed` or `failed` run. Failed runs show the reference failure result without changing progression. Passed runs call the typed progression command, persist committed state, optionally perform the first-clear handoff, then show the correct first-clear or replay result.

Overlapping executions are rejected. A cancelled or errored Base run skips Post. Critical commands return typed `Promise<Result>` values; events are post-commit notifications only.

## Level-progression persistence

The dedicated retention layer owns stable save slot `giai-do-vit.level-progression`, schema version 1, whose validated state records the non-negative integer highest-unlocked level index and the idempotency information required by its command implementation.

On first load only, when no valid versioned slot exists, its migrator may import legacy key `C_Screw`:

1. Apply semantics equivalent to JavaScript `parseInt(value) || 0` first, including numeric-prefix behavior.
2. Preserve every non-negative parsed value without an upper clamp, including index `51`.
3. If the parsed legacy value is negative, report an invalid-legacy-state issue and deliberately fall back to `0`. This proposed safe constrained-edge policy remains pending developer Gate 1 approval.
4. Persist the validated v1 slot before marking migration complete; once successful, never reread the legacy key.

The query exposes the highest unlocked index. The command is `recordPassedLevel(runId, levelIndex)` and is idempotent:

- the same `runId` and level returns the original receipt without advancing twice;
- reuse of a `runId` for conflicting input is rejected;
- a newly passed current frontier advances to at least `levelIndex + 1` without an artificial upper clamp;
- replay of an already cleared level succeeds without advancement and is not first clear.

The retention owner mutates only this private state.

## Save and optional first-clear handoff

Post ordering for a passed run is fixed:

1. call `recordPassedLevel(runId, levelIndex)`;
2. require successful save of the committed progression state;
3. only when the receipt says the level first advanced, optionally call the platform handoff with opaque value `2` and an idempotency identity derived from `runId`;
4. show first-clear or replay result from the progression receipt.

Save failure is explicit and retryable; it must not pretend success. Optional handoff absence or failure is noncritical, must be observable for diagnostics, and cannot roll back saved progression or block standalone play. Value `2` is not interpreted as currency and no wallet/inventory capability is implied.

## Dependency and composition rules

- Shared interfaces and tokens live under the neutral contracts owner.
- Composition resolves capabilities once, injects them into constructors and seals the registry before play.
- No feature imports another feature's concrete implementation.
- `EventHub` is used only after a successful commit and never to complete progression, saving or handoff.
- Platform/storage/random providers remain adapters behind stable contracts; vendor APIs never enter Base, Gearbox or retention domain code.
