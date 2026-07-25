# Feedback 1.7 corrective: stale target-box screw flash

## Scope and symptom

This corrective is limited to presentation ownership during a target-box
replacement. Before the fix, the old target-box screws were hidden after their
departure animation, but their entries remained in `#screwDestinations` until
all replacement waits and entry animation had finished. Any interleaved
`synchronize()` could therefore place and reactivate those old screws for one
frame.

No catalog, level layout, queue, domain rule, replacement timing or serialized
scene resource changes are part of this corrective.

## Corrected ownership sequence

`ScenePresentationPort.animateReplacementTransition()` now performs this exact
sequence:

1. capture each old occupant's exact destination object and active state;
2. run the existing departure animation;
3. after successful departure, synchronously retire only mappings that still
   point to the exact captured destination object;
4. synchronously hide those retired screw nodes;
5. only then enter the replacement delay and replacement-box animation;
6. on success, leave the old mappings retired;
7. on failure, restore the exact destination objects, positions and captured
   active states before returning `false`.

The identity guard prevents a stale replacement branch from deleting a newer
destination that happens to reuse the same hole ID.

## Deterministic regression evidence

The pure
`retireTargetBoxOccupantDestinations()` /
`restoreTargetBoxOccupantDestinations()` seam is covered by a deterministic
regression that holds the replacement between departure and entry, performs
maintenance/coverage/replacement-settled-style destination reads, and confirms
that none can see the retired occupants. It separately checks:

- success keeps the old mappings absent;
- rollback restores the exact destination identities;
- rollback restores the captured active state;
- unrelated destination ownership remains unchanged.

The Cocos source-contract test also pins ordering:

`departure success -> retire -> hide -> replacement delay`

and rejects any delayed success-path deletion after the replacement wait.

## Verification results

Run on 2026-07-25 from the game Git root with the Codex-bundled Node runtime:

```powershell
node --import tsx --test --test-reporter=spec --test-name-pattern="F17-|post-departure|interleaved|rollback|replacement" test/base-layer/stage2/cocos-adapters.test.ts test/base-layer/stage2/cocos-components.test.ts
node --import tsx --test --test-reporter=spec test/base-layer/stage2/cocos-adapters.test.ts test/base-layer/stage2/cocos-components.test.ts
node --import tsx --test --test-reporter=spec test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
node --import tsx --test --test-reporter=spec test/base-layer/stage2/solver-replay.test.ts
```

Observed:

- focused replacement regression: `4/4` passed;
- complete Cocos adapter/component files: `33/33` passed;
- complete Base suite: `84/84` passed;
- solver/replay: `3/3` passed;
- complete configured matrix: `30/30` level/seed cases solved,
  `maximumExpanded=93`, `maximumBeam=1`.

These are deterministic logic/source-contract results. They do not claim a
fresh Cocos build, Browser Preview capture, device smoke test or subjective
pixel-perfect reference parity; those remain independent runtime/QC evidence.
