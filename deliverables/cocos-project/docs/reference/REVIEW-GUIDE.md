# Stage 1 Reference review guide — player level selector

## Objective and expected end state

Review the 2026-07-21 developer-authoritative selector/progression evidence.
The expected end state is three byte-stable PNG records and a consistent
Reference boundary in which locked Level 7 cannot start Base, current/playable
Level 6 can start Base, and completed/replayable Level 1 can start a replay.
Gearbox Preparation owns selector UI and the pre-Base check; private campaign
facts belong to the independent level-progression capability.

## Critical decisions and risks

1. Preserve the three state meanings exactly; do not turn the labels into a
   new Base field or let a locked challenge invoke Base.
2. Keep browsing, selected label, preview, and enablement in Preparation while
   retaining private progression-fact ownership in the retention feature.
3. Keep the finite catalog at configured indices `0..9`; no fallback may
   manufacture another level.
4. Treat `X2` as visible reference only. It appears even on locked and
   completed samples and proves no economy, grant, save, or migration rule.
5. Do not infer storage durability. Persistence requirements, schema,
   slot/version, save order, recovery, and migration are separate
   Project/implementation decisions.
6. Treat all three files as variable-size still references, not production
   assets, exact responsive specifications, or runtime/QC PASS.

## Ordered review path

1. [Evidence README](evidence/user-selector-progression-20260721/README.md) and
   [manifest](evidence/user-selector-progression-20260721/manifest.json) —
   confirm provenance, dimensions, hashes, visible facts, and deferred claims.
2. [UI-FLOW.md](UI-FLOW.md) and
   [PREPARATION.md](gearbox/PREPARATION.md) — confirm all three challenge
   outcomes and the final pre-Base check.
3. [level-progression behavior](retention/level-progression/BEHAVIOR.md),
   [user flow](retention/level-progression/USER-FLOW.md), and
   [visual audit](retention/level-progression/VISUAL-AUDIT.md) — confirm private
   fact ownership, state semantics, storage deferral, and visual limits.
4. [META.md](META.md) and [POST.md](gearbox/POST.md) — confirm `X2`, save,
   migration, and result effects remain outside what the selector images prove.
5. Reference receipt
   `.agent-work/layers/reference/receipts/stage1-record-player-level-selector-evidence-20260721.json`
   — confirm acceptance outcomes, output hashes, checks, and downstream routing.

## Verification commands and expected results

Run from `D:\workspace\cocos-games\giai-do-vit`.

```powershell
Get-Content docs\reference\evidence\user-selector-progression-20260721\manifest.json -Raw | ConvertFrom-Json | Out-Null
Get-Content .agent-work\layers\reference\receipts\stage1-record-player-level-selector-evidence-20260721.json -Raw | ConvertFrom-Json | Out-Null
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
git diff --check -- docs/reference .agent-work/layers/reference
```

Expected: both JSON files parse, layered docs pass, and the scoped diff has no
whitespace errors.

Recompute SHA-256 for the three normalized PNGs. Expected, in file order:

- `locked-level-07.png` — `40feeaba1c23703d5b5e8ab67c20b27884029354760b5462f643a5a4f84cb8b9`;
- `playable-level-06.png` — `dbd5f3cd4cc008ea3cd966db0ff07c577ac8cd89cae7dbd2f0d5ef51200aff2e`;
- `completed-level-01.png` — `7e45f45d6724c1c58d5622ff3013fa117798065d6ad5ccf15651c9777102ce9d`.

The stored hashes, byte counts, and dimensions must also match their source
attachments while those temporary paths remain available.

## Limitations and handoff

This work freezes Reference evidence only. It does not define exact Neutral or
retention TypeScript contracts, persistence requirements/schema/migration,
reward economy, Cocos implementation, production resources, or player-visible
tolerance. The orchestrator owns task lifecycle and stage commit. Recommended
next routing is Project boundary reconciliation, Neutral progression contract,
Gearbox corrective contract, retention implementation contract, then
independent QC target/resource preflight before any visible implementation.
Gate 1 and Stage 2 remain closed until their separate acceptance conditions
pass.
