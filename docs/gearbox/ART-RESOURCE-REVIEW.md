# Gearbox Selector Resource Note

Status: **APPROVED enabling inventory**  
Decision: `stage3-selector-art-delegated-auto-approval-20260722`  
Approved at: `2026-07-23T02:05:09.385Z`  
Important missing assets: **NONE**

## Required bindings

- Exact source asset manifest: `.game-art/ui/gearbox-selector/source-asset-manifest.json`
  - SHA-256: `7d8d6a8a207f48b89bc5f76ab76a8980473233798f257d1a0942dea6ac65a030`
- Source prefab/runtime evidence: `.game-art/ui/gearbox-selector/source-prefab-evidence.json`
  - SHA-256: `fb37daa8a060316284cfec8e84da5e71a10ab756bb9794ba332d7fd54e121112`
- Approved inventory set: `.game-art/ui/gearbox-selector/inventory-set.json`
  - Semantic set hash: `sha256:4b670513fb8d80f783e0ba21d79655766e951fd1806220b574ec385cd66f1dae`

## Approved states

| State | Elements | Coverage | Unresolved | Semantic hash |
|---|---:|---:|---:|---|
| Completed | 16 | 100% | 0 | `sha256:e5d3f535d7483f267ddf4558e6bd8231bb344483c3927f3ada56e8f418d368c5` |
| Playable | 16 | 100% | 0 | `sha256:4df109fcb240b708a352b9f99eb32f70118f16fd732b5f40563dca3e589f006e` |
| Locked | 17 | 100% | 0 | `sha256:8dd550d8bf361d1bc8a22425ca1ff1d294a53d8072d433d894757814ca5200f3` |

All element confidence values are `0.98`; all questions arrays are empty. Ten supplied PNGs are reused, zero replacement bitmaps are generated, and runtime text/primitives cover the remaining roles. `gb_1` is excluded because it is serialized inactive in normal selector mode and absent from all three references.

The generated crops/contact sheets are inventory-builder outputs from supplied references, not Cocos runtime screenshots or QC evidence. This approval does not authorize a layout spec, asset import, Cocos mutation, or Gate claim.
