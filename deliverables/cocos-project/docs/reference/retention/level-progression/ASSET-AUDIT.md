# Level progression asset audit

Progression uses the same production-approved main-bundle art audited in [../../base-layer/ASSET-AUDIT.md](../../base-layer/ASSET-AUDIT.md). Relevant serialized families include:

- close and left/right arrow controls;
- `win`, `jinbi`, `anniu_1`, `anniu_2`;
- result-panel sprites;
- `yanhua1`…`yanhua13` burst frames;
- `caidai1`…`caidai9` confetti frames;
- exact audio assignments: `win` -> `Success`, `booster_collect` -> `Success_Screw`, and `treasurebox_click` -> `Open_Screw`.

Exact native paths, dimensions, trim notes and audio durations are in the base-layer audit; SHA-256/byte evidence for every package file is in [../../product/file-census.json](../../product/file-census.json).

No declared font is present. Portal cover/logo images live outside the declared art root and are unclassified; they must not be imported. Chrome reconciles selector bounds/lock, regular versus first-clear result, failure and exit presentation. The `USER-PORTRAIT-*` files are comparison evidence, not importable assets and not additions to the production inventory. Pressed/disabled arrow appearance, responsive variants, animation tolerances and audio mix/timing remain unavailable; semantic audio assignment is statically closed.
