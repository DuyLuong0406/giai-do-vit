# Gearbox

## Two phases only

The runtime Gearbox has exactly two phases.

```mermaid
flowchart LR
    R["Retention state and config"] --> P["Preparation Phase"]
    P -->|"starts run"| B["Base Layer"]
    B -->|"CompletedRun"| O["Post Phase"]
    O --> R
```

## Preparation Phase

Preparation owns the complete entry path:

1. Query required feature data.
2. Check entry conditions.
3. Show optional preparation UI.
4. Apply player choices to immutable run input.
5. Call `BaseLayer.run(input)`.
6. Return a `CompletedRun` containing input, output and timing facts.

If no UI is required, omit the presenter. The phase contract does not change.

## Base Layer

The Base Layer accepts immutable input and returns gameplay facts. It does not know which retention features exist and can be called directly in tests or prototypes.

Do not return rewards, battle-pass mutations or UI instructions from gameplay. Return facts such as score, distance, win state, collected objects and duration.

## Post Phase

Post owns the complete exit path:

1. Interpret run facts.
2. Invoke typed feature commands.
3. Save committed state.
4. Show optional result UI.
5. Publish non-critical completion notifications.

## Failure policy

- Reject overlapping Gearbox executions.
- Preparation errors do not enter Post.
- A Post failure is explicit and retryable by game-specific policy.
- Critical updates use command results, never event acknowledgements or timeouts.
- UI failures must not silently pretend a domain command succeeded.

## Source terminology

The design reference calls these screens `Pre-event Screen` and `Post-event Screen`. The runtime names are phases because UI is optional and each phase also performs data work.

