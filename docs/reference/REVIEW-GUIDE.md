# Stage 0 Reference authority-rebase review guide

## Phase objective and expected end state

Review the corrective Reference rebase after withdrawal of the former supplement. The expected end state is:

- only the immutable original package, its verified provider archive, direct developer instructions, original-build runtime evidence, and eleven separately supplied portrait PNGs remain current evidence;
- the withdrawn supplement is absent, its two derived target records are deleted, and its package IDs/hashes/aliases/mechanics/coverage are not live;
- original source facts remain: eight serialized layouts, 104 plates, 393 holes, and exact post-level-8 mapping formula/order;
- `REF-RT-001..011` remain bounded original-build visual/game-feel evidence; `REF-RT-012` is console-only;
- `USER-PORTRAIT-001..011` are integrity-verified Reference/QC-only images with partial levels 3–5 coverage, no level-5 gameplay, and a recorded browser-chrome limitation;
- direct product intent remains approximate—about ten config-loaded levels and about thirty minutes first-clear—without approval of an exact catalog, digest, timing table, geometry, mechanics, or terminal progression rule;
- Stage 1 remains closed pending corrected Gate 0 review and downstream revalidation.

## Critical decisions and risks

1. Accept `exact-observable-clone` as bounded observable parity, not hidden/original-source identity.
2. Accept the source runtime mapping exactly: zero-based `curIndex > 7 ? curIndex % 7 + 1 : curIndex`; displayed levels 9–15 map to `Customs3, Customs4, Customs5, Customs6, Customs7, Customs8, Customs2`, then repeat.
3. Do not convert “approximately ten / approximately thirty minutes” into exactly ten IDs, 1,800 seconds, per-level durations, or two invented layouts.
4. Require every future playable level to resolve from validated project-owned config; images, browser crops, runtime output, previous output, and implicit generation/repetition cannot fill missing config.
5. Accept that portrait stills prove visible samples only. They do not prove transitions, input, matching/routing, progress formula, reward grants, persistence, complete geometry, or catalog mapping.
6. Record QC crop/scale/scenario normalization before comparing variable-size portrait images, especially browser-chrome `USER-PORTRAIT-004` and clipped/obscured gameplay/result frames.

## Ordered review path

1. [INTAKE.md](INTAKE.md) — confirm all corrective acceptance IDs pass only within Reference ownership, the raw/derived withdrawal boundary is explicit, and no Stage 1 approval is implied.
2. [REFERENCE-ANALYSIS.md](REFERENCE-ANALYSIS.md) and [CONFLICTS.md](CONFLICTS.md) — confirm the current conclusion retains source/runtime facts, invalidates historical `REF-CON-010..017`, and leaves exact project decisions pending.
3. [SOURCES.md](SOURCES.md) — confirm authority order: original build/assets, direct approximate intent, portrait visual evidence, then non-authoritative mirror material.
4. [portrait README](evidence/user-portrait-targets-20260720/README.md) and [manifest](evidence/user-portrait-targets-20260720/manifest.json) — verify 11 stable IDs, bytes/dimensions/hashes, per-image observations/unknowns, no level-5 gameplay, and browser-chrome/clipping limits.
5. [runtime checkpoint ledger](product/RUNTIME-CHECKPOINTS.md) and [runtime manifest](evidence/runtime/capture-manifest.json) — confirm build hash `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`, 720×1280 DPR1 portrait, `001..011` bounded visual/game-feel, and `012` console-only.
6. [LEVEL-EVIDENCE.md](base-layer/LEVEL-EVIDENCE.md), [source-layout-census.json](base-layer/source-layout-census.json), and [source-config-census.json](base-layer/source-config-census.json) — confirm eight layouts/104 plates/393 holes, exact repeat sequence, config-only safety boundary, and absence of an approved exact project catalog.
7. [ELEMENT-CONFIG-MAP.md](base-layer/ELEMENT-CONFIG-MAP.md), [VISUAL-AUDIT.md](base-layer/VISUAL-AUDIT.md), and [ASSET-AUDIT.md](base-layer/ASSET-AUDIT.md) — confirm portrait pixels add no executable element, geometry, SpriteFrame, font, or production asset.
8. [GAME-FLOW.md](product/GAME-FLOW.md), [PREPARATION.md](gearbox/PREPARATION.md), [POST.md](gearbox/POST.md), and [level-progression](retention/level-progression/BEHAVIOR.md) — confirm portrait stills do not extend behavior, transitions, progression, or transactions.
9. Reference private corrective receipt under `.agent-work/layers/reference/receipts/` — confirm changed-path inventory, input/runtime/portrait hashes, validator commands/results, and no lifecycle/git mutation by the Reference worker.

## Verification commands and expected results

Run from the game Git root `D:\workspace\cocos-games\giai-do-vit`.

1. Original package intake:

   ```powershell
   node tools\validate-reference-package.mjs --package inputs\game-reference --json
   ```

   Expected: `valid-with-gaps`, zero errors, zero warnings; missing original source/GD/user-flow/product-link remain truthful gaps.

2. Layered Stage 0 docs:

   ```powershell
   node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
   ```

   Expected: PASS for the current docs tree.

3. Machine-readable evidence:

   ```powershell
   Get-Content docs\reference\base-layer\source-config-census.json -Raw | ConvertFrom-Json | Out-Null
   Get-Content docs\reference\base-layer\source-layout-census.json -Raw | ConvertFrom-Json | Out-Null
   Get-Content docs\reference\evidence\user-portrait-targets-20260720\manifest.json -Raw | ConvertFrom-Json | Out-Null
   ```

   Expected: all parse without error; source totals are 8/104/393 and portrait integrity is 11/11 with eleven unique hashes.

4. Withdrawal boundary:

   ```powershell
   if (Test-Path inputs\game-reference-supplement-20260720) { throw 'withdrawn raw supplement was recreated' }
   if (Test-Path docs\reference\evidence\targets-20260720) { throw 'withdrawn derived targets still exist' }
   ```

   Expected: no output/error.

5. Portrait integrity: recompute every PNG byte count, dimensions, and SHA-256 against the normalized manifest.

   Expected: 11 files checked, 11 byte matches, 11 dimension matches, 11 hash matches, 11 unique hashes. Do not crop or rewrite the evidence PNGs during this check.

6. Authority/link scan:

   ```powershell
   rg -n "giai-do-vit-level-targets-20260720|TARGET-20260720-|IMG-TGT-|QC-TARGET-|REF-TARGET-001" docs\reference --glob '!REVIEW-GUIDE.md'
   ```

   Expected: no live Reference match. Explicit historical withdrawal wording may name only superseded record ranges, not revive their content.

7. Input/runtime immutability and changed-scope diff:

   ```powershell
   git diff -- inputs\game-reference docs\reference\evidence\runtime
   git diff --check -- docs\reference .agent-work\layers\reference
   ```

   Expected: no raw input/runtime diff; no whitespace errors in Reference-owned changes.

## Known limitations and out of scope

- Original authoring source, GD, authored flow, product URL, standalone font identity, audible mix, exact timing tolerance, true sub-frame race behavior, storage injection/reload evidence, and complete portal failure coverage remain unavailable.
- Portrait coverage is partial and still-image-only: no level-5 gameplay, no portrait levels 1–2 or 6+, browser chrome in one frame, and clipped/obscured boards.
- Exact project catalog/content, any future mechanics, balance/pacing table, persistence contract, and downstream implementation are not approved here.
- Generated Cocos 2 runtime files/vendor modules and immutable runtime JPEGs do not need deep review beyond pinned hashes/inventory.
- This Reference worker does not edit Project/QC/Base implementation outputs, task lifecycle, git branches, commits, or framework files.

## Handoff state

No corrective stage commit is created by this layer worker; the orchestrator owns lifecycle and commit handoff. The next unopened gate is corrected developer Gate 0 approval. Stage 1 and later stages remain closed until downstream invalidations are revalidated against this authority set.
