# Giai Do Vit - Finite Gearbox acceptance

## Corrective Stage 1 disposition

This package replaces the invalidated unbounded selector and active handoff
proposal with a finite, catalog-aware two-phase contract. Phase-A docs and
headless traces are **FIX_READY / BLOCK_READY**: they pass against production
Base/catalog factories and a local finite progression consumer projection.
They are not final because the progression owner and neutral owner have not yet
delivered the current typed capability receipt.

No Stage 3 runtime, Cocos scene, map/result UI, reward, handoff, player-visible
QC, Gate 1 approval or Stage 2 work is claimed.

## Acceptance index

| ID | Requirement | Phase-A evidence | Status |
| --- | --- | --- | --- |
| `PRE-CON-001` | Create one exact immutable input and five-key envelope from a canonical normal Base completion. | Exact-input/envelope executable trace. | **PASS, pending canonical progression import** |
| `PRE-CON-002` | Busy/rejection/seed/Base error/cancellation/invalid completion skips Post without fabricated output. | Error matrix and zero-effect traces. | **PASS, pending canonical progression import** |
| `PRE-FIN-001` | Selector exposes only canonical catalog entries `0..9`; no raw cursor or `0..50/51` path. | Finite catalog/browse trace. | **PASS** |
| `PRE-FIN-002` | Start requires both exact catalog availability and progression state `current-first-clear` or `cleared-replayable`. | Unconfigured/locked pre-run rejection trace. | **PASS, cross-layer contract requested** |
| `PRE-FIN-003` | Base config/integrity/input/cancel/runtime and invalid envelope paths have zero Post effects. | Typed Base error loop and forged completion/envelope cases. | **PASS** |
| `POST-CON-001` | Post defensively rejects invalid envelope and gives factual rack-full no progression effects. | Forged envelope plus canonical rack-full traces. | **PASS** |
| `POST-CON-002` | Canonical pass invokes typed progression command before required save. | Ordered pass trace. | **PASS, cross-layer contract requested** |
| `POST-CON-003` | Committed/duplicate advanced, final-completed and replay facts come only from owner receipt; every success saves. | Receipt-variant trace. | **PASS against requested projection** |
| `POST-CON-004` | Command/save failures are explicit and retry preserves the same envelope/run ID. | Command failure, save failure and duplicate-save traces. | **PASS against requested projection** |
| `POST-FIN-001` | Rack-full has zero progression, save, handoff, reward, navigation and result-UI effects. | Six-counter rack-full trace. | **PASS** |
| `POST-FIN-002` | Baseline pass does only progression command then required save; historical handoff stays dormant. | Ordered effects/counter assertions. | **PASS** |
| `POST-FIN-003` | First clear of index `9` is `catalog-completed`, never an unlock of scalar index `10`. | Committed/duplicate final-level trace. | **PASS against requested projection** |

## Shared harness rules

- Use the production neutral catalog/input/completion/output/envelope factories;
  never cast malformed data into success or strip extra fields.
- Use exactly `Preparation` and `Post`. Busy/Base/persistence/routing are not
  extra phases.
- Canonical output validation context stays separate from the five-key
  envelope and is stable across Post retry.
- Record exact call counts for progression, save, handoff, reward, navigation
  and result presentation.
- Event acknowledgements and elapsed time never complete Base, command or save.
- Headless traces prove contracts only; they do not self-approve visual output.

## `PRE-CON-001` and `PRE-FIN-001` - finite normal start

**Fixture:** canonical summary `0..9`; public highest playable index `0` or `9`;
typed start-eligible state; validated run ID; fixed uint32 seed; canonical Base
pass/rack-full completion.

**Action:** initialize from the finite public view, browse only adjacent catalog
entries, validate availability/state, create the exact input, call Base once,
validate completion and create the exact envelope.

**Oracle:**

- catalog entries are exactly index `0..9`, IDs `level-01..level-10`;
- left at `0` and right at `9` remain in place; `10/51` are not configured;
- completed campaign initializes at public playable index `9` without exposing
  private raw cursor;
- Base receives exactly frozen `{ levelIndex, randomSeed }`;
- envelope keys are exactly `runId`, `input`, `output`, `startedAtMs`,
  `endedAtMs`; context is separate;
- no geometry, display, progression, reward, route or presentation field leaks.

## `PRE-CON-002`, `PRE-FIN-002` and `PRE-FIN-003` - fail closed

**Fixture matrix:** concurrent entry; malformed public highest; scalar-valid but
unconfigured `10/51`; configured locked entry; invalid run ID/seed; Base
`level-not-found`, `invalid-level-config`, `level-config-integrity`,
`invalid-input`, `cancelled`, `runtime-error`; completion/envelope with a foreign
field.

**Oracle:**

- unconfigured/locked fails before run ID, seed and Base;
- Base/config/cancel/runtime never creates a replacement failed output;
- invalid completion/envelope preserves the nested cause and never enters Post;
- progression, save, handoff, reward, navigation and result-presentation call
  counts are all zero.

## `POST-CON-001` and `POST-FIN-001` - rack-full and invalid envelope

**Fixture:** one canonical settled `failed/rack-full` envelope and one forged
envelope enriched with reward/config data.

**Action:** call Post with the original canonical context.

**Oracle:** forged input fails before every effect. Canonical rack-full records
only the factual branch and headless completion. Both have zero progression,
save, handoff, reward, navigation and result presentation. No first-clear,
route or economy conclusion is inferred.

## `POST-CON-002..004` and `POST-FIN-002` - pass ordering and retry

**Fixture matrix:** canonical pass plus command results committed/duplicate
`advanced`, `catalog-completed`, `replay`; command error/conflict; save accepted
or failed.

**Oracle:**

1. Envelope validates before effects.
2. Progression command starts exactly once per Post attempt.
3. Command error makes save count zero.
4. Every successful committed or duplicate result makes save count one.
5. Save failure ends the attempt; same-envelope retry returns duplicate and
   saves again without rerunning Base.
6. Handoff, reward, navigation and result-presentation counts stay zero for all
   variants.
7. Receipt, not Preparation hint, owns advanced/completed/replay truth.

## `POST-FIN-003` - finite final clear

**Fixture:** canonical pass at index `9`, once as a committed owner result and
once as an exact duplicate.

**Oracle:** both return the stored `catalog-completed` receipt and require save;
neither receipt has `newlyUnlockedLevelIndex`. Catalog availability for scalar
`10` remains `not-configured`. A later replay of index `9` is `replay`, while
the public highest playable entry remains `9` and campaign status remains
`catalog-completed`.

## Exact cross-layer dependency request

Before this Gearbox task can finish, the progression owner must provide a
finite ten-level contract satisfying all of the following:

1. Public view exposes only `highestPlayableUnlockedLevelIndex` guaranteed
   catalog-backed `0..9` and `campaignStatus: in-progress|catalog-completed`.
2. A typed per-level query reports `locked`, `current-first-clear` or
   `cleared-replayable`; raw `progressionCursor` remains private.
3. First clear of index `0..8` returns `advanced` and may name only the next
   index `1..9`; first clear of index `9` returns `catalog-completed` and names
   no new index; later configured clears are `replay`.
4. Raw persisted values `10`, `12`, `16` and `51` are preserved privately but
   project publicly to highest playable `9` plus `catalog-completed`; they do
   not manufacture config.
5. Command ordering is: validate primitive run ID/index; exact ledger match
   returns duplicate; same run/different attempted index returns
   `idempotency-conflict` even when attempted index is unconfigured; only a new
   run then checks catalog/unlock/campaign eligibility.
6. Every committed or duplicate `advanced`, `catalog-completed` or `replay`
   success requires the progression save slot. Conflict, locked,
   not-configured, malformed or deferred-policy errors require no save.
7. Negative/unsafe legacy `C_Screw` policy remains deferred with no state
   install/write/delete until the project owner records the decision.

The progression owner may choose its private representation. Gearbox requests
observable query/command/save behavior, not an internal implementation.

## Verification

Run from the game Git root:

```powershell
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
```

Phase-A expected result: finite Gearbox traces pass, Neutral remains `20/20`,
Base remains `12/12`. Final Gearbox evidence must rerun after replacing the
local requested progression projection with the delivered neutral capability.

## Review guide

Objective: verify exactly two finite Gearbox phases whose only successful Post
effect is progression command followed by required save. Review in this order:

1. This acceptance file: confirm finite invariants, zero-effect matrix and the
   cross-layer request.
2. [FLOW.md](FLOW.md), [PREPARATION.md](PREPARATION.md) and
   [POST.md](POST.md): confirm ownership and ordered phase paths.
3. [DATA.md](DATA.md): confirm raw progression cursor, Base config and all
   retention state remain private to their owners.
4. The executable trace test: confirm production neutral factories, exact
   catalog bounds, final-level behavior and effect call counts.

Critical risks are treating scalar `10/51` as levels, accepting an unavailable
public frontier, fabricating a Base failure, embedding validation context in the
envelope, saving before command success, skipping save for duplicates, calling
the dormant handoff, or creating level `10` after the final clear.

Known limitations: the finite progression contract/receipt is pending; the
current local test projection must not ship as neutral authority. Stage 3
runtime, GearboxLab panel, result/map presentation, economy and all
player-visible QC remain unopened. The next unopened gate is Gate 1; no worker
commit or task completion is claimed by this Phase-A draft.
