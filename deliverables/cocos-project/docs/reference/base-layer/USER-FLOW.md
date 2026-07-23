# Base Layer player flow

## `REF-FLOW-BL-001` — Run initialization

Entry: selected level index. Instantiate mapped layout, assign triple-balanced colors, calculate counts/queue, initialize three target boxes and five-slot tray, start background loop, show level/progress labels and activate physics window. Observable result: playable board at 0%.

Status: clean level 1/2 boards observed in `REF-RT-003`; random distribution and formal launch timing remain unmeasured.

## `REF-FLOW-BL-002` — Accepted screw

Entry: exposed live screw. Tap -> reserve matching target slot if present, otherwise reserve tray slot -> remove board screw -> animate transfer -> commit destination -> optional tray drain. Observable result: screw appears in destination and board plate may begin moving.

Status: matching target and nonmatching tray transfers observed in `REF-RT-004`/`006`; exact easing, event order and touch locking remain constrained.

## `REF-FLOW-BL-003` — Rejected screw

Entry: live screw overlapped by higher plate. Tap -> no state mutation -> ban sound and horizontal shake. Observable result: screw remains.

Status: rejection shake and unchanged screw observed in `REF-RT-005`; exact amplitude/cycle/audio remain unmeasured.

## `REF-FLOW-BL-004` — Box completion

Entry: target box with two committed screws. Third commit -> shake/depart -> decrement remaining by three -> replace with next queued target -> auto-drain tray -> recalculate progress and plate visibility. Observable result: new box/progress and potentially shifted board.

Status: fill, shake, departure, replacement and later progress observed in `REF-RT-007`; plate response and exact timing remain unisolated.

## `REF-FLOW-BL-005` — Pass

Entry: final target group completes. Progress reaches 100%, gameplay listeners detach and factual pass returns to Post. Base Layer does not grant rewards or unlock levels.

Status: progress milestones, 100% and first-clear presentation observed in `REF-RT-008`; exact terminal order/audio remain unmeasured.

## `REF-FLOW-BL-006` — Fail

Entry: tray with four committed slots and no outstanding reservation that could suppress fullness. Fifth screw commits -> `checkIsFull(true)` confirms five committed slots and zero reservations -> listeners detach, destinations disable and factual fail returns to Post. The true queued auto-drain/sub-frame reservation race remains runtime-unobserved.

Status: sequential fifth-screw failure observed in `REF-RT-010`; simultaneous race behavior remains compiled-static only.

## `REF-FLOW-BL-007` — Cancel

Entry: active run. Exit request is presented by orchestration UI; confirmation destroys run layout and returns factual cancellation without progression mutation.

Status: modal, cancel/resume and confirm/selector routes observed in `REF-RT-011`; pause/input blocking was not tested.

## Portrait checkpoint limit

`USER-PORTRAIT-002..004` and `007..008` are sampled gameplay images labeled levels 3 and 4. They show displayed progress and visible board/box states, but no ordered interaction trace; they cannot close or alter any `REF-FLOW-BL-*` transition. Level 5 has no gameplay image. The portrait result frames obscure the terminal board and do not prove pass causality, reward commit, or continue routing.
