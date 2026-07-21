# Stage 2 Base Layer — Art and Resource Review

## Verdict

**PASS — READY FOR IMPLEMENTATION.** No important Base Layer asset, geometry,
audio, font dependency or level-config dependency is missing from the supplied
inputs. No placeholder, synthetic art or image generation is authorized or
needed.

The exhaustive machine inventory is
[`RESOURCE-MANIFEST.json`](RESOURCE-MANIFEST.json). It contains all 61
SpriteFrames with exact source path, SHA-256, bytes, canvas/alpha, trim rect,
offset, original size, cap insets, import contract, owner, decision and proposed
runtime path; it also inventories every audio clip, prefab, animation, font
fact, level layout and frozen geometry item.

## Source, rights and immutable identity

The developer authorized porting and reuse of all supplied source code, art,
audio and fonts for this project. The package validator classifies the canonical
package as `valid-with-gaps`; those gaps concern absent original authoring/GD or
product links and unknown package completeness, not reuse rights or a missing
required Base resource.

| Evidence | Exact identity |
| --- | --- |
| Canonical package | `inputs/game-reference`, 102 files, tree SHA-256 `f50e0a1d3faca4e6417400bbbd147b58d3518ca09476a2689d8507f2378dff90` |
| Playable tree | SHA-256 `4fbc7824260b7f4f404c9076c1fda7a0b814b2339efc5655dadf11e9490fe5b3` |
| Declared art tree | SHA-256 `6bca6c682302f78092525968703b23be178a5eaf927a0398726c9ce29739d6d7` |
| Compiled game bundle | SHA-256 `3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907` |
| Serialized main pack | SHA-256 `02784ae226eafe536d285f9506374a75bf50900b029588af8ace3be020e0ddca` |
| Main config | SHA-256 `97796a609b3d0c357c7d86d81f874268778b700259c6c923fb53ba0daf5dc4b5` |
| Provider ZIP | SHA-256 `2204f538ece872e2b608cb51d14bd2d3c7868ae57b1ecac9b99b9c1bef75d631` |
| Archive comparison set | SHA-256 `46a3916d7a8b25936db181d2b7e24d9e0658667663af3068785d03e72fe656a0`; 99/99 archived files byte-equal to canonical extraction |

`game-reference-supplement-20260720` is explicitly withdrawn and is not used.
The approved `docs/reference/evidence` set remains comparison evidence.

## Exhaustive census and Stage 2 split

| Resource class | Supplied | Required by Base Stage 2 | Audited and deferred |
| --- | ---: | ---: | ---: |
| PNG / SpriteFrame | 61 / 61 one-to-one | 22 | 39 |
| Serialized prefab | 21 | 15 | 6 |
| AnimationClip | 2 | 1 | 1 |
| AudioClip | 7 | 5 | 2 |
| Standalone font file | 0 | 0 — system/default font is source behavior | 0 |
| Authored source layouts | 8 | 8 | 0 |
| Explicit configured levels | 10 | 10 | 0 |

The 39 non-Base sprites, six non-Base prefabs, `work` animation and win/lose
audio are fully recorded in the machine manifest but must not be imported as a
Base implementation dependency.

## Base sprite inventory

All full original/runtime paths and hashes are in the machine manifest. Runtime
paths use the stable UUID-bearing native basename to avoid collisions between
non-unique packed names such as `di_1..di_10`.

| Asset | Packed name / role | Visible color | Canvas / alpha | Decision |
| ---: | --- | --- | --- | --- |
| 3 | `di_8`, plate surface | — | `156×312`, alpha | byte-preserving import |
| 4 | `di_9`, plate surface | — | `156×312`, alpha | byte-preserving import |
| 8 | `di_6`, target fallback | cyan/unassigned | `84×240`, alpha | import serialized family; never replace frozen five-color binding |
| 24 | `di_11`, plate surface | — | `106×184`, alpha | byte-preserving import |
| 25 | `pz_4`, screw | green | `54×54`, alpha | byte-preserving import |
| 27 | `di_4`, target box | green | `84×240`, alpha | byte-preserving import |
| 29 | `di_3`, target box | orange | `84×240`, alpha | byte-preserving import |
| 39 | `di_5`, target box | brown | `84×240`, alpha | byte-preserving import |
| 41 | `shou_iconyd`, tutorial hand | — | `153×171`, alpha | byte-preserving import |
| 47 | `di_5`, stretch/background primitive | — | `6×6`, opaque | byte-preserving import; preserve slicing |
| 54 | `di_10`, plate surface | — | `182×276`, alpha | byte-preserving import |
| 57 | `pz_5`, screw | brown | `54×54`, alpha | byte-preserving import |
| 61 | `icon_9`, hole | — | `40×40`, alpha | byte-preserving import |
| 62 | `di_4`, stretch/background primitive | — | `6×6`, opaque | byte-preserving import; preserve slicing |
| 66 | `gb_1`, close | — | `70×70`, alpha | byte-preserving import |
| 67 | `di_1`, target box | pink | `84×240`, alpha | byte-preserving import |
| 69 | `pz_3`, screw | orange | `54×54`, alpha | byte-preserving import |
| 70 | `pz_1`, screw | pink | `54×54`, alpha | byte-preserving import |
| 73 | `pz_2`, screw | yellow | `54×54`, alpha | byte-preserving import |
| 77 | `di_2`, target box | yellow | `84×240`, alpha | byte-preserving import |
| 78 | `icon_2`, progress | — | `148×96`, alpha | byte-preserving import |
| 90 | `di_7`, progress | — | `53×40`, alpha | byte-preserving import |

Every source PNG keeps its exact trim rect, offset, original size and cap insets.
The common decoded texture contract is no mipmaps, linear min/mag (`9729`),
clamp-to-edge S/T (`33071`), no premultiply alpha, no flip-Y and packable.
Consumer prefab anchors/pivots must come from serialized node `anchorPoint`;
they are not inferred from cropped pixels.

## Critical color-binding correction

Direct UUID-to-native-file resolution and image inspection establish the
runtime visual binding below. It intentionally does not rename the frozen
Stage 1 logical palette IDs.

| Enum | Frozen logical ID | Visible art | Screw | Box |
| ---: | --- | --- | --- | --- |
| 0 | `yellow` | pink | asset 70 / `pz_1` | asset 67 / `di_1` |
| 1 | `green` | yellow | asset 73 / `pz_2` | asset 77 / `di_2` |
| 2 | `pink` | orange | asset 69 / `pz_3` | asset 29 / `di_3` |
| 3 | `orange` | green | asset 25 / `pz_4` | asset 27 / `di_4` |
| 4 | `brown` | brown | asset 57 / `pz_5` | asset 39 / `di_5` |

This table supersedes only the incorrect visual-color annotations in the older
reference asset-audit prose. It does not modify the approved config IDs or
mechanics.

## Serialized prefab and geometry resources

Base must reconstruct these 15 supplied Cocos 2 serialized prefabs as Cocos 3
resources, preserving authored transforms, node order, anchors, SpriteFrame
metadata and physics/collider shapes:

| Asset index | Prefab | Stage 2 runtime path |
| ---: | --- | --- |
| 0 | `GameScrewView` | `assets/app/gameplay/presentation/prefabs/GameScrewView.prefab` |
| 11, 20, 26, 28, 44, 64, 68, 80 | `Customs5`, `Customs1`, `Customs7`, `Customs2`, `Customs8`, `Customs6`, `Customs4`, `Customs3` | matching filename under the same prefab folder |
| 37, 56, 63, 81 | `Plate_5H_1`, `Plate_4H_1`, `Plate_3H_1`, `Plate_3H_2` | matching filename under the same prefab folder |
| 65 | `Screw1` | matching filename under the same prefab folder |
| 86 | `Hole` | matching filename under the same prefab folder |

The machine manifest freezes the exact gameplay HUD geometry and the four plate
archetype hole/collider summaries. Complete per-instance transforms live in the
eight hashed files under `docs/reference/base-layer/source-layouts`. `Customs8`
retains root x `-26`. Producer code may convert serialization formats, but may
not redraw complete geometry from screenshots.

## Animation

Base requires asset 49 `newbieTaskGuide`: duration `1.75 s`, speed `0.5`, wrap
mode `2`, including the supplied hand-y and circle-pulse timeline. It must be
rebuilt as a Cocos 3 AnimationClip and exercised in the production/Lab API.
Asset 52 `work` is Gearbox Post and is deferred.

## Audio

| Cue | Format / duration | Source SHA-256 | Intended Base checkpoint |
| --- | --- | --- | --- |
| `ban` | MP3 / `0.287347 s` | `3c836ca8728e641f18ca9cfb712aa31f9121bbba8931a8eebbeeb1a8f58fb28c` | covered rejection |
| `fly_back` | MP3 / `0.365167 s` | `cc334d5f3dc5dc116207e2eff29f9fb7ca6ace8f80d7909b72ad7e172d18d758` | screw transfer |
| `bg` | MP3 / `89.82 s` | `44de66f19ada8b0662a774cbee7beb1e1891d568d4ab5352c51494486871b5fd` | gameplay background |
| `booster_collect` | MP3 / `1.274 s` | `8e52d4ea5801d2cf73f94459c7ba8b6d23464b27d11abf7d8facea01acd78b01` | completed target box |
| `treasurebox_click` | MP3 / `0.521667 s` | `8ce259bd62b1bf6258cab16f2f54001f5ae5985e03c9d80242082b2276394a9e` | accepted screw opening |

Exact original and planned runtime paths are recorded per clip in the manifest.
The supplied `lose` (`1.854694 s`) and `win` (`3.108571 s`) OGG clips belong to
Gearbox Post and are deferred. Audio volume, looping, overlap and final mix were
not audibly isolated by the source captures, so they remain runtime QC risks,
not missing resources.

## Font review

No standalone font binary exists, and this is **not a missing dependency**.
Decoded `GameScrewView` labels specify text, size and alignment but no authored
font/family; the source behavior is Cocos system/default font. Production must
use that behavior and verify Vietnamese glyph coverage/rasterization in the
declared Chrome/Windows profile. A silent third-party font substitution is not
approved.

Observed anchors:

- `Cấp độ 1`, size 30, centered;
- `Tiến độ 0%`, size 30, centered, bold flag observed.

## Level and config readiness

All eight complete source layouts exist with exact SHA-256 and aggregate to 104
unique plates, 393 holes and 131 triples. The approved ten-entry config maps
`C1..C8,C3,C4`, totaling 132 configured plates, 498 holes and 166 triples.
Every level references a full hashed layout plus view/input/coverage/color/
destination/plate/motion/progress/terminal/tutorial profiles. The catalog must
be ported to runtime resource paths; it must never be reconstructed from output.

## Deferred and forbidden inputs

- 39 non-Base SpriteFrames, six non-Base prefabs, one Post animation and two
  Post audio clips are audited in `RESOURCE-MANIFEST.json`; defer to their
  owning later stage.
- Source `splash.85cfd.png` and favicon are outside Base gameplay.
- The 82-byte internal white texture is Cocos-generated vendor material, not
  authored game art.
- Portal/game cover images outside the declared game-art root are unclassified
  and forbidden for use.
- User screenshots and runtime captures are QC evidence only and cannot ship.
- No source or runtime path may point to `D:\cocos-framework`.

## Missing/unusable classification

### Important missing

**None.** Producer activation does not require user intervention or art
generation.

### Non-blocking runtime QC risks

1. exact system-font Vietnamese glyph rasterization in Chrome;
2. audio volume/loop/overlap/final mix;
3. Cocos Creator 3 physics/contact routing and falling-plate feel;
4. incomplete gameplay screenshots for Level 5 and absent screenshots for
   Levels 6–10 — hashed source geometry remains authoritative; and
5. responsive safe-area behavior outside the primary `720×1280` profile.

These items must be tested in Browser Preview. They do not justify placeholders
or a blocked resource preflight.

## Resource acceptance mapping

| Requirement | Result |
| --- | --- |
| Source/license authority | PASS |
| Exact art/audio/native linkage | PASS — every supplied Base resource has path/hash/metadata |
| Alpha/trim/pivot/slicing/import constraints | PASS — recorded per SpriteFrame |
| Geometry and prefab source | PASS — serialized UI, plate archetypes and eight full layouts present |
| Runtime-path plan | PASS — exact proposed paths recorded; producer must realize them |
| Important missing resource | PASS — none |
| Synthesis/placeholder need | PASS — none authorized or required |
| Preflight disposition | **PASS / ready-for-implementation** |

