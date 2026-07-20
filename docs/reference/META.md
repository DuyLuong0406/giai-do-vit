# Retention and platform compatibility index

## In-build retention

The only confirmed game-owned persistent state is scalar decimal local-storage key `C_Screw`, read as `parseInt(value) || 0` and interpreted as the highest unlocked zero-based level index. It is a `simple` feature documented under [retention/level-progression](retention/level-progression/BEHAVIOR.md).

First-clear UI shows reward `X2` and emits `C_GameEnd` with value `2`; the build contains no wallet balance or grant receipt. That is a Post/platform handoff, not proof of an inventory feature.

Chrome evidence confirms the first-clear `X2` presentation, an in-session next-level unlock and a replay result without the first-clear reward panel. Because `localStorage` and the event bus were not inspected, reload persistence, parser edge cases and exact event order remain compiled-static acceptance tests.

`USER-PORTRAIT-005`, `009`, and `011` visibly repeat the first-clear `X2` presentation for labeled levels 3–5. They are visual/QC-only samples and do not prove the grant, save, unlock, continue action, or an approved project catalog mapping.

## Excluded platform surfaces

Portal auth/profile, rankings, API persistence and ads modules are compiled into the build. No core screw-puzzle call path makes them required for the standalone puzzle loop. They remain a separate platform-integration scope and must not leak into Base Layer or retention state.

Three repeated VNG GameInfoLoader/game-info error pairs occurred while selector/gameplay remained usable. This proves isolation from that observed failure only, not every network/auth/ads/loading-overlay variant.

## No evidence

There is no authoritative evidence for any additional game-owned retention feature or economy beyond scalar level progression and the external first-clear reward value. Features previously inferred from the withdrawn supplement are outside current authority.
