# Developer-authoritative level-selector evidence — 2026-07-21

## Provenance and integrity

This evidence set contains three PNG attachments supplied directly by the
project owner on 2026-07-21. Each stored file is an exact byte-for-byte copy
of its temporary attachment; no crop, resize, recompression, recolor, or
annotation was applied. All three attachments were inspected at original
detail before normalization.

| Evidence ID | Stable file | Developer-authoritative state | Bytes | Dimensions | SHA-256 |
| --- | --- | --- | ---: | ---: | --- |
| `USER-SELECTOR-STATE-001` | [locked-level-07.png](locked-level-07.png) | Level 7 is locked; challenge is disabled; Base must not start. | 198,034 | 568×876 | `40feeaba1c23703d5b5e8ab67c20b27884029354760b5462f643a5a4f84cb8b9` |
| `USER-SELECTOR-STATE-002` | [playable-level-06.png](playable-level-06.png) | Level 6 is the current playable selection; challenge is enabled. | 306,825 | 570×861 | `dbd5f3cd4cc008ea3cd966db0ff07c577ac8cd89cae7dbd2f0d5ef51200aff2e` |
| `USER-SELECTOR-STATE-003` | [completed-level-01.png](completed-level-01.png) | Level 1 is completed and replayable; challenge is enabled. | 305,904 | 558×863 | `7e45f45d6724c1c58d5622ff3013fa117798065d6ad5ccf15651c9777102ce9d` |

Machine-readable integrity, observations, and limits are in
[manifest.json](manifest.json).

## Frozen selector-state observations

- `USER-SELECTOR-STATE-001` visibly labels `Cấp độ 7`, shows the message
  `Chưa mở khóa`, presents both left and right arrows, and renders the
  `Thử thách` button greyed out.
- `USER-SELECTOR-STATE-002` visibly labels `Cấp độ 6`, presents both arrows,
  and renders `Thử thách` as a green enabled action. No locked/completed
  status callout is visible in the sampled frame.
- `USER-SELECTOR-STATE-003` visibly labels `Cấp độ 1`, shows `Đã vượt ải`,
  renders `Thử thách` as a green enabled replay action, and shows only the
  right arrow in this lower-bound sample.
- Every frame contains a selected-level label, an illustrated board preview,
  selector arrow surfaces as applicable at the sampled bound, and the
  first-clear presentation text/icon marked `X2`.

The project owner's accompanying instruction supplies the state semantics:
locked means disabled with no Base invocation; current/playable means enabled;
completed means replayable and enabled. The still pixels alone do not prove an
input transition, so browse/start behavior must be tested later in the actual
Cocos Browser Preview.

## Architecture boundary

- Gearbox Preparation owns this selector presentation, left/right browsing,
  selected-level label/preview, challenge enablement, and the final
  availability check immediately before it starts Base.
- The level-progression retention feature owns its private campaign/progression
  facts and exposes them only through the approved typed progression
  capability. Gearbox consumes that capability; it does not own or directly
  mutate retention state.
- Base owns no selector, lock, completion, replay, reward, or private
  progression facts. A locked selection must never produce a Base run.
- The finite project catalog remains exact configured indices `0..9`; neither
  browsing nor progression may manufacture an absent level.

## Authority limits and open gaps

Authority is `developer-authoritative-reference`; usage is
`reference-and-qc-only`. These images and the accompanying instruction support
the three selector-state meanings and ownership boundary above. They do not
supply executable level configuration, exact board-preview geometry, native
asset identity, responsive rules, hitboxes, pressed states, browse animation,
transition timing, audio, or pixel tolerances.

The screenshots do not prove storage durability. Whether and how the private
progression facts persist, including storage slot/version, schema, save order,
recovery, and migration, remains a separate Project/implementation decision.

`X2` is a visible reference fact only. Its presence in all three frames,
including the completed/replayable frame, must not be interpreted as reward
eligibility, currency, amount granted, wallet ownership, transaction success,
save ordering, persistence format, or migration behavior. Those matters remain
deferred to separately approved owner contracts and evidence.
