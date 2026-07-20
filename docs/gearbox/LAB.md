# Giai Do Vit - Finite Gearbox Lab contract

## Stage 1 status

The current evidence is a headless executable trace oracle at
[`finite-contract-traces.test.ts`](../../test/gearbox/stage1/finite-contract-traces.test.ts).
It uses production neutral catalog, input, output, completion and envelope
factories with injected fakes. It is enabling contract evidence only, not an
implemented Stage 3 editor panel, Cocos Browser Preview or player-visible PASS.

The final Stage 1 trace must replace its local progression consumer projection
with the neutral capability delivered by the progression owner. Until that
receipt is consumed, the Gearbox corrective remains blocked.

## Future independent GearboxLab

The Stage 3 lab will call the same production Preparation/Post APIs and offer
three one-shot modes:

1. **Preparation only**: configure canonical catalog/progression query fakes,
   browse/start intent, run ID, seed, clock and Base result; inspect selection,
   exact input, completion/envelope or typed stop.
2. **Post only**: supply one canonical envelope/context bundle, progression
   command result and save report; inspect ordered effects and retry data.
3. **Full flow**: execute Preparation then zero or one Post attempt, proving
   that errors/cancellation never enter Post and that only a canonical pass can
   reach command/save.

No full game bootstrap, concrete progression feature, Production Profile or
service locator is required for the isolated lab.

## Editable dependency presets

| Preset | Values |
| --- | --- |
| Catalog | Approved canonical ten-entry summary; corrupt/structural-clone/unavailable fixtures. |
| Progression view | Highest playable `0..9`; campaign `in-progress` or `catalog-completed`; invalid unavailable-highest fixture. |
| Level state | `locked`, `current-first-clear`, `cleared-replayable`. |
| Selection | Left, right, Start and Close sequences bounded to canonical entries. |
| Run identity/seed | Valid/invalid run IDs; fixed uint32 seeds including `0` and `305419896`; source failures. |
| Base | Canonical pass, canonical rack-full, each config/input/cancel/runtime error, invalid completion/envelope. |
| Progression command | Committed/duplicate advanced, catalog-completed, replay; conflict/error. |
| Save | Required slot accepted, missing, issue/failed, retry success. |

The panel performs only basic input-shape validation. Production factories and
owners remain authoritative.

## Required Stage 1 trace scenarios

| Scenario | Expected trace/result |
| --- | --- |
| `GB-S1-FINITE-CATALOG` | Entries exactly `0..9`; right at `9` and left at `0` stay put; `10/51` unavailable. |
| `GB-S1-FINITE-VIEW` | Public highest is catalog-backed; completed campaign initializes at `9`; no raw cursor field. |
| `GB-S1-LOCKED` | Locked configured entry rejects before run ID/seed/Base. |
| `GB-S1-EXACT-INPUT` | Base receives one frozen two-key input; normal result forms one five-key envelope. |
| `GB-S1-BASE-SKIP` | Config/integrity/input/cancel/runtime errors create no Post/effects. |
| `GB-S1-INVALID` | Extra completion/envelope field fails before every Post effect. |
| `GB-S1-RACK-FULL` | Post validates factual failure; all effect counters remain zero. |
| `GB-S1-PASS-SAVE` | Command precedes required save; handoff/reward/map/result counters remain zero. |
| `GB-S1-FINAL` | Level index `9` first clear consumes `catalog-completed` and never names index `10`. |
| `GB-S1-DUPLICATE` | Exact duplicate keeps stored effect and requires save again. |
| `GB-S1-FAILURES` | Command failure skips save; save failure stops all later work; same envelope is retry identity. |

## Inspection output

Each one-shot result shows and allows copying:

- canonical catalog identity and selected entry;
- finite public progression view and per-level state;
- exact `RunInput` and separate Base completion/context facts;
- exact five-key envelope when one exists;
- ordered Preparation and Post trace;
- command receipt and `SaveReport` when applicable;
- six exact call counters: progression, save, handoff, reward, navigation and
  result presentation;
- typed error plus nested canonical cause;
- explicit `Post entered: yes/no`.

## Retry comparison

The lab compares two Post attempts without rerunning Base. It must show byte-
stable run ID/input/output/timing/context, a committed first result followed by
an exact duplicate receipt, required save on both attempts and zero handoff/
reward/presentation work. A same-run/different-level variant must surface the
owner's idempotency conflict before save.

## Quality and release boundary

This contract is `headless`; no screenshots are required for the Stage 1
oracle. A later player-visible selector/result implementation requires its own
Target Output Pack, Resource Report, Cocos Browser Preview in Google Chrome and
independent QC PASS. Lab fixtures/profiles are namespaced and excluded from the
release entry point.
