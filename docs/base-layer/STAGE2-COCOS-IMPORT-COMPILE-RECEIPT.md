# Stage 2 Base Cocos import/compile checkpoint receipt

## Scope and disposition

This receipt closes only the bounded Base resource-import and script-compile
corrective. It records Editor-generated metadata below
`assets/app/gameplay/**`; the Integration-owned
`assets/app/gameplay.meta` is explicitly outside this receipt and Base scope.

The checkpoint is **PASS for import/compile closure only**. It is not a visual
PASS, does not approve a scene or BaseLayerLab, and does not open or approve
Gate 2.

## Exact Cocos identity

Before every REST mutation, public `/health` and authenticated editor context
identified the intended instance as:

| Field | Value |
| --- | --- |
| Project | `giai-do-vit` |
| Project path | `D:\\workspace\\cocos-games\\giai-do-vit` |
| Cocos Creator | `3.8.8` |
| Skills extension | `1.3.0` |
| Instance ID | `giaidovit_A4005F85` |
| PID | `56700` |
| REST port | `1922` |
| Mode while exact importer mutations ran | `full-auto` |
| Mode restored before checkpoint handoff | `semi-auto` |

Port `1921` belongs to another project (`prism-cascade`) and was never used for
this checkpoint.

## Closed evidence

The pinned local Cocos automation extension generated and re-read the import
metadata; no `.meta` or `.scene` file was hand-authored or hand-edited.

| Check | Result |
| --- | --- |
| Exact project-owned resource bytes | **29/29 SHA-256 match** the QC Resource Manifest |
| Base PNG import type | **22/22** expose ImageAsset, Texture2D and SpriteFrame subassets |
| SpriteFrame metadata | **22/22 exact** rect, offset, raw size, rotation, cap insets, packable and centered pivot |
| Texture sampler metadata | **22/22 exact** clamp S/T, linear min/mag, no mip filter, anisotropy `0` |
| Base TypeScript imports | **11/11** scripts imported, including `CocosTouchEndInputPort.ts` and its pure core |
| Base-owned import-meta closure | **61/61** files/directories below `assets/app/gameplay/**` have adjacent Editor-generated metadata |
| UUID uniqueness | **105/105** primary and subasset UUIDs are present and unique |
| Cocos compiler/console diagnostics | **0 errors** after refresh/reimport |

An independent, read-only orchestrator re-audit repeated the project identity,
29-byte closure, all 22 SpriteFrame contracts, all 11 script imports, 61/61
metadata closure, UUID uniqueness and zero-error diagnostics and returned
**PASS** for this same bounded import/compile claim.

## Mutation path

Only authenticated REST calls to the verified port `1922` were used:

1. refresh the Base presentation folder so the two pending scripts import;
2. set each of the 22 QC-authorized PNGs to SpriteFrame import;
3. reimport, resolve the exact Texture2D and SpriteFrame subasset UUIDs, and
   write the QC-declared sampler/trim metadata through AssetDB;
4. reimport and independently query every asset and compiler diagnostic.

After the required importer mutations, `/health` and authenticated
`editor_get_context` were checked again on port `1922`; the server mode was
then changed from `full-auto` to `semi-auto` and re-read as `semi-auto` before
handoff. No broad automation mode was left enabled while scene/Lab work is
paused.

The metadata authority remains Cocos Creator. This receipt reports the result;
it does not claim ownership of Editor-generated identities.

## Remaining open work

- production Cocos presentation, scheduling, physics and audio ports;
- a saved, independently runnable BaseLayerLab that starts all ten catalog
  levels through the production Base APIs;
- reconstructed Cocos 3 prefab/animation/scene output;
- Browser Preview and Google Chrome evidence;
- player-visible fidelity, game-feel and balancing comparison;
- measured-duration evidence, standalone web output and Gate 2 disposition.

No stage commit was created by the Base worker. The next unopened gate remains
**Gate 2**.
