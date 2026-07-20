# Giai Do Vit - corrected Gate 0 Review Guide

## Objective and expected end state

Review the source-aligned candidate produced after supplement withdrawal. The
expected end state is a developer can approve or reject one coherent baseline
with these facts:

- corrected Gate 0 is `READY_FOR_DEVELOPER_APPROVAL`, not approved;
- Stage 1 is paused; Gate 1, Stage 2 and runtime are closed;
- historical approval/time/commit and supersession remain intact;
- candidate identity is version
  `2.0.0-gate0-candidate-source-aligned`, digest
  `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`,
  `runtimeApproved=false`;
- ten complete boards are `C1..C8,C3,C4`, configured 132/498/166 and unique
  source 8/104/393/131;
- source tap/coverage/three-box/five-tray/queue behavior is current and
  supplement-only mechanics are not;
- the 1,800-second curve is provisional and unmeasured;
- QC authority and partial portrait gaps are explicit, while production
  preflight remains blocked and no player-visible PASS exists;
- Stage 1 can open only after explicit developer approval, then refreezes Base
  and Neutral before Gearbox and progression.

The original worker handoff was **FIX_READY**. The orchestrator subsequently
completed task `stage0-reopen-project-after-reference-withdrawal`, and the
Project agent runtime is now stopped. Neither that lifecycle completion nor
this metadata correction creates a stage commit or approves a gate.

## Critical decisions and risks

1. The ten catalog entries reuse eight authored boards. Configured occurrences
   (132 plates/498 holes/166 triples) must not be confused with unique source
   content (104/393/131).
2. Levels 9 and 10 are explicit `Customs3`/`Customs4` repeats. Source formulas,
   modulo lookup and generated defaults are forbidden.
3. Exact lookup fails before interaction. Screenshots, OCR, captured scenes,
   prior output and docs/inputs cannot construct runtime level data.
4. Whole-board complete triples and deterministic target queues do not prove a
   legal tap order under coverage, three active colors and a five-slot tray.
5. The source-aligned candidate is tap-only portrait/Vietnamese. Restoring any
   supplement-only landscape/rack/rotation/timer/lock/phase/result/meta feature
   without fresh owner evidence would be scope drift.
6. Five Base cues are exact candidate data; win/lose, result panels and first-
   clear `X2` remain Post-owned.
7. Per-level seconds sum exactly to 1,800 but are not measurements or a runtime
   countdown. The 27-33 minute claim remains blocked pending the declared
   five-player/three-seed protocol with failed/retried/cancelled attempts.
8. `REF-RT-001..011` and `USER-PORTRAIT-001..011` are bounded visual targets;
   `REF-RT-012` is console-only. Level 5 lacks gameplay portrait evidence and
   Levels 1-2/6-10 lack portrait evidence entirely.
9. Evidence integrity PASS is not production readiness. Scenes, prefabs,
   isolated assets, fonts, audio mappings and import settings are not audited.
10. Historical Stage 1 WIP is parked, not current. Reviewing or extending it
    before new approval/refreeze would bypass the stable-owner chain.

## Ordered review path

Review in decision order, not implementation order:

1. [Withdrawal failure evidence](../../.agent-work/failures/stage0-reference-supplement-withdrawn-20260720.md)
   and [historical approval](GATE-0-APPROVAL-20260720.md) - confirm why authority
   changed and that the original decision/time/commit remains preserved and
   superseded.
2. [`GATE-0-CORRECTIVE.md`](GATE-0-CORRECTIVE.md) - confirm the candidate
   identity, current owner receipts, source mechanics, target boundary and
   ready-not-approved state.
3. [`ACCEPTANCE.md`](ACCEPTANCE.md) - confirm all twelve task acceptance IDs,
   their bounded PASS meanings and the pending developer verdict.
4. [`SCOPE.md`](SCOPE.md), [`KPI.md`](KPI.md) and
   [`ARCHITECTURE.md`](ARCHITECTURE.md) - confirm product/config scope, exact
   counts/duration protocol and ownership/data boundaries.
5. [Base candidate catalog](../base-layer/config/level-catalog.proposed.json),
   [schema](../base-layer/config/level-config.schema.json) and
   [Base acceptance](../base-layer/ACCEPTANCE.md) - confirm complete-board
   mappings, digest, source mechanics, closed shape and runtime-false status.
6. [Reference analysis](../reference/REFERENCE-ANALYSIS.md),
   [runtime evidence](../reference/product/RUNTIME-EVIDENCE.md),
   [QC target pack](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md) and
   [Resource Report](../quality/stage0-level-config-baseline/RESOURCE-REPORT.md)
   - confirm evidence authority, partial coverage and blocked production work.
7. [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md) - confirm the pause, post-approval
   Base -> Neutral -> Gearbox -> progression refreeze and Gate 1 conditions.
8. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml) - confirm all
   historical checkpoints/entries remain and the new non-final checkpoint adds
   no duplicate root cause, framework request or mutation authority.
9. Private Reference/QC/Base/Project receipts - confirm hashes, the historical
   worker handoff, current completed/stopped bookkeeping and no worker gate or
   commit claim.
10. [`../README.md`](../README.md) - confirm readers are routed to this current
    candidate rather than historical Stage 1 evidence.

Raw input archives, withdrawn deleted files, generated context packs, vendor
bundles, Cocos caches and parked Stage 1 implementation do not need deep review
and are not modified by this task.

## Exact verification commands and expected results

Run from `D:\workspace\cocos-games\giai-do-vit`.

### Catalog digest and semantics

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node --test --test-isolation=none .agent-work\layers\base-layer\scratch\level-catalog.test.mjs
```

Expected: strict AJV/digest validation PASS; candidate/runtime-false identity;
10 boards, 8 source layouts, configured 132/498/166, unique 104/393/131,
1,800 provisional seconds, 30 board-seed checks, 30 queue-seed checks, five
Base cues, four negative probes and 964 semantic assertions. Test result is
`1 passed / 0 failed`.

### Project learning and layered docs

```powershell
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0-source-aligned-rebase-ready-20260720
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
```

Expected: checkpoint PASS with 11 project-learning entries unchanged and no
framework action; layered docs PASS with one retention feature folder validated.

### Local Markdown links

```powershell
$files = @('docs/project/SCOPE.md','docs/project/ARCHITECTURE.md','docs/project/ACCEPTANCE.md','docs/project/KPI.md','docs/project/STAGE-1-PLAN.md','docs/project/GATE-0-CORRECTIVE.md','docs/project/REVIEW-GUIDE.md','docs/README.md')
$missing = @()
foreach ($file in $files) {
  $text = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $file))
  foreach ($match in [regex]::Matches($text, '\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)')) {
    $link = $match.Groups[1].Value
    if ($link -match '^[a-z]+:' -or $link.StartsWith('#')) { continue }
    $target = Join-Path (Split-Path -Parent $file) ([uri]::UnescapeDataString($link))
    if (-not (Test-Path -LiteralPath $target)) { $missing += "$file -> $link" }
  }
}
if ($missing.Count) { $missing; exit 1 }
'Markdown link audit PASS'
```

Expected: `Markdown link audit PASS` and zero missing links.

### Coherence and stale-authority guard

```powershell
$files = @('docs/project/SCOPE.md','docs/project/ARCHITECTURE.md','docs/project/ACCEPTANCE.md','docs/project/KPI.md','docs/project/STAGE-1-PLAN.md','docs/project/GATE-0-CORRECTIVE.md','docs/project/REVIEW-GUIDE.md','docs/README.md')
$all = ($files | ForEach-Object { [IO.File]::ReadAllText((Resolve-Path $_)) }) -join "`n"
$required = @('READY_FOR_DEVELOPER_APPROVAL','2.0.0-gate0-candidate-source-aligned','757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52','runtimeApproved=false','132','498','166','104','393','131','REF-RT-012','USER-PORTRAIT-011','BLOCKED_NOT_STARTED','964')
$forbidden = @(
  ('1.0.1-gate0-' + 'proposed'),
  ('1.0.1-gate0-' + 'approved'),
  ('runtimeApproved' + '=true'),
  ('Stage 1 | **' + 'ACTIVE**'),
  ('122 ' + 'phase'),
  ('462 ' + 'holes')
)
foreach ($value in $required) { if (-not $all.Contains($value)) { throw "missing current fact: $value" } }
foreach ($value in $forbidden) { if ($all.Contains($value)) { throw "stale active fact: $value" } }
'Project coherence/stale guard PASS'
```

Expected: `Project coherence/stale guard PASS`.

### Evidence receipt identities

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath `
  .agent-work\layers\reference\receipts\stage0-rebase-reference-after-supplement-withdrawal-20260720.json, `
  .agent-work\layers\quality-control\receipts\stage0-rebase-qc-targets-to-current-evidence-20260720.json, `
  .agent-work\layers\base-layer\receipts\stage0-rebase-source-aligned-base-design-20260720.json, `
  .agent-work\layers\project\receipts\stage0-record-withdrawal-and-reopen-gate0-20260720.json
```

Expected SHA-256 in the same order:

1. `901f5b79e74a6d11edfc1f888294f43608765d1010afd5e7719639cf2dcca2cb`;
2. `abf33c3d915a2d05bda91c9c16fc442621673a5fed53c2b3181e3f13b29b9a75`;
3. `9b62bd97c7e9f9f66d0c9fe5001ea7b7e3c5b90c1eda8ab4de967d63245c4c85`;
4. `4ef1727732155e4288c4b50f167b0890ec661b04dfe1dd8c85254c84c0cdd0f3`.

### Workspace and diff

```powershell
node tools\agent-workspace.mjs validate --project . --full --json
git -c core.safecrlf=false diff --check -- docs/project/SCOPE.md docs/project/ARCHITECTURE.md docs/project/ACCEPTANCE.md docs/project/KPI.md docs/project/STAGE-1-PLAN.md docs/project/GATE-0-CORRECTIVE.md docs/project/REVIEW-GUIDE.md docs/project/FRAMEWORK-IMPROVEMENTS.yaml docs/README.md .agent-work/layers/project/receipts/stage0-reopen-project-after-reference-withdrawal-20260720.json
git diff --name-only -- docs/project/SCOPE.md docs/project/ARCHITECTURE.md docs/project/ACCEPTANCE.md docs/project/KPI.md docs/project/STAGE-1-PLAN.md docs/project/GATE-0-CORRECTIVE.md docs/project/REVIEW-GUIDE.md docs/project/FRAMEWORK-IMPROVEMENTS.yaml docs/README.md
```

Expected after the orchestrator refreshes any pack invalidated by this metadata
correction: workspace `valid=true` and zero errors. Before that refresh, record
the exact stale-pack errors rather than carrying an earlier active-task warning
snapshot forward. Diff check emits no whitespace errors. The name-only set is
exactly the nine planned Project outputs; the private receipt is additional task
evidence.

## Historical worker verification snapshot

Run at `2026-07-20T19:52:14.721+07:00` from the game Git root:

This table records the task while it was still active. Its content/test results
remain evidence, but its warning and active-task counters are historical rather
than current lifecycle state.

| Check | Result |
| --- | --- |
| Catalog validator | PASS: `valid=true`, candidate/runtime-false identity, digest/hash match, 10 boards, 8 source layouts, 132/498/166 configured, 104/393 unique plates/holes, 1,800 seconds, 30 board checks, 30 queue checks, five Base cues, four negative probes and 964 assertions. |
| Private catalog test | PASS: 1 test, 1 passed, 0 failed/skipped/cancelled. |
| Project learning | PASS: 11 checkpoints, 11 entries, 0 actions, 11 pending entries. |
| Layered docs | PASS: one retention feature folder validated. |
| Project acceptance index | PASS: all 12 task IDs present exactly once in `ACCEPTANCE.md`. |
| Markdown links | PASS: eight Markdown outputs, zero missing local links. |
| Coherence/stale guard | PASS after removing a self-referential literal from the guard itself; current product facts required and stale active facts absent. |
| Evidence receipt identities | PASS: all four receipt SHA-256 values match the list above. |
| Full workspace at worker run | PASS at that time: `valid=true`, zero errors, 24 active-output repin warnings, one active task, zero quality checks and zero framework requests. |
| Planned-output diff check | PASS: no whitespace errors; exactly nine planned Project outputs are in the scoped name list. |

Lifecycle was re-audited at `2026-07-20T20:10:15.836+07:00`: task
`stage0-reopen-project-after-reference-withdrawal` is `completed`, the Project
agent runtime is `stopped`, and the pre-correction workspace was `valid=true`
with zero errors, warnings and active tasks. After this metadata edit, the
`2026-07-20T20:11:21.628+07:00` full run reports only two current
`context-entry-stale` errors for orchestrator-owned pack
`stage1-gate0-approval-evidence`, one for each changed Project document; it
still reports zero warnings and zero active tasks. The older 24 active-output
warnings are not current. The orchestrator must refresh that pack and rerun the
workspace check before commit. The stage commit remains pending; no worker
receives authority to repin, stage or commit from this record.

## Manual review scenarios

1. Request missing index 10 or delete Level 9 and confirm the design requires a
   typed pre-interaction failure, never a derived board.
2. Mutate one complete-board source hash/count and confirm integrity failure.
3. Run a declared level/seed twice and compare assignment, target queue and
   initial digest; do not call matching traces proof of solvability.
4. Inspect Base fields and confirm no result UI, `X2`, reward, save, navigation
   or progression instruction exists.
5. Inspect Levels 3-5 portrait coverage and confirm Level 5 has no gameplay
   target; do not use generic runtime frames to fill missing compositions.
6. Confirm duration values cannot terminate a run and no visible countdown is
   required.
7. Confirm five Base cues and Post-owned win/lose cues remain separated.
8. Confirm the historical approval file preserves the exact developer quote,
   recorded time and full approved SHA; the corrective edit added only the
   supersession banner/current-authority framing and did not alter those three
   historical fields.

## Known limitations and out-of-scope work

- no developer approval of the corrected candidate;
- no current Stage 1 contracts or implementation audit;
- no runtime Base, Cocos scene, production Lab or resource import;
- no solver/legal replay or measured duration cohort;
- no game-only derivative for the browser-chrome portrait;
- no production Resource Report, machine QC state, Browser Preview/Chrome
  capture or player-visible verdict;
- no formal motion, audio, physics/contact, responsive, performance or balance
  tolerance;
- no economy, energy, shop, ads, analytics, map, badge or remote-service scope.

## Handoff and next decision

- Stage commit: **pending orchestrator review/commit**.
- Owning task lifecycle: `completed`; Project agent runtime: `stopped`. The
  original worker handoff remains `FIX_READY` evidence, not an active task.
- Next unopened decision: **developer approval or rejection of corrected Gate
  0**.
- If approved: refreeze Base, then Neutral, then Gearbox and progression.
- Gate 1, Stage 2 and runtime remain closed until their later evidence and
  explicit approvals.
