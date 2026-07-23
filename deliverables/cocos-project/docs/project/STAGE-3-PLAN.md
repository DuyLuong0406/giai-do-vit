# Giai Do Vit - Stage 3 Gearbox execution plan

## Objective and expected end state

Implement one config-driven orchestration layer with exactly two phases:
Preparation selects and authorizes an exact configured level, invokes the
approved Stage 2 Base API once, and returns a canonical completion envelope;
Post validates that envelope, preserves factual Base output unchanged and
commits progression only for a canonical pass. Gearbox remains independently
executable with mocks; Base remains executable without Gearbox or retention.

Gate 3 can be proposed only after the headless core, production Base adapter,
failure matrix, same-API GearboxLab and any approved UI slice in scope pass the
project's logic/runtime evidence boundary. Gate 3 is not pre-approved.

## Current execution checkpoint

The stable Gearbox owner has completed and verified the headless two-phase
core, production Base adapter and pure same-API Lab. Project decision
[`STAGE-3-ART-DECISION-20260722.md`](STAGE-3-ART-DECISION-20260722.md)
records important missing assets as `NONE`, the developer's conditional
auto-approval mechanism and the reuse-only exception. Cocos UI remains blocked
until the subsequent Gearbox inventory task records its actual canonical hash
after satisfying every condition.

Project adoption
[`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md)
now selects the machine-supported `logic-only` QC contract from exact reviewed
control-plane commit `bdb23b08d9fc25eccdbc37d69c488814e46061e0`. The
orchestrator must pin that adoption file's SHA-256 in workspace and use the
official CLI to reconfigure any untouched legacy preflight. The independent QC
owner must then write the Stage 3 verification plan/execution preflight before
the player-visible selector/Lab task activates. This adds no visual claim,
framework merge/release or Stage 4 authority. Gate 3, Stage 4, production
retention and production persistence remain closed.

## Ownership and task sequence

1. Complete this Project opening and handoff.
2. Exhaustively inventory selector elements. Automatically stamp decision ID
   `stage3-selector-art-delegated-auto-approval-20260722` only when coverage is
   `100%`, questions/clarifications are zero, minimum confidence is `0.8`,
   important missing assets remain `NONE` and the exact content hash is
   recorded; otherwise stop for the developer. No layout/Cocos UI mutation
   beforehand.
3. Stable `gearbox-agent` implements only its headless task paths under
   `assets/app/gearbox`, `docs/gearbox` and `test/gearbox`.
4. Cocos UI/Lab reconstruction starts only after the conditional inventory
   approval is stamped. Current workspace scopes route
   `.game-art/ui/gearbox-selector`, `extensions/gearbox-lab` and
   `docs/evidence/gearbox/selector-ui` to Gearbox, and route sibling
   `assets/app/gearbox.meta` to Integration. Each runtime task must still list
   its exact scene/prefab/resource/metadata paths.
5. Independent QC writes a logic-only verification plan and execution
   preflight for the player-visible selector/Lab slice. Only a passing
   preflight permits producer activation; producer completion later requires a
   passing independent round with distinct logic/runtime/build artifacts.
6. Commit each coherent verified major bundle, then export an exact-commit
   isolated snapshot for developer testing.
7. Project may prepare Gate 3 only after owner receipts; Stage 4 stays closed
   until explicit Gate 3 approval.

## Preparation phase

Preparation must load the canonical finite catalog; browse exact indices
`0..9` with no wrap/clamp/modulo/fallback; query state for presentation; and
query the same selected index again on Challenge. Locked, absent, malformed,
provider-error or stale/mismatched selections produce zero Base calls. Only
`playable` or `completed` may acquire a typed uint32 seed, create immutable
`{ levelIndex, randomSeed }`, and invoke Base exactly once. Overlap returns a
typed busy result. Successful Base output becomes exactly the five-key envelope
`{ runId, input, output, startedAtMs, endedAtMs }`; cancellation/errors remain
Result alternatives.

## Post phase

Post revalidates the exact envelope against catalog, started input and frozen
Base context; preserves the six-group Base output unchanged; and invokes
`recordPassedLevel(runId, levelIndex)` exactly once only for canonical
`passed / board-cleared`. Failed, cancelled, Base-error, malformed, forged or
mismatched runs invoke no progression command. A repeated canonical pass calls
the injected command again; the progression feature serially returns `replay`.
Post awaits the command Result directly. `advanced`/`catalog-completed` save,
then emit completion; `replay` skips save and emits no progression-change event
while remaining observable in the typed result/trace. Stage 3 injects a save
recorder; it owns no production slot, schema, migration or default state.

### Injected save-trace boundary

The Stage 3 save port is an injected Lab/fake trace seam only. It proves call
ordering and factual result reporting; it does not select or approve a
production storage provider, save slot, schema, durability, retry or recovery
policy. For `advanced` and `catalog-completed`, the progression command commits
before the injected save call. If that save fails, Post terminates with
`committed: true` and `persisted: false`, emits no success event, performs no
navigation, and makes no automatic retry, rollback or recovery claim.

A later `replay` still skips save and therefore cannot repair an earlier failed
save. `runId` remains correlation-only: Stage 3 owns no processed-run ledger,
save-repair ledger or durable-idempotency policy. Production persistence is a
Stage 4 concern and remains closed, together with Stage 4 itself, until explicit
Gate 3 approval.

## Required failure and idempotency matrix

| Scenario | Required result |
| --- | --- |
| Busy/overlapping Challenge | typed rejection; zero second Base call |
| Locked/stale/malformed query | typed rejection; zero Base calls |
| Seed/input rejection | typed rejection; zero Base calls |
| Base failure/cancellation | preserve error; zero Post command/save/event |
| Invalid/forged/mismatched envelope | fail closed; zero command/save/event |
| Factual board failure | unchanged output; zero progression command |
| Progression command failure | unchanged output plus typed Post failure; no save/event |
| Repeated canonical pass/run ID | call command again; typed `replay`; no save or progression-change event |
| Save failure after committed command | terminal `committed: true`, `persisted: false`; no success event/navigation, retry, rollback or recovery |
| `advanced` / `catalog-completed` | one command, then save, then completion event/navigation |
| `replay` | one command; no save; typed completion observation only |

`runId` remains correlation-only. Gearbox owns no processed-run/save-repair
ledger or deduplication policy and cannot invent durable retention history.

## Adapters, mocks and GearboxLab

- `BaseLayerRunAdapter` is the sole production bridge to approved Stage 2 Base
  and preserves immutable input/output/error contracts.
- progression, seed, clock, save, event and navigation dependencies are
  injected once at composition; no global service locator.
- independent GearboxLab creates immutable versioned scenarios and invokes the
  same Preparation/Post production APIs.
- fixtures cover locked/playable/completed, all ten indices, pass/fail/cancel,
  busy, Base/command/save failure and repeated run IDs with typed call traces.
- pure Lab belongs to the headless task; dockable Cocos GearboxLab belongs to
  the later approved-inventory UI task.

## Verification and Gate 3 blockers

The owner preserves Stage 1 `PRE-*`/`POST-*` IDs and passes all `GBX-S3-*` IDs
declared by its task under native and `tsx` paths. It runs layered-doc and
workspace validation; web-facing slices get objective in-app Browser smoke.
Independent QC, not the producer, may pass the selected mode only after three
distinct hashed artifacts prove logic, production runtime and build/standalone
boot. No screenshot, viewport, visual-fidelity, game-feel or balancing claim is
permitted. The separate developer snapshot/manual review never substitutes for
those machine buckets or changes QC state.

Gate 3 is blocked by any extra/missing phase, rewritten Base output,
locked/stale launch, non-pass progression, wrong command-save-event order,
save or progression-change event on `replay`, missing production adapter/Lab
parity, UI work before the conditional inventory decision is stamped, missing
or changed inventory hash, coverage below `100%`, any unresolved question,
confidence below `0.8`, unresolved important asset, generated/reskinned art,
absent QC-owned logic-only preflight/round evidence, absent verified
commit/receipt, or leaked Stage 4/retention behavior.
