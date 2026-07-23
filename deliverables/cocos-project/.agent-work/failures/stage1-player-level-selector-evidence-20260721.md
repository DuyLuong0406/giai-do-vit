# Stage 1 developer evidence — player level selection and progression states

Recorded on 2026-07-21 from the developer's current instruction and three
attached portrait screenshots. This input supplements the corrected Gate 0
reference; it does not restore any withdrawn reference package.

## Developer instruction

The player progression is presented through the illustrated level selector.
The level-selection screen and the **Thử thách** action belong to Gearbox:

- the player browses to the desired configured level;
- if that level is playable, pressing **Thử thách** enters the Base Layer;
- if that level is locked, the button is disabled and cannot enter Base.

The requested documentation and work plan must reflect this ownership before
implementation continues.

## Supplied evidence

| Evidence ID | Source attachment | Visible state | Required interpretation |
| --- | --- | --- | --- |
| `USER-SELECTOR-STATE-001` | `C:/Users/CPU13197/AppData/Local/Temp/codex-clipboard-34d79179-b0bc-405f-9999-21c582c4a58b.png` | Level 7, message **Chưa mở khóa**, grey challenge button | selected level is locked; challenge is disabled; Base must not be called |
| `USER-SELECTOR-STATE-002` | `C:/Users/CPU13197/AppData/Local/Temp/codex-clipboard-1ae7091a-6c26-42cf-876f-28f437722c32.png` | Level 6, green **Thử thách** button | selected level is currently playable; challenge may start Base |
| `USER-SELECTOR-STATE-003` | `C:/Users/CPU13197/AppData/Local/Temp/codex-clipboard-9daccc6a-3710-49b7-bb95-99754cae6d4a.png` | Level 1, message **Đã vượt ải**, green **Thử thách** button | selected level is completed and replayable; challenge may start Base |

All three screenshots also show left/right browsing, the selected-level label,
a board preview, and a first-clear reward panel marked `X2`. The screenshots
authorize those visible reference facts only. They do **not** by themselves
freeze reward currency, grant amount, wallet behavior, save format, migration,
animation, audio, or exact pixel-tolerance acceptance.

## Architecture interpretation required by project rules

- Gearbox Preparation owns the selector presentation, browsing intent,
  challenge-button enablement, and the final pre-Base availability check.
- The independent Base Layer still receives only immutable run input and owns
  no selector or unlock state.
- A separate level-progression capability owns private campaign facts and
  answers whether each configured level is `locked`, `playable`, or
  `completed/replayable`. Gearbox consumes that capability; it does not mutate
  another layer's private state directly. Durability, storage schema, save
  ordering, and migration remain separate decisions not proven by these
  screenshots.
- Gearbox Post may submit a passed factual run to the progression command after
  the shared contract is frozen. Failed/cancelled runs do not advance progress.
- The finite catalog remains exactly configured indices `0..9`; browsing or
  state must never manufacture an absent configured level.

## Stage consequence

The completed zero-downstream-effect Gearbox contract predates this evidence
and must be preserved as history, invalidated, and replaced through a linked
corrective task. Gate 1 and Stage 2 remain closed until Reference, Project,
Neutral contracts, Gearbox, and level-progression owners reconcile this input,
run focused tests, and pass independent coherence review.
