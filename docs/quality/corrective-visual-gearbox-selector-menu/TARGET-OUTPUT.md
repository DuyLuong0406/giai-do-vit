# Corrective Gearbox selector/menu target output

| Field | Value |
| --- | --- |
| Producer task / layer | `corrective-visual-gearbox-selector-menu` / `gearbox` |
| Failure authority | `.agent-work/layers/gearbox/failures/visual-review-selector-menu-20260723.md` (`VISUAL-GBX-UI-20260723`) |
| Acceptance IDs | `GBX-S3-UI-CATALOG-001`, `GBX-S3-UI-STATES-001`, `GBX-S3-UI-LOCKED-001`, `GBX-S3-UI-CHALLENGE-001`, `GBX-S3-UI-BASE-RETURN-001`, `GBX-S3-COCOS-LAB-001`, `GBX-S3-RUNTIME-BRIDGE-001`, `GBX-S3-IMPORT-001` |
| Evidence mode | `logic-only` (developer owns separate visual review) |
| Approval authority | `docs/project/QC-LOGIC-ONLY-ADOPTION-20260723.md`, SHA-256 `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d` |

## Observable correction checkpoints

* **Entry:** selector opens with the approved 720x1280 design space, UTF-8
  Vietnamese labels (`Tháo ốc`, `Nhấp vào mũi tên trái và phải để chọn cấp độ`,
  `Cấp độ {oneBasedLevel}`, `Tiền thưởng lần đầu`, `Thử thách`) and the approved
  background/shell hierarchy. No mojibake or question-mark replacement is
  acceptable.
* **Action:** indices 0..9 browse finitely from initial index 5. Completed 0..4
  and playable 5 are challenge-enabled; locked 6..9 are visibly disabled and
  never enter Base. The final same-index query authorizes every Challenge.
* **Result:** eligible Challenge calls the production Base adapter once with
  frozen `{ levelIndex, randomSeed }`; cancellation, factual failure and locked
  stop without Post effects; canonical pass preserves the typed output and
  performs the existing Post command/save/event/navigation order.
* **Error:** busy, cancellation, Base failure and malformed/stale state return
  typed traces, release busy state and emit no unapproved side effects.

## Deterministic fixture and objective checks

Configured indices are `0..9`; completed `0..4`; playable `5`; locked `6..9`;
initial selection `5`. Required objective evidence is three independent hashed
artifacts: logic tests/traces, production Cocos runtime markers, and a fresh
Web Mobile build plus standalone boot. QC records no screenshots, viewport
claims or subjective visual/game-feel/balance verdicts.

## Reference, layout and freedom boundary

The approved inventory set is `.game-art/ui/gearbox-selector/inventory-set.json`
with semantic hash
`sha256:4b670513fb8d80f783e0ba21d79655766e951fd1806220b574ec385cd66f1dae`.
The layout authority is `.game-art/ui/gearbox-selector/layout-spec.json`
(720x1280, centered anchors, no black bars/clipping, finite arrows). Creative
freedom is 20% for the developer's presentation review only; it cannot change
contracts, text encoding, design-space behavior, state mapping, timing,
balancing, hitboxes or resource identity.

## Review boundary

Visual fidelity and manual presentation approval remain developer-owned. This
target enables the producer correction and defines the objective logic/runtime/
build gate; it is not a visual PASS or a completed review round.
