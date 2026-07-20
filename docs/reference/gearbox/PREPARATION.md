# Gearbox Preparation reference

Status: compiled-static ownership model plus Chrome-observed selector/launch states; Gate 0 approval is pending.

## Purpose and boundary

Preparation owns level selection and construction of immutable Base Layer run input. It does not mutate progression and does not interpret a run result.

## Observed sequence

1. Read scalar local-storage key `C_Screw` with `parseInt(value) || 0`. `null`, NaN/nonnumeric text and `"0"` become 0; negative values and numeric-prefix strings are not sanitized.
2. Initialize the selector at that index.
3. Arrow handlers browse within zero-based indices 0…50, but initialization is not clamped. Progression may initialize index 51 after clearing index 50, exposing display level 52; the up-arrow handler then cannot increment further.
4. A level can start only when `selectedIndex <= highestUnlockedIndex`; later indices show the locked state.
5. Resolve layout: indices 0…7 use `Customs1`…`Customs8`; indices greater than 7 use zero-based `customsList[index % 7 + 1]`. Therefore displayed levels 9–15 use `Customs3, Customs4, Customs5, Customs6, Customs7, Customs8, Customs2`, then repeat.
6. Instantiate the layout, generate the five screw colors in triples, shuffle them globally with `Math.random`, and initialize three target boxes plus the five-slot temporary tray.
7. Start the Base Layer with the selected zero-based index and resolved layout identity.

## Run-input evidence contract

Stage 1 should formalize an immutable typed input containing at least:

- selected zero-based level index and one-based display number;
- resolved authored layout ID;
- replay/first-clear context derived from the progression query;
- a random source or generated color assignment, so tests can reproduce the compiled build's distribution.

The compiled build has no exposed deterministic seed. Exact fidelity therefore means preserving the observed distribution and shuffle procedure, not reproducing a particular unseen random sequence.

For the future project, every playable selection must resolve through approved config before Base starts. Direct intent is approximately ten config-loaded levels, but Reference does not approve an exact count, IDs, ordering, source-layout reuse, geometry, or catalog digest. Missing config cannot fall back to screenshot tracing, prior output, generated geometry, or an implicit modulo repeat.

## Presentation and unavailable paths

The selector presents title, current level, arrows, start/locked state, first-clear reward `X2` and instruction copy. `REF-RT-001/002` observe readable 720×1280 selector presentation, locked level 2 and browse bounds at display levels 1 and 51. `REF-RT-003` observes clean launched boards for levels 1 and 2.

`USER-PORTRAIT-001`, `006`, and `010` visibly sample the same selector family for labels 3–5. They are visual/QC-only: they do not prove selection inputs, unlock queries, start behavior, reward availability, level-definition resolution, or an approved catalog mapping.

Initialized index 51/display level 52, malformed storage, exact pressed/hit states, font identity, transition timing and responsive placement remain unobserved. Standalone Cocos must make unavailable platform services explicit; observed VNG game-info errors did not prevent selection or run start.
