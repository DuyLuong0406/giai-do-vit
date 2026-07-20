# User-provided portrait visual targets — 2026-07-20

## Authority and allowed use

This set contains eleven project-owner-provided PNG checkpoints. Their stable evidence IDs are `USER-PORTRAIT-001` through `USER-PORTRAIT-011`.

- Authority: `visual-reference`.
- Usage: `reference-and-qc-only`.
- These images may define bounded player-visible comparison targets after a production scenario exists.
- They are not executable level configuration, complete board geometry, persistence evidence, interaction traces, production art, or a source of Cocos assets.
- Visible pixels are observations. A state transition, mechanic, reward grant, unlock rule, timing, input rule, or hidden object inferred from those pixels remains unknown unless supported by the immutable compiled build or separate evidence.

Integrity was independently checked against `.agent-work/intake/user-portrait-targets-20260720.json`: 11/11 byte counts, PNG dimensions, and SHA-256 values match; all eleven hashes are unique. The normalized records and per-image claim limits are in [manifest.json](manifest.json).

## Coverage boundary

The set is partial:

- level 3: selector, displayed progress 0%, 31%, and 84%, plus a first-clear result;
- level 4: selector, displayed progress 0% and 68%, plus a first-clear result with visible confetti;
- level 5: selector and first-clear result only; **no level-5 gameplay image is supplied**;
- levels 1–2 and 6 onward: no checkpoint in this set.

`USER-PORTRAIT-004` includes Chrome controls and an address bar above the game image. Browser chrome is not part of the game target; a later QC Target Output Pack must record an approved crop/normalization before pixel comparison. Several gameplay/result images clip or obscure portions of the board, so they cannot define complete geometry or a 100% gameplay state.

## Safe shared observations

Across the supplied frames, the visible presentation is portrait, Vietnamese, cyan/light-blue, glossy and heavily outlined. Selectors for levels 3–5 share the same visible template. Gameplay frames for levels 3–4 show the source-like color families, close control, level chip, progress label, three visible three-hole boxes at the sampled start states, screws, gray holes, and layered plate silhouettes. First-clear frames show the supplied-style victory panel, `X2`, and `Tiếp tục`; one level-4 frame contains confetti.

These shared observations support visual comparison only. They do not establish that the selector controls work, that the boxes/tray follow a particular rule, that displayed percentages use a particular formula, that `X2` was granted or persisted, or that the visible level number maps to any approved project catalog entry.
