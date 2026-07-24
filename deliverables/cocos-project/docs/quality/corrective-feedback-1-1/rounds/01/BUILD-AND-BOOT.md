# Feedback 1.1 fresh build and runtime smoke

## Artifact

| Field | Value |
| --- | --- |
| Project | `giai-do-vit` |
| Cocos Creator | `3.8.8` |
| Output | `build/web-mobile-001` |
| File count | `167` |
| Inventory digest | `sha256:a69f5583578fc037e48dc91e75f001275c7c9a98b557c60af4eaf62f7ff5ada1` |
| `index.html` SHA-256 | `b7d94252fd86accb2d516208f661cadcc829b2da9c6c1c60886df3e042f4cbba` |

The directory was regenerated from the Feedback 1.1 source state. The artifact
is served at `http://127.0.0.1:4174/` for the developer handoff.

## Logic-only Browser smoke

The Codex in-app Browser loaded the fresh artifact and emitted:

- `LoadScene db://assets/app/gameplay/lab/BaseLayerLab.scene`
- `GIAI_DO_VIT_BASE_LAB_READY`
- `CANCEL_REQUEST` followed by `state=ready`
- `SELECTION {"levelIndex":4}` and `RUN {"levelIndex":4}`
- `state=running` after the run request

The captured runtime log set contained `13` entries and `0` errors/warnings.
No screenshot, visual verdict, or subjective game-feel judgment was made;
visual confirmation remains developer-owned under the approved logic-only QC
policy.
