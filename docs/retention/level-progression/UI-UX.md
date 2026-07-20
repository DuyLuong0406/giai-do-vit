# Level progression - UI and UX contract

## Presentation status and ownership

The feature presentation mode is `visual-approved`, because lock/unlock, first-clear and replay are player-visible. This Stage 1 task specifies typed visible states only. The concrete selector, buttons, result panels, navigation, Cocos nodes, animation and audio remain Gearbox-owned. The retention feature owns no presenter and can run headlessly.

Later player-visible work must reuse the supplied production-approved art and pass independent QC in Cocos Browser Preview through Google Chrome at the approved 720 x 1280 scenario. No generated replacement art is authorized.

## View-to-presentation states

| Typed fact | Consumer-visible meaning | Concrete owner |
| --- | --- | --- |
| `getView().highestUnlockedLevelIndex` | Selection initializes at the highest unlocked index. | Gearbox Preparation |
| `isLevelUnlocked(selected) = true` | Selected level is startable. | Gearbox Preparation |
| `isLevelUnlocked(selected) = false` | Selected level shows the reference locked state and cannot start. | Gearbox Preparation |
| `isFirstClear(selected) = true` | Optional pre-run UI/trace hint only; never promises a reward/result. | Gearbox Preparation |
| command receipt `effect: advanced` | First-clear result path and newly unlocked selector state after required save. | Gearbox Post / Preparation |
| command receipt `effect: replay` | Regular replay result with no first-clear presentation. | Gearbox Post |
| command/save failure | Do not show completed success or invoke handoff; expose a retryable Post/integration error route. | Gearbox Post / integration |

The command receipt is authoritative. A hint captured before the run may be stale and must not decide the result presentation.

## Player flow

1. Integration initializes progression before Gearbox presents a ready selector.
2. Preparation reads the highest unlocked view, applies the reference arrow-browse bound and queries the selected index.
3. Locked selection blocks Start; unlocked selection may start a Base run.
4. Failure, cancellation and Base error return through their Gearbox routes without a progression command.
5. Passed Post records the level and saves the required slot.
6. Only after save success does an `advanced` receipt select the first-clear result; a `replay` receipt selects the regular result.
7. Continue returns to selection, where the saved highest-unlocked index determines lock/start state.

Clearing index `50` may produce frontier `51`. Although arrow handlers browse only through index `50`, initialization at `51` must support the statically evidenced display level `52` state rather than clamp private progression.

## Loading, migration and error UX boundary

The neutral view represents initialized valid state only. Loading and bootstrap failure are integration states, not invented fields on `LevelProgressionView`:

- do not show a ready selector until initialization succeeds;
- missing/invalid legacy data that validly resolves to `0` is a normal fresh-profile state;
- a storage read/write failure is diagnostic and retryable, not silent progression success;
- a negative legacy fallback may show no player warning in the baseline, but the diagnostic issue must remain observable to the Lab/logging path;
- result success and the optional handoff remain blocked until the required save succeeds.

## Reference fidelity and QC obligations

Target states include fresh level 1, locked level 2, arrow-browsed display level 51, in-session unlock of level 2, first-clear `X2`, replay without the first-clear panel, and unchanged selection after failure/cancel. Exact text, glyph geometry, spacing, hit targets, pressed states, motion, audio and route timing are not specified by this retention domain; Gearbox and QC must use the reference evidence.

The initialized index `51`/display level `52` state is static-only evidence and needs an explicit Stage 4/5 scenario. Reload persistence, malformed-value migration and save retry remain headless tests.

Reference: [visual audit](../../reference/retention/level-progression/VISUAL-AUDIT.md), [user flow](../../reference/retention/level-progression/USER-FLOW.md), and [project quality policy](../../project/QUALITY-POLICY.md).
