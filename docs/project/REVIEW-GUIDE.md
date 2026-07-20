# Giai Do Vit - corrected Gate 0 approval and Stage 1 activation Review Guide

## Objective and expected end state

Verify one enabling state transition: the developer approved the corrected
Gate 0 baseline at full commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`, and Stage 1 is now active only
for ordered contract refreeze. A correct review ends with:

- the exact developer sentence, approved commit and actual local persistence
  time preserved in the current approval record;
- corrected Gate 0 **APPROVED**;
- Stage 1 **ACTIVE** only for Base -> Neutral -> Gearbox -> finite progression;
- Gate 1, Stage 2, runtime/gameplay and player-visible production work closed;
- the catalog's `runtimeApproved=false` state unchanged;
- historical approval and parked Stage 1 WIP preserved but non-current;
- no framework request, mutation, stage commit or task-lifecycle completion by
  this worker.

## Critical decisions and risks

1. Approval is bound to the full SHA above. A moving branch name, abbreviated
   SHA or dirty worktree is not approval authority.
2. `recordedAt` is the approval file's NTFS `CreationTime`
   `2026-07-20T23:10:14.8645302+07:00`, truncated to milliseconds as
   `2026-07-20T23:10:14.864+07:00`. It is filesystem evidence of first
   persistence, not the unavailable developer message-send time.
3. Approval makes the corrected design baseline current; it does not rewrite
   the catalog artifact's candidate/runtime-false fields or freeze a contract.
4. The three parked Stage 1 WIP files remain non-current. Only their stable
   owner may reconcile or replace them in a hydrated owner task.
5. Owner order is a dependency boundary, not simultaneous authorization:
   Base, then Neutral, then Gearbox, then finite progression, then independent
   coherence review.
6. Evidence-integrity PASS is not production-resource readiness, legal-play
   proof, Cocos runtime acceptance or player-visible QC PASS.
7. The historical approval file must remain byte-identical at SHA-256
   `9987a2b1c4f66d0165d6ce788e7cb4ff68c2f1b328588ded2ced470f5c6c81b9`.
8. Gate 1 is the next unopened gate, not an implied result of Stage 1
   activation.

## Ordered review path

Review in decision order, not implementation order:

1. [`GATE-0-CORRECTED-APPROVAL-20260720.md`](GATE-0-CORRECTED-APPROVAL-20260720.md)
   - confirm the exact sentence, full baseline SHA, persistence-time meaning,
   state table, owner order and non-authorizations.
2. [`GATE-0-CORRECTIVE.md`](GATE-0-CORRECTIVE.md) and
   [`ACCEPTANCE.md`](ACCEPTANCE.md) - confirm the approved verdict, three new
   acceptance IDs and bounded meaning of all earlier evidence.
3. [`SCOPE.md`](SCOPE.md), [`ARCHITECTURE.md`](ARCHITECTURE.md) and
   [`KPI.md`](KPI.md) - confirm current state, unchanged catalog identity and
   closed runtime/QC boundaries.
4. [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md) - confirm the active owner order,
   owner-start prerequisites and closed Gate 1/Stage 2/runtime state.
5. [Base catalog](../base-layer/config/level-catalog.proposed.json),
   [Base acceptance](../base-layer/ACCEPTANCE.md) and the prior Reference/QC/
   Base receipts - confirm the exact corrected baseline evidence without
   treating it as a current Stage 1 contract.
6. [`FRAMEWORK-IMPROVEMENTS.yaml`](FRAMEWORK-IMPROVEMENTS.yaml) - confirm the
   non-final `gate-0-corrected-approved-20260720` checkpoint reuses existing
   learning and creates no request or mutation authority.
7. [`GATE-0-APPROVAL-20260720.md`](GATE-0-APPROVAL-20260720.md) - verify its
   byte hash only; it is immutable superseded history, not current authority.
8. The private Project receipt for task
   `stage1-record-corrected-gate0-approval` - confirm output hashes,
   validations, decisions, limitations and orchestrator handoff.
9. [`../README.md`](../README.md) - confirm readers are routed to the new
   approval record and next unopened Gate 1.

Generated context packs, parked Stage 1 WIP, vendor files and Cocos caches do
not need deep review and are not producer outputs of this task.

## Exact verification commands and expected results

Run from `D:\workspace\cocos-games\giai-do-vit`.

### Approved commit identity and baseline facts

```powershell
$sha = 'ccef8ae43a765806a73e9452bdc178aad60ad9df'
git cat-file -e "$sha^{commit}"
if ((git rev-parse $sha).Trim() -ne $sha) { throw 'full SHA mismatch' }
git merge-base --is-ancestor $sha HEAD
if ($LASTEXITCODE -ne 0) { throw 'approved baseline is not in current history' }
$gate = git show "$sha`:docs/project/GATE-0-CORRECTIVE.md"
foreach ($fact in @('READY_FOR_DEVELOPER_APPROVAL','2.0.0-gate0-candidate-source-aligned','757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52','runtimeApproved=false')) {
  if ($gate -notmatch [regex]::Escape($fact)) { throw "baseline fact missing: $fact" }
}
'Approved baseline identity PASS'
```

Expected: `Approved baseline identity PASS`. The pre-approval state inside the
approved commit is correct: this task records the later developer decision
without pretending the commit originally contained it.

### Approval record, immutable history and acceptance IDs

```powershell
$approval = [IO.File]::ReadAllText((Resolve-Path 'docs/project/GATE-0-CORRECTED-APPROVAL-20260720.md'))
$quote = 'Phê duyệt corrected Gate 0 commit ccef8ae43a765806a73e9452bdc178aad60ad9df, bắt đầu Stage 1'
if (-not $approval.Contains($quote)) { throw 'exact developer sentence missing' }
$recordedAt = '2026-07-20T23:10:14.864+07:00'
$approvalItem = Get-Item -LiteralPath 'docs/project/GATE-0-CORRECTED-APPROVAL-20260720.md'
$creationEvidence = $approvalItem.CreationTime.ToString('yyyy-MM-ddTHH:mm:ss.fffK')
if ($creationEvidence -ne $recordedAt) { throw 'recordedAt does not equal NTFS CreationTime evidence' }
if (-not $approval.Contains($recordedAt)) { throw 'approval recordedAt does not equal creation evidence' }
$historyHash = (Get-FileHash -Algorithm SHA256 -LiteralPath 'docs/project/GATE-0-APPROVAL-20260720.md').Hash.ToLowerInvariant()
if ($historyHash -ne '9987a2b1c4f66d0165d6ce788e7cb4ff68c2f1b328588ded2ced470f5c6c81b9') { throw 'historical approval changed' }
$acceptance = [IO.File]::ReadAllText((Resolve-Path 'docs/project/ACCEPTANCE.md'))
foreach ($id in @('PRJ-G0-CORRECTED-APPROVAL-001','PRJ-S1-CORRECTED-ACTIVATION-001','PRJ-FL-G0-CORRECTED-APPROVAL-001')) {
  if ([regex]::Matches($acceptance, [regex]::Escape($id)).Count -ne 1) { throw "acceptance ID count mismatch: $id" }
}
'Approval/history/acceptance audit PASS'
```

Expected: `Approval/history/acceptance audit PASS`.

### Catalog evidence and project validators

```powershell
node .agent-work\layers\base-layer\scratch\validate-level-catalog.mjs
node --test --test-isolation=none .agent-work\layers\base-layer\scratch\level-catalog.test.mjs
node tools\project-framework-learning.mjs validate --project . --checkpoint gate-0-corrected-approved-20260720
node .agents\skills\develop-game-in-stages\scripts\validate-layered-docs.mjs .
```

Expected: catalog/schema/digest semantics PASS; private test `1 passed / 0
failed`; project-learning checkpoint PASS with historical entries unchanged and
no framework action; layered docs PASS.

### Local links and current-state coherence

```powershell
$files = @(
  'docs/project/GATE-0-CORRECTED-APPROVAL-20260720.md',
  'docs/project/GATE-0-CORRECTIVE.md','docs/project/SCOPE.md',
  'docs/project/ARCHITECTURE.md','docs/project/ACCEPTANCE.md',
  'docs/project/KPI.md','docs/project/STAGE-1-PLAN.md',
  'docs/project/REVIEW-GUIDE.md','docs/README.md'
)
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
if ($missing.Count) { $missing; throw 'missing Markdown links' }
$all = ($files | ForEach-Object { [IO.File]::ReadAllText((Resolve-Path $_)) }) -join "`n"
foreach ($fact in @('ccef8ae43a765806a73e9452bdc178aad60ad9df','APPROVED','ACTIVE','runtimeApproved=false','Gate 1','CLOSED','Base -> Neutral -> Gearbox')) {
  if (-not $all.Contains($fact)) { throw "current fact missing: $fact" }
}
'Markdown links/current-state coherence PASS'
```

Expected: `Markdown links/current-state coherence PASS` and zero missing
links. Historical passages may describe their own earlier state only when
explicitly labeled historical or superseded.

### Workspace control plane and scoped diff

```powershell
node tools\agent-workspace.mjs validate --project . --full --json
git -c core.safecrlf=false diff --check -- docs/project/GATE-0-CORRECTED-APPROVAL-20260720.md docs/project/GATE-0-CORRECTIVE.md docs/project/SCOPE.md docs/project/ARCHITECTURE.md docs/project/ACCEPTANCE.md docs/project/KPI.md docs/project/STAGE-1-PLAN.md docs/project/REVIEW-GUIDE.md docs/project/FRAMEWORK-IMPROVEMENTS.yaml docs/README.md
git diff --name-only -- docs/project/GATE-0-CORRECTED-APPROVAL-20260720.md docs/project/GATE-0-CORRECTIVE.md docs/project/SCOPE.md docs/project/ARCHITECTURE.md docs/project/ACCEPTANCE.md docs/project/KPI.md docs/project/STAGE-1-PLAN.md docs/project/REVIEW-GUIDE.md docs/project/FRAMEWORK-IMPROVEMENTS.yaml docs/README.md
```

Expected: diff check has no whitespace errors and the scoped name set is
exactly the ten planned Project outputs. During the active worker task,
workspace validation may report active-output/context-pack bookkeeping that
only the orchestrator may refresh; record its exact result in the receipt and
do not edit generated packs or complete lifecycle from this task.

## Manual review scenarios

1. Compare the exact developer sentence and full SHA in the approval file with
   the requested decision; confirm no character or abbreviation drift.
2. Confirm the historical approval SHA-256 remains unchanged and that only the
   new approval file is current authority.
3. Inspect the three parked Stage 1 WIP paths and confirm this task did not edit
   or validate them.
4. Request a runtime scene, resource import or web build from this approval and
   confirm the documents keep that work closed.
5. Attempt to route Neutral before a current Base receipt and confirm the plan
   requires Base first.
6. Confirm Gate 1 remains closed after activation and needs a later explicit
   developer approval.

## Known limitations and out-of-scope work

- no current Stage 1 owner contract or cross-owner coherence result;
- no runtime Base, Cocos scene, production Lab or resource import;
- no solver/legal replay or measured duration cohort;
- no production Resource Report, machine QC state, Browser Preview/Chrome
  comparison or player-visible PASS;
- no economy, energy, shop, ads, analytics, map, badge or remote-service scope;
- no framework request or framework-repository mutation.

## Handoff

- Approved baseline commit:
  `ccef8ae43a765806a73e9452bdc178aad60ad9df`.
- Stage commit: **pending orchestrator review/commit**.
- Worker handoff: **FIX_READY** after scoped checks and receipt.
- Next action: refresh context and route the stable Base owner.
- Next unopened gate: **Gate 1**; Gate 1, Stage 2 and runtime remain closed.
