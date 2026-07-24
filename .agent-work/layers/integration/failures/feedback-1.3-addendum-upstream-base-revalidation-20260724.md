# Feedback 1.3 addendum integration revalidation trigger

## Classification

This is an upstream-change trigger, not an Integration-owned defect.

The completed Base corrective
`corrective-feedback-1-3-addendum-plate-transparency` changes only the
Cocos plate projection alpha and its focused source contract. Independent
logic-only QC passed the corrected source, a fresh Cocos Creator 3.8.8 Web
Mobile build and repeated browser runtime entry with zero errors or warnings.

The completed Integration revalidation
`revalidate-feedback-1-3-integrated-web` is preserved as historical evidence
and is flagged `needsRevalidation: true`; it is not invalidated because no
integration contract, composition or persistence failure has been observed.

## Required downstream check

Create and execute
`revalidate-feedback-1-3-addendum-integrated-web` against:

- the completed addendum Base task and QC PASS;
- the unchanged Stage 5 composition sources and integration regression suite;
- the durable `build/web-mobile-feedback13-runtime3` artifact bound to inventory
  digest `db1f0425f212d764d3f698a20b563a3356cd6932720d3da5365879f28cdf105f`.

The revalidation may clear the prior Integration task's revalidation flag only
after focused and full automated checks pass and the Runtime3 objective
build/runtime evidence remains current. It must not edit Base or Gearbox
producer files.

This task uses logic-only QC. No screenshot, pixel-fidelity, artwork,
typography, animation-feel or balancing PASS is claimed.
