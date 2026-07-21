# Level progression user flow

## Developer-authoritative selector flow

1. Gearbox Preparation reads the approved progression capability and opens a
   configured selector state.
2. Left/right browsing changes the ephemeral selected configured level and
   refreshes its level label, illustrated preview, and progression
   presentation. Browsing alone does not mutate private progression facts.
3. A locked selection shows `Chưa mở khóa` and a disabled `Thử thách`; pressing
   the disabled action must not enter Base (`USER-SELECTOR-STATE-001`).
4. A current/playable selection shows an enabled green `Thử thách`; after a
   final availability check, Preparation may start Base
   (`USER-SELECTOR-STATE-002`).
5. A completed selection shows `Đã vượt ải` and an enabled green `Thử thách`;
   after the same check, Preparation may start a replay run
   (`USER-SELECTOR-STATE-003`).
6. After shared contracts are frozen, Post may submit a factual passed run to
   the progression command. Failed and cancelled runs do not advance progress.
7. Only configured indices `0..9` participate. Browsing and progression never
   synthesize an absent level.

The images show selected labels, previews, and arrow surfaces. Level 1 shows
only the right arrow at the sampled lower bound; Levels 6 and 7 show both. They
do not prove click handling, exact browse bounds, animation, concurrency, or
responsive behavior; those require actual Cocos Preview tests.

Every new frame shows the `X2` panel, including locked and completed states.
That is visible reference only and does not enter this flow as an economy,
grant, save, or migration operation.

The stills do not establish storage durability; persistence requirements,
schema, slot/version, save order, recovery, and migration remain separately
owned Project/implementation decisions.

## Original-build compatibility flow

The compiled build initializes from a scalar highest-unlocked index, lets
arrows browse `0..50`, enables start only at or below that index, advances one
index on first clear, and returns without advancement on replay/failure/exit.
Its unclamped index-51 behavior and permissive parser remain source
compatibility evidence only and do not override the finite project boundary or
freeze project persistence.
