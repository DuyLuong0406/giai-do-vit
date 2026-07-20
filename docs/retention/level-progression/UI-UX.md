# Level progression - finite UI/UX boundary

## Current presentation status

The corrective Stage 1 task is headless. It defines consumer facts only and
owns no presenter, Cocos node, prefab, sprite, label, button, animation, audio
or route. Map nodes/locks/`PLAY`, hard badges and result presentation remain
project-deferred, so this document is not approval to implement them.

## Typed facts available to a future consumer

| Typed fact | Meaning | Consumer owner |
| --- | --- | --- |
| `highestPlayableUnlockedLevelIndex` | Exact configured selector start in `0..9`. | Gearbox Preparation |
| `campaignStatus: in-progress` | One current first-clear level remains. | Gearbox trace/copy only unless presentation is approved |
| `campaignStatus: catalog-completed` | All ten configured levels are replayable. | Gearbox trace/copy only unless presentation is approved |
| level state `locked` | Start is forbidden. | Gearbox Preparation |
| `current-first-clear` | Configured Start is allowed; receipt later decides actual first clear. | Gearbox Preparation |
| `cleared-replayable` | Configured replay Start is allowed. | Gearbox Preparation |
| receipt `advanced` | Non-final first clear committed; named next level is `1..9`. | Gearbox Post after save |
| receipt `catalog-completed` | Final level first clear committed; no level `10`. | Gearbox Post after save |
| receipt `replay` | No unlock/completion transition. | Gearbox Post after save |

The receipt is authoritative. Preparation state can become stale during a run
and may not choose a result, reward or route.

## Headless baseline flow

1. Integration initializes a valid v1 profile before exposing a ready Gearbox.
2. Preparation obtains the finite view and canonical catalog entries only.
3. It may start only `current-first-clear` or `cleared-replayable` configured
   levels; locked/not-configured stops before Base.
4. Base failure/cancel/error makes no progression call.
5. Passed Post calls progression, then the required save.
6. Save failure is retryable and cannot publish completed success.
7. The baseline performs no handoff, reward, navigation or result-UI action.

Raw cursor values such as `10` or `51` never display level 11/52. They project
to configured level 10 (index `9`) plus completed campaign.

## Loading and deferred legacy state

The public view exists only after valid initialization. A safe missing or
nonnumeric legacy value may create the normal cursor-0 profile after save.
Negative/unsafe/non-finite legacy data yields `legacy-policy-deferred`: keep the
selector unready, expose diagnostics to integration/Lab and do not silently
show a fresh profile. The raw value is untouched.

## Future visible work and QC

If the project later approves selector/map/result presentation, its owner must
prepare a QC Target Output Pack and Resource Report before implementation, then
capture actual Cocos Browser Preview in Google Chrome at the approved landscape
`960 x 540` scenario with responsive safe-area variants. Static PNGs are target
evidence, not runtime config or approval of mechanics.

Potential future states are fresh level 1, locked next entry, non-final unlock,
final completion, completed replay and unchanged selection after failure/cancel.
Exact copy, art, hit targets, motion, audio and route timing stay outside this
retention domain.
