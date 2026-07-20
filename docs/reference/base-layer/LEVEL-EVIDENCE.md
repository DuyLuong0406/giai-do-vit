# Level evidence and config-loading contract

## Answer in one line

The supplied compiled build contains **8 authored board layouts**, then repeats layouts 2–8 forever. Direct product intent is approximately ten explicit config-loaded levels and approximately thirty minutes of first-clear play, but no exact project catalog, extra layout, per-level duration, or mechanic extension is approved by current evidence.

## Source-authored level catalog

The counts below were decoded from immutable serialized prefabs. Every plate instance—including prefab UUID, `fileId`, parent layer, sibling order, hole capacity, position, quaternion, Z rotation, and scale—is in the linked JSON. Provenance is **inferred compiled serialized-build evidence**.

| Source display level | Prefab / asset index / UUID | Layers | Plate mix (3H / 4H / 5H) | Plates | Holes | Color triples | Tutorial root | Exact instance record |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 1 | `Customs1` / 20 / `31RMqE8m1NHa0Eo4+nuprt` | 1 | 2 / 1 / 1 | 4 | 15 | 5 | `GodFinger` | [level-01.json](source-layouts/level-01.json) |
| 2 | `Customs2` / 28 / `45u5pBrddOI4gvVb7J2zzx` | 3 | 1 / 4 / 1 | 6 | 24 | 8 | none | [level-02.json](source-layouts/level-02.json) |
| 3 | `Customs3` / 80 / `e3UhacjMRKN7qEEJyHNdk6` | 8 | 7 / 4 / 4 | 15 | 57 | 19 | `GodFinger` | [level-03.json](source-layouts/level-03.json) |
| 4 | `Customs4` / 68 / `bbAvs1mflBha4SJJ0I4Rf2` | 4 | 7 / 3 / 3 | 13 | 48 | 16 | `GodFinger` | [level-04.json](source-layouts/level-04.json) |
| 5 | `Customs5` / 11 / `239AZhUpNFWLwYLK2F5ORI` | 4 | 7 / 2 / 2 | 11 | 39 | 13 | none | [level-05.json](source-layouts/level-05.json) |
| 6 | `Customs6` / 64 / `b7cVqeTypD85NHOVpHuUuv` | 4 | 7 / 3 / 3 | 13 | 48 | 16 | none | [level-06.json](source-layouts/level-06.json) |
| 7 | `Customs7` / 26 / `40MZL7QdNMAIyWtuCqKHR2` | 6 | 7 / 7 / 4 | 18 | 69 | 23 | none | [level-07.json](source-layouts/level-07.json) |
| 8 | `Customs8` / 44 / `6fdct4bNJBlKoDIRez0koz` | 8 | 10 / 7 / 7 | 24 | 93 | 31 | none | [level-08.json](source-layouts/level-08.json) |
| **Total** | 8 authored prefabs | — | — | **104** | **393** | **131** | — | [source-layout-census.json](source-layout-census.json) |

All 104 authored plate instances have serialized Z rotation 0°. No alternative per-level input, pacing, obstacle, progression, or multi-board schema is recoverable as authored data from the immutable build.

## Source runtime selection after level 8

The compiled selection formula is:

```text
levelIndex 0..7  -> Customs1..Customs8
levelIndex > 7   -> customsList[levelIndex % (customsList.length - 1) + 1]
```

Because `customsList` is zero-based, displayed levels 9–15 use `Customs3`, `Customs4`, `Customs5`, `Customs6`, `Customs7`, `Customs8`, `Customs2`; that seven-layout order then repeats. `Customs1` never repeats. This means the original selector can display more levels, but it does **not** mean the package contains more than eight authored layouts or approve the same mapping for the future project.

## Direct product intent and its limit

The developer's current instruction is direct intended-design evidence:

- ship approximately ten levels;
- target approximately thirty minutes of first-clear play;
- load every playable level explicitly from configuration;
- use supplied images only as output references.

“Approximately” is not normalized here into exactly ten IDs, exactly 1,800 seconds, a three-minute per-level table, a finite terminal level, or a pair of invented layouts. The project catalog count, IDs, ordering, reuse policy, geometry, mechanics, per-level pacing, and hash/version remain pending developer approval and later config authoring. The source modulo repeat remains a factual original-build rule, not an authorized missing-config fallback for the future project.

## Current portrait coverage and limits

The integrity ledger is [user-portrait-targets-20260720/manifest.json](../evidence/user-portrait-targets-20260720/manifest.json). All eleven files have unique hashes and are visual-reference / Reference-and-QC-only.

| Visible label/checkpoint | Evidence IDs | Safe visual observation | Not established |
| --- | --- | --- | --- |
| Level 3 selector | `USER-PORTRAIT-001` | selector template, Vietnamese copy, preview, first-clear X2 panel | interaction, unlock, reward, catalog mapping |
| Level 3 gameplay | `USER-PORTRAIT-002..004` | displayed 0/31/84% states, boxes/circles/plates/screws sampled | complete geometry, causality, routing/capacity, progress formula; `004` includes browser chrome and no board |
| Level 3 result | `USER-PORTRAIT-005` | first-clear victory/X2/continue presentation | grant, persistence, continue route, timing/audio |
| Level 4 selector | `USER-PORTRAIT-006` | selector template labeled level 4 | interaction, unlock, catalog mapping |
| Level 4 gameplay | `USER-PORTRAIT-007..008` | displayed 0/68% states and dense/remaining board silhouettes | complete geometry, causality, routing/capacity; board is clipped |
| Level 4 result | `USER-PORTRAIT-009` | first-clear panel with sampled confetti | animation sequence/randomness, grant, routing/audio |
| Level 5 selector/result | `USER-PORTRAIT-010..011` | selector and first-clear panel labeled level 5 | **all level-5 gameplay**, geometry, mechanics, terminal board, grant/routing |
| Levels 1–2 and 6+ | none in this set | none | all portrait-target coverage |

Visible level labels do not prove that a portrait board equals `Customs3`, `Customs4`, or any future project entry. Pixels are never transformed into a level definition, exact anchors, or production sprites.

## Config-only loading invariants

These are safety constraints, not a frozen Stage 1 schema:

```text
Preparation selects an approved level identity
  -> project catalog resolves and validates an immutable run definition
  -> Base receives a defensive immutable snapshot
  -> run emits factual RunOutput only
  -> Post interprets output without rewriting or constructing level data
```

- Missing or invalid config must fail before gameplay; it cannot silently generate a board.
- Screenshots, browser crops, scene output, previous `RunOutput`, and runtime captures cannot supply identity, geometry, mechanics, or media.
- A decoded source layout can be reused only through an explicit approved catalog record referencing the normalized source evidence.
- The eventual typed data must identify approved geometry/layout, ordering, behavior settings, media, validation invariants, and factual terminal outputs. Exact field names and extensions remain downstream decisions.

## Current readiness

| Surface | Evidence readiness | Approval boundary |
| --- | --- | --- |
| Original build layouts | complete: 8 prefabs, 104 plates, 393 holes, per-instance records and repeat formula | compiled-build evidence only; not original authoring source |
| Future project catalog | not authored or approved by Reference | approximate count/timing intent only |
| Project entries beyond decoded layouts | no approved geometry or mapping | must be explicitly designed/configured; no implicit source repeat or screenshot tracing |
| Portrait level 3–4 gameplay targets | partial sampled visible states | QC comparison only after scenario/config approval |
| Portrait level 5 gameplay target | absent | cannot claim coverage or parity |

## Acceptance: `REF-LEVEL-001`

Status: **PASS for corrected reference ownership.** The eight-layout source baseline and repeat rule are exact compiled-build evidence; approximate product intent and config-only constraints are explicit; portrait coverage/gaps are bounded. This record does not approve an exact project catalog, digest, level mapping, pacing table, mechanics, or Stage 1 implementation.
