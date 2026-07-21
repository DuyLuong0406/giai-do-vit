# Gearbox Preparation reference

Status: developer-authoritative selector-state evidence frozen for downstream
contract reconciliation; no runtime implementation or player-visible PASS is
authorized by this document.

## Purpose and ownership boundary

Preparation owns the level-selector presentation, left/right browsing intent,
selected-level label and illustrated preview, challenge enablement, final
availability check, and construction of the immutable Base run input. It
queries the level-progression capability but does not own or directly mutate
private campaign/progression facts. It does not interpret a completed run.

Base starts only after an enabled challenge is revalidated. Base owns no lock,
completion, replay, selector, reward, or progression state. The selector stills
do not decide whether or how progression is persisted.

## Developer-authoritative selector states — 2026-07-21

| Evidence | Selected label and visible state | Required Preparation behavior |
| --- | --- | --- |
| `USER-SELECTOR-STATE-001` | `Cấp độ 7`, `Chưa mở khóa`, grey `Thử thách`, both arrows | Present locked/disabled; challenge cannot invoke Base. |
| `USER-SELECTOR-STATE-002` | `Cấp độ 6`, green `Thử thách`, both arrows | Present current/playable; enabled challenge may invoke Base after a final availability check. |
| `USER-SELECTOR-STATE-003` | `Cấp độ 1`, `Đã vượt ải`, green `Thử thách`, right arrow only | Present completed/replayable; enabled challenge may invoke a replay Base run after the same check. |

All three show an illustrated board preview and `X2` first-clear panel. The
preview and label change are part of selector presentation, but the stills do
not define preview-to-config construction, arrow hitboxes, pressed states, or
browse/start animation. `X2` is visible reference only and cannot affect
challenge enablement by inference.

Preparation may browse/classify only exact configured project indices `0..9`.
An absent catalog entry must fail closed before Base; it cannot be synthesized
from a screenshot, preview, prior output, modulo, clamp, or generated default.

## Original compiled-build sequence

The original build provides compatibility evidence for this sequence:

1. Read scalar local-storage key `C_Screw` with `parseInt(value) || 0`.
2. Initialize the selector at that index.
3. Browse with arrows and compare the selection to the highest unlocked index.
4. Show locked presentation for later indices; start only an unlocked level.
5. Resolve a source layout, construct colors/boxes/tray, and enter gameplay.

The original arrow range `0..50`, unbounded initialization, and modulo layout
repeat are source-build facts only. They do not override the current finite
configured project boundary `0..9` or authorize a fallback.

## Run-input evidence boundary

This evidence adds no field to the current immutable Base input. Preparation
must translate the selected allowed catalog entry into the separately approved
Neutral/Base contract and must not pass selector UI, completion, replay,
reward, or private progression facts into Base. Deterministic randomness remains an
existing Base contract concern, not a selector screenshot claim.

## Presentation gaps

The normalized files and hashes are in
[user-selector-progression-20260721](../evidence/user-selector-progression-20260721/README.md).
Exact pressed/disabled hit behavior, preview data source, responsive placement,
font identity, transition timing, audio, and Cocos Browser Preview parity have
not been measured. These require later producer implementation and independent
QC; the three stills are not a runtime PASS.
