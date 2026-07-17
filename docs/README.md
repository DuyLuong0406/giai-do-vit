# Giải Đố Vít documentation

Project-wide constraints live in `project`; raw evidence is normalized in `reference`; `reference/REFERENCE-ANALYSIS.md` is the dev/AI reading map; gameplay belongs to `base-layer`; orchestration belongs to `gearbox`; each retention feature owns a folder under `retention`.

Do not replace layer-owned documents with flattened root GD, DATA, TECH, UI/UX or acceptance files.

AI work ownership, task history and deterministic context rehydration live under `.agent-work`. Read `docs/architecture/layer-agent-context-model.md`; validate the workspace before a stage and hydrate the selected task again after compaction, restart or handoff.

Project-wide quality rules and the default 20% presentation freedom live in `project/QUALITY-POLICY.md`. Independent Target Output Packs, Resource Reports, Chrome captures, comparisons and QC findings live under `quality`; producers cannot self-approve player-visible tasks.

Reusable lessons from this delivery live in the mandatory `project/FRAMEWORK-IMPROVEMENTS.yaml`. The project-agent updates it at project start, every gate and material corrective finding, then records framework dispositions and the action checklist before final handoff.

This repository is an independent game outside `cocos-framework`. Read `project/FRAMEWORK-BOUNDARY.md`: use only the pinned local snapshot, and never modify the framework without explicit developer approval followed by a separate framework branch, push and merge request into `main`.
