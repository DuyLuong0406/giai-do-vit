# Giải Đố Vít — Quality policy

## Quality owner

`quality-control-agent` is the independent reviewer. It may write targets, resource reports, Chrome evidence, comparison reports and findings under `docs/quality`; it must not edit producer-owned game output.

## Creative freedom

`creative_freedom_percent: 20`

This percentage is a presentation freedom budget, not an acceptance tolerance. It may affect decorative treatment, micro-animation and non-functional polish only. It must not alter approved mechanics, user flow, timing, economy, balancing, hitboxes, contracts or required reference identity without explicit approval.

## Developer tool operating boundary (effective 2026-07-22)

The durable project decision is recorded in
[`COCOS-TOOL-OPERATING-DECISION-20260722.md`](COCOS-TOOL-OPERATING-DECISION-20260722.md).
It applies to every future task, resumed task and replacement agent:

- Use the project-pinned **Cocos Skills REST** surface for Cocos scene, node,
  component, asset, console and build operations. Verify `/health` identifies
  this exact project before any mutation, and never commit its access token.
- Use the **Codex in-app Browser** only for objective web smoke/runtime checks,
  such as boot, input, route, runtime-error and machine-readable state checks.
  Do not capture screenshots as QC evidence and do not issue subjective visual,
  game-feel or balancing judgments.
- **Computer Use is disabled.** It may be used only when the developer
  explicitly re-enables it for one named action. That permission expires after
  the named action and cannot be generalized to later actions or tasks.
- When Cocos Skills has no required API, stop and request exactly one narrow
  manual action from the user. Resume only after the user reports its result,
  then verify the resulting state through Cocos Skills REST or the in-app
  Browser when an objective check is available.
- Never substitute hand-edited Cocos scene/prefab serialization, guessed UUID
  or metadata edits, shell-driven GUI control, or an unapproved desktop takeover
  for a missing Cocos Skills API.

This operating boundary supersedes older Project text that described Creator
GUI, Chrome-current-tab or Computer Use as an automatic fallback. It does not
rewrite historical evidence or the pinned machine quality contract.

## Pinned quality-contract mismatch

The player-visible loop below remains the contract enforced by the currently
pinned schemas, workspace and quality manifest. The developer tool boundary
above does not authorize Codex to perform its screenshot or subjective-review
steps. Until a separately approved framework release is synced into this game,
objective logic/runtime evidence must remain separate and
`qc-stage2-base-layer-ten-levels` must remain non-passed. No tool result,
Browser smoke test or manual action may be reported as QC `PASS` or Gate 2
approval under the pinned contract.

## Mandatory player-visible loop

1. QC writes a Target Output Pack before implementation.
2. QC audits every intended resource and writes a Resource Report. Missing, unusable or unapproved resources block implementation.
3. The producer implements through the owning production API and Lab.
4. QC opens Cocos Browser Preview in Google Chrome at the recorded viewport and scenario, then captures current implementation screenshots.
5. QC compares target versus actual for visual fidelity, game feel and balancing.
6. `FIX_REQUIRED` returns findings to the active producer layer. The same producer fixes and resubmits until `PASS`.
7. The producer task cannot complete without a persisted `passed` quality check.

Editor screenshots may supplement evidence but never replace Chrome evidence. A generated target or reference screenshot never proves the implementation works.

## Final baseline handoff

The baseline ends after Gate 5. Final handoff contains exactly:

```text
deliverables/
|-- cocos-project/
`-- web-standalone.zip
```

The standalone build must complete the approved end-to-end flow in Google Chrome.
