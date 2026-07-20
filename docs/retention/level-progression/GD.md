# Level progression - game design

## Classification and phase

- Feature ID: `level-progression`.
- Classification: `simple` retention feature.
- Presentation mode: `visual-approved` for the visible lock, unlock, first-clear and replay states.
- Current task: headless Stage 1 specification only. It creates no Cocos nodes and does not approve a player-visible implementation.

The feature has one player purpose: remember the highest unlocked zero-based level index so a successful first clear opens the next level and a replay does not advance again. It is a permanent, non-expiring progression record. It has no claim cycle, reset schedule, season, energy, currency or player-facing reset action.

## Player rules

1. A new or validly reset profile starts with level index `0` unlocked.
2. Preparation reads the feature view before showing level selection.
3. An index at or below `highestUnlockedLevelIndex` is unlocked. A greater index is locked.
4. Only a normally completed Base run whose factual outcome is `passed` may reach the progression command through Post.
5. Passing the current frontier advances the highest unlocked index by exactly one.
6. Passing an earlier unlocked level is a replay. It succeeds without changing the frontier and is not a first clear.
7. A failed, cancelled, invalid or errored Base run never invokes the command and never changes progression.
8. The command receipt, not a pre-run UI query, is the authoritative first-clear decision.

The reference selector arrows browse indices `0..50`, but this is a Gearbox presentation bound. Stored progression has no product-level upper clamp. In particular, clearing index `50` records index `51`, and an initialized index `51` can represent display level `52`.

## Lifecycle

### Entry

Before selection becomes ready, the composition root initializes the feature from its versioned save slot. When no valid v1 slot exists, the feature-owned bootstrap importer may read legacy key `C_Screw` under the migration rules in [DATA.md](DATA.md). The feature then exposes a readonly view through the neutral capability.

### Progression

Post calls `recordPassedLevel(runId, levelIndex)` only for a passed run. A first execution commits both its domain receipt and the durable idempotency-ledger entry. Post must then save the named slot before treating the result as successful. Replay and duplicate retry also require save according to the neutral contract.

### Return

After successful save, Gearbox presents either the first-clear or replay route from the command receipt and returns to selection. The feature does not navigate, render a result screen or call a platform service.

## Independent operation

The feature runs and is testable with neutral value types, fake storage and no concrete Base Layer or Gearbox. Disabling or replacing it in a development composition cannot prevent the Base Layer from executing. The baseline product composition requires a progression capability for selection, but that dependency is outside Base.

## Ownership and exclusions

The feature owns:

- private v1 state and validation;
- the public save-slot binding;
- one-time legacy import semantics;
- side-effect-free progression queries;
- the idempotent passed-level command and stored receipts.

It does not own:

- puzzle state, run outcome or level layout selection;
- selector or result-screen nodes and navigation;
- SaveCoordinator orchestration in Post;
- the optional first-clear handoff or opaque value `2`;
- wallet, inventory, reward, milestone or portal state.

The catalogued reference milestone thresholds `5, 10, 20, 30, 40, 60` have no proven claim flow or state and remain out of scope.

## Evidence and approval status

The in-session first unlock and replay presentation are observed. Reload persistence, malformed legacy values and initialized index `51` are compiled-build/static evidence and become explicit tests. The proposed rule for a negative parsed legacy value is to report an issue and fall back to `0`; this remains pending explicit developer approval at Gate 1.

Reference: [BEHAVIOR.md](../../reference/retention/level-progression/BEHAVIOR.md), [USER-FLOW.md](../../reference/retention/level-progression/USER-FLOW.md), and [project architecture](../../project/ARCHITECTURE.md).
