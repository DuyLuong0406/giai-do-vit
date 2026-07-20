# Level progression user flow

1. Launch reads progression and opens selection at the highest unlocked level.
2. Left/right arrow handlers browse indices 0…50; initialization/progression is not clamped.
3. Start is available only for unlocked selections; later selections show locked state.
4. A first clear advances exactly one index and the result screen advertises `X2`.
5. Continue returns to selection at the newly unlocked level.
6. A replay clear returns without advancement or first-clear reward.
7. Failure action and confirmed exit return to selection without advancement. Normal failure opens selection at `C_Game.curIndex`/highest unlocked, not a direct retry.
8. Clearing index 50 persists index 51 and returns to a selector state that statically permits display level 52.

Runtime observes fresh-session selector level 1, locked level 2, browse bound level 51, in-session first-clear unlock of level 2, replay without the first-clear panel, and failure/exit returning without a visible advance. No storage was inspected or modified: reload persistence, malformed/negative/numeric-prefix parsing and initialized index 51/display level 52 remain static-only. There is no player-facing reset flow.

The portrait selector/result images labeled levels 3–5 are visual samples only. Because they contain no ordered actions or storage inspection, they cannot extend this user flow or prove unlock, continue, save, reward, or replay behavior.
