# Review Guide — Stage 0 level target catalog

## Objective and expected end state

Review the fifteen developer-supplied images as an immutable, traceable QC
baseline for a ten-level, configuration-driven product. The expected end state
is that every image has exact metadata and an observable checkpoint, duplicate
evidence is honest, Levels 1–10 have explicit coverage status, and no one can
mistake screenshots for runtime config or Cocos implementation evidence.

## Critical decisions and risks

1. Images 12–14 are three supplied files but one byte-identical visual state.
2. Levels 6–9 have progression-map evidence only; Level 10 has no supplied
   image.
3. The screenshots conflict materially with the original compiled package:
   tray/targets, timer, rotation, locks, English copy, `+50` coin presentation,
   progression bounds and orientation all need replacement Gate 0 decisions.
4. The source image dimensions are not proven browser viewports.
5. Twenty-percent freedom applies only where references are silent and cannot
   resolve any mechanic, timing, balance or economy conflict.
6. This headless catalog passing does not make runtime resources ready and does
   not approve any future player-visible task.

## Ordered review path

1. [TARGET-OUTPUT.md](TARGET-OUTPUT.md) — confirm the authority boundary,
   conflict table, observable checkpoints, Chrome protocol and ten-level
   visual/game-feel/balance matrix.
2. [TARGET-MANIFEST.json](TARGET-MANIFEST.json) — confirm all 15 paths,
   dimensions, byte counts, hashes, duplicate aliases and Level 1–10 coverage.
3. [RESOURCE-REPORT.md](RESOURCE-REPORT.md) — confirm target-reference
   availability is separated from blocked runtime resource readiness.
4. `inputs/game-reference-supplement-20260720/manifest.yaml` and
   `brief/REQUEST.md` — confirm package authority and the developer's ten-level,
   approximately-thirty-minute, config-only requirement.
5. `docs/reference/base-layer/ASSET-AUDIT.md`, `docs/base-layer/GD.md` and
   `docs/project/SCOPE.md` — confirm every old-bundle/new-target conflict is
   routed to its owner rather than silently resolved inside QC.
6. `.agent-work/layers/quality-control/receipts/` and the active task manifest —
   confirm the stable quality-control owner changed only `docs/quality` and its
   private layer state.

## Verification

Run from the game Git root:

```powershell
Get-Content -Raw docs\quality\stage0-level-config-baseline\TARGET-MANIFEST.json |
  ConvertFrom-Json | Select-Object catalogId
```

Expected: JSON parses and `catalogId` is `stage0-level-config-baseline`.

```powershell
Add-Type -AssemblyName System.Drawing
Get-ChildItem inputs\game-reference-supplement-20260720\visuals\*.png |
  Sort-Object Name | ForEach-Object {
    $image = [System.Drawing.Image]::FromFile($_.FullName)
    [PSCustomObject]@{
      File = $_.Name
      Bytes = $_.Length
      Width = $image.Width
      Height = $image.Height
      Sha256 = (Get-FileHash -Algorithm SHA256 -LiteralPath $_.FullName).Hash.ToLowerInvariant()
    }
    $image.Dispose()
  }
```

Expected: 15 rows match `TARGET-MANIFEST.json`; rows 12–14 each show 73,829
bytes, 968×541 and SHA-256
`a1a9cc342f936940154b05a1f44fe29413f875f005e20193dd5798b5cd36c5e2`.

```powershell
node tools\validate-reference-package.mjs `
  --package inputs\game-reference-supplement-20260720 --json
```

Expected: `valid-with-gaps`, zero errors; gaps remain declared for missing
source/user-flow/product-link and partial design/visual coverage.

```powershell
node tools\agent-workspace.mjs validate --project . --full --json
```

Expected: `valid: true`, no ownership or task-lifecycle errors.

Manual review: open all 15 PNGs at 100%, verify each observation in the target
table, and confirm Level 5 result images 12–14 are visually identical. No Cocos
or Chrome `PASS` is expected in this Stage 0 task.

## Limitations and next gate

- No Cocos runtime, Browser Preview capture, Chrome comparison round or final
  quality verdict exists yet.
- No gameplay image is supplied for Levels 6–10; the map covers only nodes
  6–9. Level 10 has no visual target.
- Still images do not define animation, input timing, audio, VFX, physics,
  countdown behavior, economy semantics or exact browser viewport.
- Generated/vendor Cocos cache files and raw reference packages require no deep
  implementation review and must remain unchanged.
- The stage commit is owned and recorded by the orchestrator after all reopened
  Stage 0 owner work is integrated.
- The next unopened gate is the **replacement Gate 0**. Stage 1 remains closed
  until the developer approves the reconciled target/config/GD baseline.
