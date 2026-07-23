# Provider archive 1079 verification

## Outcome

The provider ZIP is an exact payload-equivalent copy of the canonical working extraction.

- Archive: `inputs/game-reference-archive-20260720/archive/giai-do-vit__1079.zip`
- Size: **4,690,453 bytes**
- SHA-256: `2204f538ece872e2b608cb51d14bd2d3c7868ae57b1ecac9b99b9c1bef75d631`
- ZIP contents: 200 central-directory entries, comprising 99 files and 101 directory entries under `giai-do-vit__1079/`
- Comparison: **99/99 files matched** by normalized relative path, byte length, and SHA-256
- Mismatches: 0
- Archive-only paths: 0
- Canonical-payload-only paths: 0
- Path-safety findings: 0
- Stable comparison-set SHA-256: `46a3916d7a8b25936db181d2b7e24d9e0658667663af3068785d03e72fe656a0`

Machine-readable evidence is [verification.json](verification.json).

## Method

The ZIP was opened read-only. Every file entry was required to begin with the single prefix `giai-do-vit__1079/`. After stripping that prefix, the verifier rejected absolute paths, colon-bearing paths, empty/dot/parent segments, and any resolved destination outside a newly generated `codex-gdv-archive-<guid>` directory under the operating-system temporary directory.

All 99 files were extracted into that temporary directory. Each normalized relative path was compared with the same path below `inputs/game-reference` using byte length and independently calculated SHA-256. The canonical payload set excludes only its three package-wrapper files—`manifest.yaml`, `README.md`, and `rights/USAGE.md`—which do not exist inside the provider ZIP. That leaves 99 canonical payload files and 99 archive files with identical path sets and content. The temporary directory was deleted after its location was revalidated.

## Authority and impact

The archive package validated as `valid-with-gaps` with zero errors and warnings. Its gaps truthfully state that it is a compiled playable build with embedded visual assets, not original Cocos authoring source, GD, authored user flow, or a product link. Rights preserve the project owner's earlier permission to port and reuse the supplied code/assets/audio/font.

Because every archive payload file equals the already analyzed canonical extraction:

- `inputs/game-reference` remains the immutable working extraction;
- the eight source layouts, 104 plate instances, 393 holes, 60 FPS setting, config census, asset mapping, runtime evidence, and source-versus-target conflicts do not change;
- the archive adds stronger provider provenance, not new mechanics, assets, level data, or intended design;
- completed Base corrective work does not require invalidation;
- downstream consumers should rehydrate to see this provenance evidence before further Stage 0 decisions.

## Acceptance

| ID | Requirement | Evidence | Status |
| --- | --- | --- | --- |
| `REF-ARCHIVE-001` | Pin the immutable provider artifact, authority, rights, size, SHA-256, entry prefix, and safe handling boundary. | Archive package manifest/rights plus [verification.json](verification.json). | **PASS** |
| `REF-ARCHIVE-EQUIV-001` | Compare every archive file against the canonical payload by normalized path, bytes, and SHA-256 with no mismatch or unpaired path. | 99/99 exact; zero path issues, mismatches, archive-only paths, or canonical-only payload paths. | **PASS** |
| `REF-ARCHIVE-IMPACT-001` | State whether the new provider artifact changes normalized source/config/layout conclusions and downstream history. | Exact equivalence; working extraction retained; no conclusion change; Base rehydrate without invalidation. | **PASS** |

## Review guide

Objective: confirm that the newly supplied ZIP is safely pinned and byte-equivalent without reopening settled source/config conclusions.

Review in this order:

1. [verification.json](verification.json) — confirm artifact identity, safety checks, exact comparison counts, empty mismatch sets, and impact flags.
2. `inputs/game-reference-archive-20260720/manifest.yaml` and `rights/USAGE.md` — confirm declared authority, gaps, usage, and unchanged rights.
3. [INTAKE.md](../../INTAKE.md) and [SOURCES.md](../../SOURCES.md) — confirm the canonical extraction remains authoritative working input.
4. [REFERENCE-ANALYSIS.md](../../REFERENCE-ANALYSIS.md) — confirm no source/config/layout/runtime conclusion changed.

Verification expectations:

- archive package validator: `valid-with-gaps`, 0 errors, 0 warnings;
- archive SHA-256/size: exact values above;
- safe extraction comparison: 99/99 exact, every issue/mismatch/unpaired count 0;
- full workspace validation after orchestrator repinning: valid with 0 errors and 0 warnings.

Known limitation: this proves equivalence to the supplied canonical extraction, not original authoring-source identity. Generated engine/vendor files do not need renewed mechanic analysis because their bytes are unchanged.

Stage commit: orchestrator-owned and pending.
Next unopened gate: replacement Gate 0 remains pending; this verification alone does not approve it or open Stage 1.
