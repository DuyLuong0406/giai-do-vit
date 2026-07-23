# Stage 0 baseline change: config-driven ten-level catalog

Date: 2026-07-20 (Asia/Bangkok)

Failure/change ID: `REF-LEVEL-CONFIG-001`

## What changed

The developer explicitly reopened Stage 0 after the prior Gate 0 approval and supplied a new product brief plus fifteen level/result/progression images. The new baseline requires:

- normalized game-design documentation;
- a complete census of configuration discoverable in the supplied reference;
- a complete Base Layer element inventory mapped to its corresponding configuration object;
- an explicit level count and per-level configuration catalog;
- a canonical list of settings required to author one level;
- runtime level construction from validated configuration only, never from run output or screenshots;
- approximately ten levels and approximately thirty minutes of first-clear play;
- the supplied images to be treated as verification targets.

The supplemental immutable package is `inputs/game-reference-supplement-20260720`.

## Why the completed task is no longer authoritative

The completed reference corrective task closed only the original eight-layout compiled-build baseline. It does not inventory the new evidence package, distinguish source-derived configuration from deliberate ten-level product configuration, map all Base Layer elements to config, or define the new target evidence set. Its history remains valid for the original package but cannot support the reopened Gate 0.

## Required corrective outcome

The reference owner must revalidate both immutable packages and produce evidence-backed config, element, level, and target-image inventories. Every claim must be labelled as one of:

1. exact package metadata;
2. inferred compiled-build static evidence;
3. observed runtime evidence;
4. developer-supplied intended design;
5. deliberate project-owned change pending Gate 0 approval.

Screenshots are target evidence only and must never become authoritative level data. The Base Layer later resolves a `levelIndex` through a validated project-owned level catalog; normal run output contains factual results only and cannot select or construct a level.

## Downstream impact

The prior Stage 1 proposal was never approved and is preserved at commit `203bda5`. Project scope, Base Layer data/GD, neutral run contracts, Gearbox level selection, and level-progression bounds all require explicit revalidation after the corrected Stage 0 reference baseline is complete. No Stage 1 implementation is authorized until the developer approves the replacement Gate 0.
