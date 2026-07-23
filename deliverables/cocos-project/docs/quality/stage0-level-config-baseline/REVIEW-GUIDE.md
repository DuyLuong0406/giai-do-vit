# Review Guide - Stage 0 current-evidence QC targets

## Objective and expected end state

Review the rebased QC catalog against only the currently authorized original
runtime and eleven user portrait references. The expected end state is:

- REF-RT-001..011 are bounded visual/game-feel references;
- REF-RT-012 remains console-only with visualTarget=false;
- USER-PORTRAIT-001..011 are hash-bounded visible-composition targets;
- portrait coverage and gaps for Levels 1-10 are explicit;
- runtime viewport metadata is not applied to PNG canvases;
- production resource preflight remains blocked/not started;
- no Cocos, Chrome, quality-check or Gate 0 PASS is claimed.

Task handoff status: **FIX_READY**. The worker does not complete lifecycle,
stage files or create a commit.

## Critical decisions and risks

1. Runtime and portrait sources have different authority. Runtime supplies
   bounded generic behavior; portraits supply bounded visible composition.
   Neither silently fills gaps in the other.
2. Level 3 has selector, displayed 0%, 31%, 84%-browser and first-clear result
   portraits. Level 4 has selector, displayed 0%, 68% and result/confetti.
   Level 5 has selector/result but no gameplay. Levels 1-2 and 6-10 have no
   portrait.
3. USER-PORTRAIT-004 includes browser controls. The original remains
   unchanged; a future crop needs complete provenance before comparison.
4. Original runtime 720x1280, DPR 1, portrait is capture metadata for that
   source only. PNG widths/heights are native canvas metadata, not viewport.
5. Pixels never establish executable config, complete geometry, production
   assets, rewards, unlocks, saves or persistence.
6. Evidence-integrity PASS is not production resource readiness. Missing
   scenes, prefabs, assets, fonts, audio and import mappings keep production
   preflight blocked.
7. The approximately thirty-minute direction has no approved corrected
   catalog, measurement protocol or cohort. Balance remains blocked.
8. Twenty-percent creative freedom applies only where all authorized
   references are silent; it is not acceptance tolerance.

## Ordered review path

1. [TARGET-OUTPUT.md](TARGET-OUTPUT.md) - confirm source authority, target
   boundaries, viewport distinction, exact portrait coverage, future Chrome
   protocol and blocked balance.
2. [TARGET-MANIFEST.json](TARGET-MANIFEST.json) - confirm all runtime and
   portrait IDs, hashes, dimensions, visualTarget flags, coverage and
   preflight state.
3. [RESOURCE-REPORT.md](RESOURCE-REPORT.md) - confirm catalog-integrity PASS is
   separated from blocked production resource preflight.
4. [runtime capture manifest](../../reference/evidence/runtime/capture-manifest.json)
   and [runtime evidence report](../../reference/product/RUNTIME-EVIDENCE.md) -
   confirm build identity, original capture profile, checkpoint status and
   known limitations.
5. [portrait manifest](../../reference/evidence/user-portrait-targets-20260720/manifest.json)
   and [portrait README](../../reference/evidence/user-portrait-targets-20260720/README.md) -
   confirm eleven unique files, per-image limits and exact Level 3-5 coverage.
6. [QUALITY-POLICY.md](../../project/QUALITY-POLICY.md) - confirm independent
   ownership, 20% creative freedom and mandatory future Cocos/Chrome loop.
7. The private quality-control receipt - confirm output hashes, validation and
   no lifecycle, stage, commit or framework mutation.

## Verification

Run from the game Git root.

### JSON and target-shape check

    $m = Get-Content -Raw docs\quality\stage0-level-config-baseline\TARGET-MANIFEST.json |
      ConvertFrom-Json
    $m.catalogId
    $m.runtimeCheckpoints.Count
    $m.portraitTargets.Count

Expected:

- catalogId is stage0-level-config-baseline;
- runtime checkpoint count is 12;
- portrait target count is 11;
- REF-RT-012 has visualTarget=false;
- every other runtime checkpoint and portrait has visualTarget=true.

### Portrait integrity check

For every portrait entry, compute file byte size and SHA-256 from its declared
path and read the PNG dimensions. Expected: 11/11 match; all hashes are unique;
the manifest source remains unchanged.

### Coverage check

Expected portrait counts by Level 1-10:

    0, 0, 5, 4, 2, 0, 0, 0, 0, 0

Level 5 must report no gameplay target. USER-PORTRAIT-004 must report
pending-provenance-crop and sourceMustRemainUnchanged=true.

### Link and stale-authority checks

Run the project-local Markdown link audit across the three Markdown files and
confirm zero broken local links. Scan all four active QC artifacts for retired
target namespaces and withdrawn source paths; expected matches: zero.

### Diff and whitespace checks

    git diff --check -- docs/quality/stage0-level-config-baseline
    git diff --name-only -- docs/quality/stage0-level-config-baseline

Expected: no whitespace errors and exactly the four planned QC artifacts are
changed in this folder.

### Workspace check

    node tools/agent-workspace.mjs validate --project . --json

The worker records the exact result. If generated context hashes are stale
because these owned outputs changed, the orchestrator must refresh the affected
pack before completing the task. The worker must not repin canonical packs or
complete lifecycle.

## Known limitations and unopened work

- No corrected production scene or runnable Base implementation exists.
- No approved production scene/prefab/resource/import inventory exists.
- No game-only derivative exists for USER-PORTRAIT-004.
- No portrait gameplay exists for Level 5 and no portrait exists for Levels
  1-2 or 6-10.
- Original runtime samples provide no formal visual or timing tolerance.
- No audio, haptics, responsive-layout, solver/legal replay or measured
  first-clear cohort exists.
- No machine quality check, Chrome comparison round or player-visible verdict
  is created by this correction.
- Raw reference files and producer-owned documents require no modification by
  QC.

The next decision remains corrected Gate 0 review after Reference, QC, Base and
Project evidence agree. Stage 1 stays paused; later gates and runtime remain
closed.
