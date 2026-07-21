# Retention and platform compatibility index

## Current selector/progression boundary

The developer-authoritative 2026-07-21 selector set visibly and semantically
distinguishes three configured-level states:

| State | Evidence | Challenge behavior |
| --- | --- | --- |
| locked | `USER-SELECTOR-STATE-001`, Level 7 | disabled; must not start Base |
| current/playable | `USER-SELECTOR-STATE-002`, Level 6 | enabled; may start Base after Preparation rechecks availability |
| completed/replayable | `USER-SELECTOR-STATE-003`, Level 1 | enabled; may start a replay run after the same recheck |

Gearbox Preparation owns their selector presentation. The level-progression
retention feature owns its private campaign/progression facts and supplies the
semantic answer through an approved typed capability. This evidence does not
freeze the capability's exact TypeScript shape, private cursor/state model,
save slot/version, serialization, or migration policy.

The new screenshots do not prove storage durability. A persistence requirement,
durability guarantees, save order, schema, slot/version, recovery, and migration
are separate Project/implementation decisions.

The finite project boundary remains exact configured indices `0..9`. Neither
the selector nor progression may manufacture an absent level through modulo,
clamp, projection, screenshot reconstruction, or any other fallback.

## Original-build retention evidence

The original compiled build's only confirmed game-owned persistent state is
scalar decimal local-storage key `C_Screw`, read as `parseInt(value) || 0` and
interpreted as the highest unlocked zero-based level index. This remains
compatibility evidence, not approval of the project's future storage format.

Chrome evidence confirms the original build's first-clear `X2` presentation,
an in-session level 2 unlock, and a replay result without the first-clear
result panel. Because storage and the event bus were not inspected, reload
persistence, parser edges, and exact event order remain compiled-static only.

## `X2` and platform boundary

The original build emits `C_GameEnd` with value `2`, but contains no wallet
balance or grant receipt. The three new selector images all visibly show the
first-clear panel marked `X2`, including the completed/replayable Level 1
state. Therefore the selector pixels do not establish eligibility, currency,
grant amount, wallet behavior, transaction success, save order, or migration.
Any future reward is a separately approved Post/platform integration, never
Base or progression-owned state by inference.

Portal auth/profile, rankings, API persistence, and ads remain separate
platform-integration scope and must not leak into Base or retention state. No
authoritative evidence establishes any additional game-owned economy or
retention feature.
