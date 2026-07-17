# Reference package file census

## Scope and integrity

The immutable package at `inputs/game-reference` contains 102 files. `file-census.json` records every relative path, SHA-256 digest, byte count and responsibility class in a compact, machine-readable table.

- Package `reference-tree-v1` SHA-256: `f50e0a1d3faca4e6417400bbbd147b58d3518ca09476a2689d8507f2378dff90`
- Declared playable-build `reference-tree-v1` SHA-256 (83 files): `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3`
- Declared art `reference-tree-v1` SHA-256 (76 files): `6bca6c682302f78092525968703b23be178a5eaf927a0398726c9ce29739d6d7`
- Playable entry SHA-256: `1af3cd56f20b417d31295665c5b58d10139c3503c725b6a05ac81a3a9ffc2385`
- Compiled game bundle SHA-256: `3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907`
- Serialized main-data pack SHA-256: `02784ae226eafe536d285f9506374a75bf50900b029588af8ace3be020e0ddca`

Tree hashes follow the canonical [`reference-tree-v1` method](EXTRACTION-NOTES.md#canonical-tree-hash--reference-tree-v1). Individual file digests remain the path-level change detector. Re-run the package validator and regenerate the census if any raw-package hash changes; do not repair the raw package in place.

## Columns

`file-census.json` uses the columns `path`, `sha256`, `bytes`, `class` in that order. Responsibility classes are:

| Code | Count | Responsibility | Analysis disposition |
| --- | ---: | --- | --- |
| `PMETA` | 3 | Manifest, readme and rights evidence | Analyzed as package metadata |
| `UROOT` | 3 | Undeclared root mirror reports | Unclassified; never used as product evidence |
| `UEXT` | 13 | Undeclared external-host mirror dependencies | Unclassified; excluded from the product contract |
| `PENTRY` | 1 | HTML entry | Analyzed as boot/presentation evidence |
| `PBOOT` | 1 | Cocos boot script | Analyzed as boot-flow evidence |
| `PSET` | 1 | Generated Cocos settings | Analyzed as build/runtime configuration evidence |
| `PSTYLE` | 1 | Mobile loading CSS | Analyzed as loading presentation evidence |
| `VENGINE` | 1 | Bundled Cocos engine runtime | Vendor-excluded; not treated as authored game code |
| `VGEN` | 4 | Generated Cocos internal bundle files | Vendor/generated; inspected only to identify runtime dependencies |
| `GCONFIG` | 1 | Main bundle configuration | Analyzed as asset/dependency index evidence |
| `CGAME` | 1 | Compiled authored game bundle | Statically analyzed; not treated as editable source |
| `SDATA` | 2 | Serialized scene/prefab data | Statically analyzed for layout, levels and references |
| `PART` | 61 | Native PNG art / 61 packed SpriteFrames | Classified/dimension-audited; representative runtime screens reconciled |
| `PAUDIO` | 7 | Native audio | Classified/duration-audited and semantically mapped; audible mix/timing constrained-unobservable |
| `LOADART` | 1 | Loading splash art | Visually inspected as loading evidence |
| `ICON` | 1 | Favicon | Classified; not gameplay-critical |

Counts total 102. There are no uncatalogued files and no `OTHER` rows.

## Evidence limits

The declared source is a compiled Cocos web build, not an authoring project. Static reconstruction claims use provenance `inferred (compiled-build static)`. Player-visible fidelity, input timing, audio mix, failure/result animation and responsive behavior remain open until captured from the reference in a supported browser session.
