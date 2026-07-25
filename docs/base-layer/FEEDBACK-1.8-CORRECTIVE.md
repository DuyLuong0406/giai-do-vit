# Feedback 1.8 corrective — all non-removed plates visible

## Corrective invariant

`F18-ALL-PLATES-VISIBLE-001` decouples Cocos plate presentation activity from
the domain's legacy `visiblePlateIds` projection:

- `secured`, `released` and `falling` plates are active;
- only a plate whose lifecycle is `removed` is inactive; and
- changing the legacy `top..top-3` band cannot reveal a lower plate because
  that plate was already visible.

`ScenePresentationPort.synchronize()` now applies this lifecycle-only policy.
Runtime diagnostics retain `visibleBySnapshot` as an explicitly named legacy
band observation, not as the `Node.active` oracle.

## Ten-level projection evidence

The initial lifecycle-only projection covers every configured plate:

| Level | Plates visible / total |
| ---: | ---: |
| 1 | 4 / 4 |
| 2 | 6 / 6 |
| 3 | 15 / 15 |
| 4 | 13 / 13 |
| 5 | 11 / 11 |
| 6 | 13 / 13 |
| 7 | 18 / 18 |
| 8 | 24 / 24 |
| 9 | 15 / 15 |
| 10 | 13 / 13 |

Level 3 remains the pinned deep-layout control: its legacy band contains 8
plates, while presentation correctly activates all 15.

## Preserved boundaries

This correction does not change domain `visiblePlateIds`, solver scoring,
`dynamicPlateIds` (`top..top-1`), live higher-layer coverage, legal taps,
plate hierarchy/sibling order, screw/hole lifecycle, box/tray transactions,
catalog data or source-layout bytes.

Root's focused `F18-` verification passes `4/4`. A complete Base regression,
the 10-level/3-seed solver matrix, Cocos runtime smoke, fresh Web Mobile build
and player-visible/QC review remain separate verification work. This producer
evidence does not claim visual approval or open Gate 2.
