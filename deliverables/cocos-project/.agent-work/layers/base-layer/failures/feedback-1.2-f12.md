# Feedback 1.2 Base Layer failure evidence

## Why the prior task is superseded

Feedback 1.2 and packed-prefab inspection exposed player-visible Base Layer
differences after `corrective-feedback-1-1-base-layer`. The completed task must
remain historical and be invalidated; these findings belong to a linked
corrective task owned by the same stable Base writer.

This document is failure/correction evidence only. It makes no visual PASS,
screenshot PASS, pixel-parity or developer-approval claim.

## Corrective findings

- `F12-LAYOUT-001`: supplied board and target-box surfaces are half frames. The
  Cocos projection must compose mirrored and normal children at seam anchor
  `(0, 0.5)`. HUD anchors must derive from the current fixed-width visible
  height so title, close, boxes, tray, progress and background split remain
  visible on narrow and tall portrait viewports.
- `F12-EXIT-001`: exit confirmation must use the exact Vietnamese copy, supplied
  broken-heart and inset art, exact source button roles, exact packed geometry,
  and sliced panel borders. Green `Từ bỏ` confirms cancellation; yellow
  `Tiếp tục` dismisses the modal.
- `F12-RESULT-001`: first-clear win, replay win and fail use different packed
  result layouts. Reward/X2 appears only on first-clear. Replay/fail must not
  invent reward-status copy. Dome and compact panels require their exact
  supplied SpriteFrames and nine-slice borders; the terminal board remains
  mounted behind the dim overlay until the result action.
- `F12-MOTION-001`: native `PhysicsSystem2D` bodies/colliders and support anchors
  own falling/tilting motion. Rapid same-hole input is idempotent, distinct
  holes may transfer concurrently, and screws already settled in tray/box are
  no longer interactive. Physics fixtures must be removed/frozen during
  retained terminal teardown.

## Implemented corrective state awaiting external confirmation

- Native physics is configured with gravity `(0, -320)`, fixed timestep `1/60`
  and maximum two substeps; fake velocity/angle integration is absent.
- The responsive HUD uses one top-relative layout for initial placement,
  synchronization, transfer, replacement, drain, progress and background split.
- Result/exit panels use supplied art with source cap insets. Flat result and
  reward tile SpriteFrames are serialized in both `BaseLayerLab.scene` and
  `GearboxLab.scene` through Cocos Skills.
- Victory result VFX deterministically reproduces the supplied one-shot clip:
  three delayed 13-frame yanhua bursts plus two delayed nine-frame caidai
  sequences. The legacy duplicate static final-frame overlay is removed and
  dismiss teardown stops every descendant sequence tween.
- Focused Base adapter/component verification currently reports 20 passed,
  0 failed.

## Required verification boundary

Logic-only QC may verify deterministic logic, runtime wiring and build/boot
checks. It must not assert visual fidelity. The developer's later manual visual
confirmation remains separate and does not rewrite this corrective history.
