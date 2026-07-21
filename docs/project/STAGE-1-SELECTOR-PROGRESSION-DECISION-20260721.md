# Giai Do Vit - Stage 1 selector and session-progression authority

## Current authority and supersession

This is the current Project-owned decision for corrective task
`stage1-reconcile-selector-progression-authority`. It incorporates the
developer-authoritative selector evidence recorded on 2026-07-21 and
**supersedes**
[`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md).
The superseded file remains byte-identical historical evidence; none of its
statements may be treated as current when this document says otherwise.

Corrected Gate 0 remains approved at full commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`. Stage 1 remains active only for
the ordered headless contract/feature chain defined below. Gate 1, Stage 2,
runtime gameplay, Cocos UI production and player-visible acceptance remain
closed.

The current decision is based on:

- the accepted Reference-to-Project request
  `.agent-work/requests/stage1-player-selector-project-decision-20260721.json`;
- the selector evidence
  [manifest](../reference/evidence/user-selector-progression-20260721/manifest.json)
  and [Reference Review Guide](../reference/REVIEW-GUIDE.md);
- the immutable current Base input/output authority in
  [`../base-layer/INPUT-OUTPUT.md`](../base-layer/INPUT-OUTPUT.md); and
- the exact ten-entry catalog, configured indices `0..9`.

The prior Neutral finite resolver and minimal zero-downstream-effect Gearbox
deliverables are preserved history with `needsRevalidation=true`. They predate
the selector evidence and cannot be promoted, continued or counted as current
selector/progression acceptance by inference.

## Frozen product meaning

The level selector presents one configured level at a time. For every selected
configured index, the session progression feature exposes exactly one of these
semantic states:

The private session-state vocabulary is exactly
`locked | playable | completed-replayable`.

| Session state | Challenge presentation | Base entry |
| --- | --- | --- |
| `locked` | disabled, with the locked presentation | forbidden; zero Base calls |
| `playable` | enabled, with the current/playable presentation | permitted after a final query |
| `completed-replayable` | enabled, with the completed presentation | permitted after a final query |

The configured catalog is finite and exact. No query, browsing action,
transition or completion result may create or expose index `10`, `51` or any
other absent level as a configured level.

The screenshots authorize the selected-level label, illustrated preview,
left/right browsing surfaces, state-dependent challenge presentation and a
visible `X2` panel. They do not define executable board configuration, reward
semantics, persistence or runtime tolerances.

## Ownership boundary

### Gearbox Preparation

Preparation owns all selector coordination and presentation behavior:

- browsing among configured catalog entries;
- selected-level label and board-preview presentation;
- querying the progression capability for the selected level;
- locked/current/completed callout and challenge enablement;
- the `X2` panel as visible presentation only; and
- a mandatory final progression query when the player invokes Challenge,
  immediately before constructing immutable run input and calling Base.

A stale presentation query never authorizes Base. If the final query returns
`locked`, malformed, failed or non-configured, Preparation performs zero Base
calls. Only `playable` or `completed-replayable` for the same exact configured
index permits `{ levelIndex, randomSeed }` construction and Base entry.

### Session level-progression feature

The independent retention feature owns and mutates only its private session
campaign state. It answers the typed state query and handles the typed passed-
level command. It does not expose mutable storage, let Gearbox mutate its state
directly or infer catalog membership from a scalar frontier.

This decision freezes session behavior, not durability. The feature must be
independently executable and testable with an explicitly supplied valid session
fixture. No production default initial state is approved here.

### Gearbox Post

Post is the sole caller allowed to submit a Base completion to the progression
command. It may submit only after independently validating a canonical Base
completion whose factual outcome is `passed` for the exact started configured
level. Failure, cancellation, Base error, malformed output, forged/mismatched
envelope or any other invalid completion produces no progression command and
no progression advance.

Post invokes the typed command and observes its result; it never writes the
feature's private state directly. No event is awaited to make this critical
command correct.

### Base Layer

Base remains unchanged and independently runnable. It receives exactly the
immutable two-key input `{ levelIndex, randomSeed }`, owns one puzzle run and
returns factual output or a typed no-output error. Base owns no selector,
browsing, label, preview, challenge, lock, completion, replay, progression,
reward, persistence, route or result-screen state.

## Frozen session transitions

The later Neutral contract and feature implementation must preserve these
transitions exactly:

| Input fact | Required session effect |
| --- | --- |
| canonical pass for the current `playable` index `0..8` | mark that index `completed-replayable` and make exactly the next configured index `playable` |
| canonical pass for current `playable` index `9` | mark the catalog `catalog-completed`; every configured index is replayable and no index `10` exists |
| canonical pass for a `completed-replayable` index | completed replay; no progression advance |
| failure, cancellation, Base error or invalid completion | no command submission and no progression advance |
| locked or non-configured selection | no Base call and no progression advance |

“Exactly the next configured index” means catalog order, not numeric fallback,
modulo, clamp, projection or source-layout repetition. At final completion, the
session view must classify all configured entries as replayable; it must not
manufacture a next level.

The transition is naturally stable in current session state: once an index is
`completed-replayable`, another accepted pass is a replay and cannot advance
again. This does not approve a command ledger, durable run-ID history or any
idempotency mechanism beyond the owned session state.

## Exactly two Gearbox phases

Gearbox remains exactly two phases:

1. **Preparation** presents and rechecks the selector, then starts Base only for
   an enabled exact configured level.
2. **Post** validates the completion and, only for canonical pass, submits the
   progression command.

No third orchestration phase, hidden progression phase or event-driven critical
command is allowed.

## Explicit non-authorizations

This decision does **not** approve or select:

- persistence or reload durability;
- a production default initial state;
- any storage service, save slot, schema/version, save order, recovery policy
  or migration;
- parsing, mapping, preserving, rewriting or deleting legacy `C_Screw` data;
- a command ledger, durable deduplication or idempotency beyond private session
  state;
- reward eligibility, currency, amount, economy, wallet or `X2` grant behavior;
- result celebrations, maps, energy, shop, ads, analytics or remote services;
- browse wrap/clamp behavior, input timing, hitboxes, animations, audio,
  responsive layout or other runtime details; or
- any player-visible QC tolerance or PASS.

The visible `X2` panel is a presentation fact only. It cannot cause or imply a
grant. Legacy and persistence paths remain absent from this Stage 1 session
scope; this decision does not invent a runtime error code for them.

## Corrective owner order

The mandatory current order is:

1. **Reference complete** - selector evidence and ownership handoff recorded;
2. **Project decision** - this authority accepted and validated;
3. **Neutral contract** - typed state query and pass command frozen without
   private implementation or persistence;
4. **independent session progression feature** - private state and the frozen
   transitions implemented/tested without a concrete Base;
5. **Gearbox correction** - exactly Preparation/Post, selector final re-query,
   locked zero-Base behavior and pass-only command submission;
6. **cross-owner audit plus unchanged Base regression** - exact catalog,
   ownership, state/transition and zero-effect paths proven together;
7. **Project learning checkpoint** - evidence reconciled without framework
   request or mutation; and
8. **Gate 1 candidate review** - only after every preceding receipt/test/audit
   is current.

An owner may start only after the previous owner receipt is accepted and its
context is refreshed. Historical Neutral/Gearbox outputs remain reviewable, but
their old completion status does not skip this corrective order.

## Gate state

This decision is an enabling Project boundary, not a Neutral contract, feature
implementation, Gearbox fix or Gate 1 approval. Gate 1 remains the next
unopened gate. Stage 2, runtime/gameplay implementation, resource production,
Browser Preview and player-visible QC remain closed.
