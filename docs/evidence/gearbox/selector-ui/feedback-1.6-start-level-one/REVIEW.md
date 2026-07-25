# Feedback 1.6 producer evidence — fresh Level 1

## Flow slice

- Entry: shipped GearboxLab cold boot, successful Reset, or reconstructed
  `CocosGearboxLabComponent`.
- Action: compose the shared default scenario.
- Observable result: index `0` / display Level 1 is selected, `playable` and
  Challenge-enabled; index `1` / display Level 2 is locked.
- Follow-on flow: pass Level 1, browse to newly playable Level 2 and start it
  in the same controller session.
- Failure oracle: `F16-GBX-START-L1-001`.

## Implementation facts

The runtime controller owns one immutable `default-fresh-level-1` constant.
Component cold boot and `reset()` both pass that same value through the
production scenario validator. The dockable editor panel mirrors the exact
fields and its direct Select input defaults to `0`. A successful scenario
replacement also detaches the previous terminal-result observer so a late
dismissal cannot repaint stale session state.

No Base, neutral contract, retention source, persistence implementation,
serialized Cocos scene or QC-owned file was changed.

## Producer checks

See `test-output.txt` and `state-snapshot.json` in this folder. Focused Stage 3
passes 29/29. Relevant Stage 5 integration plus Stage 1/4 progression passes
21/21, including save/reload, replay, one-step unlock, overlap serialization
and catalog completion.

## Limits and next step

This is producer logic/source evidence. It does not claim Cocos runtime or
fresh-build acceptance and contains no screenshots or subjective visual
judgment. Independent logic-only QC must create distinct current
logic/runtime/build evidence and return the final verdict.
