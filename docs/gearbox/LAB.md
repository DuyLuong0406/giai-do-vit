# Gearbox headless lab - selector and pass traces

## Purpose

The executable Lab is
[`finite-contract-traces.test.ts`](../../test/gearbox/stage1/finite-contract-traces.test.ts).
It runs the current Neutral catalog, state/command validators, Base input/output
validators and completed-envelope validator through the same two-phase contract
described by the Gearbox docs.

This task is headless. Deterministic queries, immutable values, ordered events
and call counts are the evidence; no browser capture is required for this
slice.

## Fixtures

Each test creates a fresh harness with:

- the canonical ten-entry catalog;
- a scripted `LevelProgressionCapability` using the real state and receipt
  validators;
- deterministic run identity, seed and timestamps;
- a Base double returning a validated pass, validated factual failure, typed
  error, cancellation or deliberately invalid output;
- a command double returning a validated receipt or typed error; and
- counters for browse transitions, queries, construction, Base, envelope,
  Post and `recordPassedLevel`.

The harness stores no selected level or private progression state. Selector
projections are passed explicitly between pure Preparation operations.

## Scenario matrix

| Test ID | Required trace |
| --- | --- |
| `PRE-CON-001` | top-level phase object has exactly `Preparation`, `Post` |
| `PRE-CON-002` | exact frozen projection; display query then final same-index query before construction |
| `PRE-FIN-001` | browse configured `0..9`; explicit playable `5 -> locked 6`; Base `0` |
| `PRE-FIN-002` | disabled locked, stale-to-locked, typed error, malformed, mismatched and unconfigured; Base `0` |
| `PRE-FIN-003` | playable `5` and completed `0`; two state queries then Base `1` with exact input |
| `POST-CON-001` | canonical five-key envelope accepted/preserved; extra-key envelope rejected |
| `POST-CON-002` | sole downstream command is `recordPassedLevel`; Post state queries `0` |
| `POST-FIN-001` | canonical pass command `1`; exact typed receipt/error surfaced |
| `POST-FIN-002` | canonical factual failure command `0` |
| `POST-FIN-003` | cancellation, Base error, invalid output and forged envelopes command `0` |

## Focused commands

Native TypeScript path:

```powershell
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
```

Fallback TypeScript path:

```powershell
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
Remove-Item Env:COCOS_TYPESCRIPT_RUNTIME
```

Expected result on each path: exactly 10 tests, 10 passed, 0 failed, 0 skipped.
