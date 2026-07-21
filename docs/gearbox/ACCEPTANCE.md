# Gearbox Stage 1 acceptance - selector and progression correction

## Current state

- Corrected Gate 0 baseline:
  `ccef8ae43a765806a73e9452bdc178aad60ad9df`.
- Accepted request:
  `stage1-selector-challenge-gearbox-contract-20260721`.
- Active corrective task: `stage1-correct-selector-progression-flow`.
- Quality mode: headless.
- Gate 1 and Stage 2 remain closed.

Passing this acceptance set makes the worker output ready for independent
audit. It does not complete the task or approve a gate.

## Exact acceptance set

| ID | Requirement | Executable proof |
| --- | --- | --- |
| `PRE-CON-001` | Gearbox has exactly Preparation and Post. | frozen top-level object has exactly two phase keys |
| `PRE-CON-002` | Selector context is ephemeral; an enabled Challenge re-queries the exact selected index before construction. | exact frozen projection plus ordered display/final-query/construction events |
| `PRE-FIN-001` | Arrows browse configured entries only and never call Base. | full `0..9` traversal and explicit playable `5 -> locked 6`, Base `0` |
| `PRE-FIN-002` | Locked, stale, typed-error, malformed, mismatched and unconfigured selections call Base zero times. | independent fail-closed traces with zero construction/Base |
| `PRE-FIN-003` | Playable and completed-replayable selections call Base once only after the final query. | playable `5` and completed `0`, exact two-key input, Base `1` each |
| `POST-CON-001` | Post accepts and preserves only the canonical five-key completed envelope. | canonical failure accepted; extra-key candidate rejected before entry |
| `POST-CON-002` | `recordPassedLevel` is Post's sole downstream command and Post owns no progression state. | command census, zero Post state queries and exact command arguments |
| `POST-FIN-001` | Canonical factual pass invokes the command exactly once and surfaces its typed receipt/error. | validated receipt case and typed-error case, command `1` each |
| `POST-FIN-002` | Canonical factual failure invokes the command zero times. | preserved settled-full output and command `0` |
| `POST-FIN-003` | Cancellation, Base error, invalid output/envelope and forgery invoke the command zero times. | all no-valid-pass branches retain command `0` |

No other Gearbox acceptance ID is active for this corrective task.

## Verification commands

Run from `D:\workspace\cocos-games\giai-do-vit`:

```powershell
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
$env:COCOS_TYPESCRIPT_RUNTIME='tsx'
node tools\run-typescript.mjs --test test\gearbox\stage1\finite-contract-traces.test.ts
Remove-Item Env:COCOS_TYPESCRIPT_RUNTIME
node tools\run-typescript.mjs --test test\contracts\stage1-contracts.test.ts
node tools\run-typescript.mjs --test test\retention\level-progression\stage1\*.test.ts
node tools\run-typescript.mjs --test test\base-layer\stage1\level-catalog-contract.test.ts
npm.cmd run example
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
git -c core.safecrlf=false diff --check -- docs/gearbox test/gearbox/stage1/finite-contract-traces.test.ts .agent-work/layers/gearbox
node tools\agent-workspace.mjs validate --project . --json
```

Expected results:

- Gearbox native: `10/10`;
- Gearbox tsx: `10/10`;
- Neutral: `18/18`;
- retention discovery: one file, `8/8`;
- Base: `11/11`;
- example and layered-doc checks: success;
- scoped diff: no whitespace errors;
- workspace validation: zero errors; active-output warnings may remain until the
  orchestrator handles lifecycle.

## Review Guide

### Objective and expected end state

Confirm a finite, exactly two-phase Gearbox contract in which selector browse
never starts Base, locked or invalid final states fail closed, playable and
completed selections start Base exactly once after a final same-index query,
and only canonical pass reaches `recordPassedLevel`.

### Critical decisions and risks

- A displayed enabled state is not launch authority; the final query is.
- Neutral `completed` means completed-replayable, not a launch terminal.
- The catalog domain remains exactly configured indices `0..9`.
- Post revalidates the five-key envelope before outcome interpretation.
- Command receipt/error is surfaced; Gearbox never writes progression state.

### Ordered review path

1. This file: confirm authority, exact ten-ID set, commands and closed gates.
2. [`DATA.md`](DATA.md): confirm selector, Base input, envelope and command
   result shapes.
3. [`FLOW.md`](FLOW.md): confirm the end-to-end two-phase sequence and stop
   branches.
4. [`PREPARATION.md`](PREPARATION.md): confirm browse, enablement and final
   query ordering.
5. [`POST.md`](POST.md): confirm canonical pass-only command behavior.
6. [`LAB.md`](LAB.md): confirm deterministic fixtures and scenario mapping.
7. [`finite-contract-traces.test.ts`](../../test/gearbox/stage1/finite-contract-traces.test.ts):
   run both TypeScript paths and inspect the exact traces.
8. Private receipt
   `.agent-work/layers/gearbox/receipts/stage1-correct-selector-progression-flow-20260721.json`:
   confirm hashes, regression totals, scope and lifecycle non-claims.

### Limitations and next unopened gate

This is contract-and-trace evidence only. It adds no production selector,
gameplay code or player-visible acceptance. The worker creates no commit and
does not change task lifecycle. Gate 1 is the next unopened gate and remains
closed pending independent review.
