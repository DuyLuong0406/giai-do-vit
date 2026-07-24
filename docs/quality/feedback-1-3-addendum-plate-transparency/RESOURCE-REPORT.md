# Feedback 1.3 addendum plate-transparency resource report

## Verdict

**PASS / ready for implementation.** No important asset is missing. The
corrective pass requires no generated art, replacement bitmap, re-export or
texture mutation.

## Existing resources

The project already contains the supplied, alpha-bearing plate SpriteFrames
and their exact import metadata. The exhaustive inventory and hashes remain in
`docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-MANIFEST.json`.
Relevant plate surfaces include:

| Packed asset | Role | Canvas |
| --- | --- | --- |
| `di_8` | plate surface | `156x312` |
| `di_9` | plate surface | `156x312` |
| `di_11` | plate surface | `106x184` |
| `di_10` | plate surface | `182x276` |

All four are approved byte-preserving imports. Existing trim rectangles,
offsets, pivots, slicing and texture-import settings remain unchanged.

## Implementation constraint

Apply byte alpha `180` through each of the two plate-silhouette Sprite
components/nodes created by the shared plate builder. Do not modify source
PNGs, SpriteFrames, textures or imported alpha. Do not put opacity on the plate
root, layout container, Canvas or another ancestor because that would also
fade holes, screws and other gameplay/UI children.

## Evidence sufficiency

- Serialized source:
  `assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json`,
  SHA-256
  `02784ae226eafe536d285f9506374a75bf50900b029588af8ace3be020e0ddca`.
- Level 4 visual target context:
  `docs/reference/evidence/user-portrait-targets-20260720/07-level-04-gameplay-00.png`,
  SHA-256
  `d8ee9bec88ef35ed1638b30acd96741f361c54bf459c28b157ea1d8ebe8b8d8d`.
- Existing Stage 2 resource review:
  `docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-REPORT.md`.

The machine source is authoritative for the exact alpha byte. The screenshot
is context only and is not QC acceptance evidence.

## Risks and disposition

| Risk | Required control |
| --- | --- |
| Hole/screw/HUD becomes translucent | Assert their Sprite alpha remains `255`. |
| Entire plate subtree is faded | Assert no alpha is assigned to root/container nodes. |
| One mirrored surface stays opaque | Assert exactly two silhouette Sprites per configured plate, both at `180`. |
| Physics changes during visual correction | Run unchanged Base mechanics/physics/lifecycle suites and runtime markers. |

Important missing asset: **none**.
