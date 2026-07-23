# Giai Do Vit - Stage 3 selector art authority decision

## Decision and exact developer authority

| Field | Value |
| --- | --- |
| Decision date | `2026-07-22` |
| Exact developer authority | `nếu có missing và đối tượng đó quan trọng, hãy báo cho mình biết, còn ngược lại thì tự động qua bước tiếp theo xem như art đã được approve.` |
| Current audit result | **Important missing assets = NONE** |
| Approved lane | **Reuse-only selector art inventory, conditional on the machine checks below** |
| Not approved here | Layout, Cocos UI/runtime, visual QC, Gate 3 or Stage 4 |

The sentence above delegates one narrow automatic art decision. It does not
approve an unknown inventory or hash in advance. The subsequent stable Gearbox
inventory task may stamp decision ID
`stage3-selector-art-delegated-auto-approval-20260722` only after every
condition in this document passes and the exact inventory content hash is
persisted in its receipt.

## Exhaustive supplied-input audit result

The read-only audit traced the compiled normal-mode `CustomsView` selector to
ten unique supplied PNG roles: background, main shell, Challenge button,
selector preview composite, first-clear panel, reward tile, reward token,
navigation arrow, locked callout and completed callout. One byte-exact source
PNG is already imported by the Base resource bundle and nine are supplied but
not yet imported for Gearbox. The normal selector uses the same preview
composite across levels; it does not require ten separate level-preview images.

Disabled Challenge reuses the supplied button bitmap with a grayscale material,
and pressed feedback uses scale. Vietnamese labels and level values are runtime
text using the source's system/default-font behavior. Background fills and
other plain layout surfaces may use runtime Cocos primitives. Therefore:

- important missing assets: **NONE**;
- required generated or reskinned assets: **NONE**;
- missing font binary: **not an asset blocker**;
- per-level preview generation: **not authorized and not required**; and
- image generation, reskinning and style-proof generation: **out of scope**.

This is a reuse-only exception. It authorizes byte-exact supplied PNG reuse plus
runtime text/primitives; it is not a general style lock and grants no authority
to generate, redraw, reinterpret or substitute art.

## Conditional automatic approval contract

The Gearbox inventory task must publish its semantic inventory/report before
any `layout-spec.json`, Cocos UI mutation or art import. Automatic approval is
valid only when all of these facts are true in the same frozen inventory:

1. semantic element coverage is exactly `100%` for every required selector
   element and every `playable`, `completed-replayable` and `locked` state;
2. unresolved questions and `needs-clarification` elements are both exactly
   zero;
3. every included element has confidence at least `0.8`;
4. important missing assets remain exactly `NONE`;
5. every reused PNG is bound to its supplied source path, byte count and
   SHA-256, and runtime text/primitives are identified explicitly;
6. the exact canonical inventory content hash is computed and recorded with
   decision ID `stage3-selector-art-delegated-auto-approval-20260722`; and
7. the inventory/report validator's approved-content requirement passes
   without changing any semantic inventory content after hashing.

If any condition fails, this delegation does not approve the inventory. The
Gearbox owner must stop before layout/runtime work and report the important
missing asset or exact clarification needed to the developer. A later content
change requires a new hash and a fresh evaluation of all seven conditions.

## Current ownership routing

The current workspace routes the later work without widening Project authority:

- Gearbox owns `assets/app/gearbox`, `docs/gearbox`, `test/gearbox`,
  `.game-art/ui/gearbox-selector`, `extensions/gearbox-lab` and
  `docs/evidence/gearbox/selector-ui`;
- Integration owns the adjacent Creator-generated
  `assets/app/gearbox.meta`; and
- this Project task owns only its listed `docs/project` outputs and private
  `.agent-work/layers/project` evidence.

The Gearbox owner may audit/import only after the conditional inventory decision
is stamped. Production bootstrap/settings changes remain separately routed to
Integration. No task may hand-author Cocos metadata or scene serialization.

## Explicit non-claims and next boundary

This record does not itself contain or approve the future inventory hash. It
does not approve layout measurements, responsive behavior, hitboxes, animation,
audio, scene/prefab construction, runtime smoke, visual fidelity, a machine QC
`PASS`, Gate 3 or Stage 4. Logic-only QC and the exact-commit snapshot policy
remain unchanged. Gate 3 stays closed until the later Gearbox UI/Lab/runtime
bundle has owner evidence and the developer makes a separate gate decision.

