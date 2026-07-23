# Level progression balancing

## Confirmed values

| Item | Value | Provenance |
| --- | ---: | --- |
| Initial highest-unlocked index | 0 | compiled-build static |
| Arrow browsing minimum / maximum | 0 / 50 | compiled-build static |
| Initialization/progression clamp | none | compiled-build static |
| Unlock step on first clear | +1 index | compiled-build static |
| First-clear external reward | 2 | compiled-build static |
| Catalogued milestone thresholds | 5, 10, 20, 30, 40, 60 | compiled-build static |
| Catalogued value at each threshold | 2 | compiled-build static |

There is no evidence for costs, currencies, star ratings or difficulty-based reward scaling. The authored layouts repeat after index 7, so displayed progression expands without introducing additional unique layout prefabs.

Static flow confirms that clearing display level 51 (index 50) stores index 51 and permits starting display level 52. Chrome observes only the arrow-browse upper state at display level 51; no storage was modified, so initialized index 51/display level 52 and subsequent clear behavior remain static-only. The build has no general progression clamp.

Portrait labels 3–5 and first-clear panels do not add balance data: no first-clear duration, attempt count, unlock transaction, reward receipt, or catalog-terminal behavior is observed.
