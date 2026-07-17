# Giải Đố Vít — Quality policy

## Quality owner

`quality-control-agent` is the independent reviewer. It may write targets, resource reports, Chrome evidence, comparison reports and findings under `docs/quality`; it must not edit producer-owned game output.

## Creative freedom

`creative_freedom_percent: 20`

This percentage is a presentation freedom budget, not an acceptance tolerance. It may affect decorative treatment, micro-animation and non-functional polish only. It must not alter approved mechanics, user flow, timing, economy, balancing, hitboxes, contracts or required reference identity without explicit approval.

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
