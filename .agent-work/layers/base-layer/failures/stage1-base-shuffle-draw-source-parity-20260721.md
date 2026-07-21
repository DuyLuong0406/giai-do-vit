# Stage 1 Base shuffle draw/source-parity failure

- Failure ID: `stage1-base-shuffle-draw-source-parity-20260721`
- Detected: `2026-07-21`
- Failed completed task: `stage1-refreeze-base-contract-after-reference-rebase`
- Owner: stable `base-layer-agent`
- Quality mode: `enabling-only`
- Affected acceptance: `BL-CON-003`

## Reproduction evidence

The immutable compiled-build bundle is
`inputs/game-reference/web/game.choingay.vn/screw-puzzle/assets/main/index.5c69d.js`,
SHA-256
`3b90957c69888322c8bd029e4f3b7f5958fd2bfb6a24fb181647ac8da9554907`.
Its `C_Customs.shuffle` loop is:

```js
for (var e = t.length - 1; e >= 0; e--) {
  var o = Math.floor(Math.random() * (e + 1));
  // swap t[o] and t[e]
}
```

Therefore a shuffled inventory of `N` screws performs exactly `N` random
draws and `N` swap iterations. The final iteration is always `e = 0`, produces
`o = 0`, and swaps index `0` with itself.

The completed Base implementation instead loops while `index > 0`, performs
only `N - 1` shuffle draws, and reports `swapCount = N - 1`. Its focused test
asserts total draws `tripleCount + holeCount - 1` and swaps `holeCount - 1`.

## Expected and actual impact

Expected source-parity trace:

- triple sampling draws: `expectedTripleCount`;
- shuffle draws/swap iterations: `expectedHoleCount`;
- final shuffle iteration: `index = 0`, `swapIndex = 0`, a deterministic no-op;
- total PRNG draws: `expectedTripleCount + expectedHoleCount`.

Actual completed trace is lower by one draw and one swap iteration. Assignment,
target-color queue, active-box and replacement-queue values are unchanged: the
omitted iteration cannot change the inventory and no later random draw exists.
The defect is a source-parity trace/accounting error, not a catalog, geometry,
run-input, factual run-output, Neutral public-contract, or gameplay-assignment
change.

## Corrective boundary

Change only the Base-owned deterministic builder, focused Base test, Base docs
that describe draw/swap trace semantics, and private Base task/receipt evidence.
Keep the exact ten-level catalog, its canonical digest, source-layout bytes,
Neutral contracts, Gearbox, retention, project/QC documents and all Stage 2
runtime/player-visible work unchanged.

Regression must prove all three declared seeds (`0`, `0x12345678`,
`0xdeadbeef`) retain their current assignment and target-queue fixtures while
the trace records `N` shuffle draws, the final `0 -> 0` no-op, and total draws
`tripleCount + holeCount`.
