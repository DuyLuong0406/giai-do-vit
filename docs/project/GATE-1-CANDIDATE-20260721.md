# Giai Do Vit - final Stage 1 Gate 1 candidate

## Candidate state

**`AWAITING_FINAL_QC` — GATE 1 NOT APPROVED — STAGE 2 CLOSED.**

This is the stable Project-owned Gate 1 candidate frozen by task
`stage1-freeze-final-gate1-candidate`. All Stage 1 owner and control-plane
revalidations are complete. The candidate is not yet ready for a developer
decision: only an independent `PASS` at
`docs/quality/stage1-headless-gate1-coherence-cycle2/REPORT.md` may make it
decision-ready. This document neither preclaims that report nor approves the
gate.

Corrected Gate 0 remains approved at exact commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`. The runtime catalog still reports
`runtimeApproved=false`.

## Exact current authority chain

| Owner/control boundary | Current task manifest | Current evidence | State |
| --- | --- | --- | --- |
| Base source-shuffle correction | `.agent-work/layers/base-layer/tasks/stage1-correct-base-shuffle-draw-source-parity.json` — `ff1a10906835965d4e805a649702173d462143512a777e0edf4237ff341ae449` | receipt `c5eaf1d49f29a9976375ee6c344103f47a78353c494eb3ed869f52184cb1fa1f` | completed; `needsRevalidation=false` |
| Neutral run/catalog revalidation | `.agent-work/layers/neutral-contracts/tasks/stage1-revalidate-neutral-run-after-base-shuffle-parity.json` — `4bf1c1a0e011972c5c6840080c9dfa3c24e4a4740efc04845ad81773798e06e9` | receipt `23584106a1f1e01a536e6959cc73f1d237c0fb5d570a4a457697707a566f1837` | completed; `needsRevalidation=false` |
| Project control-plane revalidation | `.agent-work/layers/project/tasks/stage1-prepare-gate1-candidate.json` — `97676bb360036cfcc4e9134c9b2a5f894b2518ae12437d9b550ce7beceb09378` | receipt `c2f61a0dfb890d2e61384845fc0f4fe82ffbfeacdfb91ad4fb3c30cf0455095c` | completed; `needsRevalidation=false` |
| Session progression | `.agent-work/layers/retention-level-progression/tasks/stage1-refreeze-session-level-progression-from-selector-evidence.json` — `d827f686f4082d810c8192aea4d6bb1264e31a050b6e0a7d693a1f784dc19aa5` | receipt `ea21d5413f961faf173d76af536dcbca2eb029223aeb9095b3b9a14e0b8cbc3d` | completed; `needsRevalidation=false` |
| Gearbox selector/Post revalidation | `.agent-work/layers/gearbox/tasks/stage1-revalidate-gearbox-after-base-shuffle-parity.json` — `b028a4c4d1eb47f1f2120bd37e34c2e7e4853326edcc257e6b8288214976317f` | receipt `f8d34599f464f3899ef422c2bb0eb15c984d60f14c5e511ef2deb5fe239b9a2e` | completed; `needsRevalidation=false` |
| Independent QC cycle 1 | `.agent-work/layers/quality-control/tasks/stage1-audit-headless-gate1-coherence.json` — `04d00f983696664721503cff4c583b4f581644dbb29be53feb70c64bb701ed14` | report `9950cb9fd758bd17803a2be58885a330649e6b92371c46d916728c20144dc9ca`; receipt `adb76b064f83a67e9cbb95ffe56493050f09f8dc7f4a9ad32b21b526c887ca1a` | completed; historical `FIX_REQUIRED`; `needsRevalidation=false` |

These are exactly the six direct dependencies of the final-freeze task. Their
current manifests are completed and current-ready. Older completed manifests
that still show `needsRevalidation=true` are historical or superseded work,
including earlier learning checkpoints, finite Neutral/Gearbox work, the
Stage 0 QC whitespace correction and provider-archive verification. They are
not in this candidate's authority chain and are not promoted by inference.

The immutable selector/session decision remains byte-exact at
[`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md),
SHA-256
`91dec6e7e4c40993125c4d9036443526fcb02abcd96ae5cc2e29f8135d702704`.

## Cycle-1 disposition and resolved controls

QC cycle 1 remains an immutable historical `FIX_REQUIRED`. Its semantic,
hash, test and headless-boundary checks passed, while its control-plane check
found `QC-S1-CTRL-001..003`.

- Neutral receipt
  `23584106a1f1e01a536e6959cc73f1d237c0fb5d570a4a457697707a566f1837`
  resolves `QC-S1-CTRL-001`.
- Project receipt
  `c2f61a0dfb890d2e61384845fc0f4fe82ffbfeacdfb91ad4fb3c30cf0455095c`
  resolves `QC-S1-CTRL-002`.
- Gearbox receipt
  `f8d34599f464f3899ef422c2bb0eb15c984d60f14c5e511ef2deb5fe239b9a2e`
  resolves `QC-S1-CTRL-003`.

Those later receipts do not rewrite cycle 1. Final QC must independently audit
the exact frozen Project hashes.

## Frozen test result

Both supported TypeScript execution paths pass the same Stage 1 matrix:

| Suite | Native | `tsx` |
| --- | ---: | ---: |
| Base catalog/run | `11/11` | `11/11` |
| Neutral contracts | `18/18` | `18/18` |
| Session progression | `8/8` | `8/8` |
| Gearbox traces | `10/10` | `10/10` |
| **Total** | **`47/47`** | **`47/47`** |

Both totals have zero failed and zero skipped tests. `npm.cmd run example`
passes with score `100`, target reached, `3` actions, battle-pass progress
`100`, tier `1` claimed and `250` soft coins. That reusable example output is
only a framework regression fact; it grants this game no reward/economy
authority.

Layered-doc validation, full workspace validation, project-learning checkpoint
validation, UTF-8 decoding, local Markdown links and scoped whitespace checks
must all pass against the same frozen files.

## Frozen product meaning

- The catalog contains exactly configured indices `0..9`; absent indices such
  as `10` and `51` stay typed failures with no fallback manufacture.
- Base input is exactly `{ levelIndex, randomSeed }`. Base owns one independent
  run and returns factual output or a typed no-output error.
- The Base shuffle consumes indices `N-1..0` inclusive, exactly one draw/swap
  per hole with terminal `0 -> 0`; total draws are
  `tripleCount + holeCount`, while assignments and target-color queues remain
  unchanged.
- Preparation owns selector browse, selected label, preview, state-dependent
  Challenge and the final same-index query. Locked, stale, malformed, failed or
  unconfigured final state calls Base zero times.
- Playable and completed/replayable call Base exactly once only after the final
  query succeeds for the selected configured index.
- The progression feature alone owns private session state. Current `0..8`
  advances one exact configured entry; current `9` completes the catalog with
  all configured levels replayable; completed replay never advances.
- Post alone invokes `recordPassedLevel`, exactly once for a canonical factual
  pass. Factual failure, cancellation, Base error, invalid output and forged or
  mismatched envelopes invoke it zero times.
- `runId` is correlation only. No production default state, persistence,
  migration, durable ledger, reward/economy, wallet or `X2` grant behavior is
  approved.

## Stage 2 facts preserved but unopened

Read-only preparation found no important missing Base art or geometry and
reported `30/30` conservative solver witnesses. The following exact source
facts are frozen for later Stage 2 implementation/QC:

- runtime visual mapping `0 -> pink`, `1 -> yellow`, `2 -> orange`,
  `3 -> green`, `4 -> brown`;
- `Customs8` root `x=-26`;
- visible indices inclusive `top..top-3`, exactly up to four layers; and
- dynamic indices inclusive `top..top-1`, exactly up to two layers.

No production solver/replay artifact, runtime replay loader, resource package,
Cocos scene/prefab, production Lab, Resource Report, Browser Preview, Google
Chrome comparison or player-visible PASS exists. These facts do not rename the
Stage 1 logical palette and do not open Stage 2.

## Final QC and decision boundary

The planned independent report path is exactly:

```text
docs/quality/stage1-headless-gate1-coherence-cycle2/REPORT.md
```

The Project task remains active while QC audits this freeze. No final Project
receipt exists yet, and none is required before QC. Public Project outputs must
remain byte-identical after the freeze signal.

- If final QC returns `FIX_REQUIRED`, findings return to their stable owners.
- If final QC returns `PASS`, the unchanged candidate becomes ready to present
  for an explicit developer Gate 1 decision.
- Even QC PASS does not auto-approve Gate 1 or open Stage 2.

Candidate state remains **`AWAITING_FINAL_QC`**. Gate 1 remains unapproved and
Stage 2 remains closed.
