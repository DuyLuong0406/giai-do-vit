# Level progression - selector consumer boundary

## Presentation ownership

This retention feature has no presenter, Cocos node, prefab, sprite, label,
button, animation, audio, hitbox or route. Gearbox Preparation owns the player-
visible selector and consumes the feature's typed per-level query.

Neutral uses `completed`; Project/player meaning is
`completed-replayable`.

## Typed state mapping for Gearbox

| Feature query fact | Gearbox-owned visible meaning | Challenge/Base rule |
| --- | --- | --- |
| `locked` | locked callout such as the supplied **Chưa mở khóa** target and disabled styling | Challenge disabled; final check must cause zero Base calls |
| `playable` | current/playable level such as supplied displayed Level 6 target | Challenge enabled after Gearbox's final same-index query |
| `completed` | completed/replayable callout such as supplied **Đã vượt ải** Level 1 target | Challenge enabled after the same final query |

The active-index-5 fixture reproduces the three semantic targets together:
display Level 1 is completed, Level 6 is playable and Level 7 is locked.
Exact Vietnamese typography, assets, layout and copy rendering remain a future
Gearbox/QC responsibility.

A query made while rendering can become stale. Gearbox Preparation must query
again when Challenge is invoked. That orchestration rule is outside this
feature; the feature only returns the current session fact.

## Command facts available to future Post

| Receipt | Session meaning |
| --- | --- |
| `advanced` | passed current index `0..8`; re-query reveals cleared level completed and exact next catalog entry playable |
| `catalog-completed` | passed current index `9`; re-query reveals every configured entry completed/replayable |
| `replay` | passed an already completed level; query states do not advance |

The receipt contains no next index, route, result-screen instruction or reward.
Gearbox Post must use the command `Result` and later re-query facts; it may not
read private session state.

## Visible `X2` boundary

The selector evidence shows an `X2` panel in locked, playable and completed
samples. This feature therefore provides no eligibility, grant, currency,
wallet or first-clear rule for it. `X2` is visible Gearbox evidence only and
does not appear in the capability.

## Future player-visible work

Any selector implementation requires its own player-visible task, QC Target
Output Pack and Resource Report before production. Acceptance must use actual
Cocos Browser Preview captured in Google Chrome. These still images are targets
only; they do not establish input handling, responsive layout, timing, motion,
audio, persistence or pixel tolerances.
