# Stage 1 headless Gate 1 coherence audit — cycle 1

## Disposition

**FIX_REQUIRED (control plane).** The completed code, contracts, documentation,
and focused headless behavior are semantically coherent, and every rerun in
this audit passed. Gate 1 is nevertheless not ready for a candidate decision:
three current authoritative task manifests still declare
`needsRevalidation=true` and retain dependency links to invalidated or
not-yet-revalidated predecessors.

This is a pre-candidate, headless audit. It is not a player-visible QC pass,
Gate 1 approval, Stage 2 authorization, runtime acceptance, or Cocos Browser
Preview evidence.

Audit context:

- task: `stage1-audit-headless-gate1-coherence`;
- quality owner: stable `quality-control-agent`;
- repository HEAD inspected: `603b97bc81d5b5470a88d20309aacc028d42063a`;
- branch: `codex/giai-do-vit-staged-port`;
- hydration: 77/77 unique entries read completely in the generated order
  before the first edit to this report or its receipt;
- current unreceipted Project drafts in `SCOPE.md`, `ARCHITECTURE.md`,
  `ACCEPTANCE.md`, and `STAGE-1-PLAN.md` were explicitly excluded from this
  cycle and were neither hashed as accepted outputs nor approved.

## Acceptance result

| Acceptance ID | Result | Independent evidence |
| --- | --- | --- |
| `QC-S1-AUTHORITY-001` | **FIX_REQUIRED** | Three completed current manifests remain marked `needsRevalidation=true`; see findings below. |
| `QC-S1-HASH-001` | PASS | Required receipt SHA-256 values match; current Base, Neutral access, progression, and Gearbox owner outputs match their declared hashes. Point-in-time shared-document drift was traced to later owner work. |
| `QC-S1-SEMANTICS-001` | PASS | Exact catalog, shuffle parity, selector authorization, progression, and zero-effect paths all passed executable checks. |
| `QC-S1-TESTS-001` | PASS | Base 11/11, Neutral 18/18, progression 8/8, and Gearbox 10/10 passed under both native transform-types and `tsx`; supporting validators passed. |
| `QC-S1-BOUNDARY-001` | PASS | Audit remained headless and game-local; no producer output, producer task lifecycle, framework file, player-visible artifact, Git lifecycle, gate, or stage state was changed by QC. |

## Blocking control-plane findings

### `QC-S1-CTRL-001` — Neutral run authority still depends on invalidated Base

`stage1-refreeze-neutral-run-after-reference-rebase` is `completed` but has
`needsRevalidation=true` in manifest SHA-256
`e04911417556e53a144610590d89362fc05605257a034703dfc2caf2e71726cb`.
Its dependency list still names invalidated task
`stage1-refreeze-base-contract-after-reference-rebase` and does not name the
completed Base corrective task.

Required action: the stable Neutral-contracts owner must receive a linked
corrective revalidation task, hydrate against Base corrective receipt SHA-256
`c5eaf1d49f29a9976375ee6c344103f47a78353c494eb3ed869f52184cb1fa1f`,
prove the catalog/Base public contracts remain unchanged, rerun the affected
native/tsx suites, and issue a fresh receipt. The orchestrator then owns
dependency repair, repinning, and lifecycle state; the historical receipt must
remain preserved.

### `QC-S1-CTRL-002` — Project selector authority is not current-ready

`stage1-reconcile-selector-progression-authority` is `completed` but has
`needsRevalidation=true` in manifest SHA-256
`e5e27cce75cc7d97f9dbb508215dbedf226f37d7e60c67a89c156a2d65e9cecd`.
It depends on the invalidated Base predecessor, the Neutral task from
`QC-S1-CTRL-001`, and invalidated historical Project task
`stage1-reconcile-meta-after-reference-rebase`.

Required action: after Neutral revalidation, the stable Project owner must
rehydrate the stable Gate 1 candidate, explicitly consume the corrected Base
and Neutral receipts, preserve the exact selector decision, update the
project-learning checkpoint where required, and issue Project-owned candidate
evidence. The orchestrator must resolve the old manifest's revalidation state;
this QC cycle does not approve the concurrent Project drafts.

### `QC-S1-CTRL-003` — Gearbox correction remains transitively stale

`stage1-correct-selector-progression-flow` is `completed` but has
`needsRevalidation=true` in manifest SHA-256
`70e97b874feefc9a7cd38341814adf9861af75865f8c509e43a3c9de60d0f706`.
It still depends on the invalidated Base predecessor, the two revalidation-
required tasks above, and invalidated historical Gearbox task
`stage1-replace-finite-catalog-gearbox-contract`.

Required action: after the Neutral and Project fixes, the stable Gearbox owner
must receive a linked corrective revalidation task, hydrate against the
corrected dependency chain, recheck its seven outputs and both 10/10 test
runtimes, and issue a fresh receipt. The orchestrator must then repair links,
repin, and complete lifecycle handling. A new independent QC task must audit
the stable Project candidate before any Gate 1 decision.

## Authority and hash audit

| Authority receipt | Receipt SHA-256 | Current-output audit |
| --- | --- | --- |
| corrected Gate 0 approval | `ab37f023f50c501c53e539095e5d10f4538c5a48660273a0f0fba12ff39ae4d6` | 3/10 point-in-time outputs remain byte-exact, including the corrected approval document; seven shared Project documents were legitimately changed later and are not treated as immutable current outputs. |
| Base shuffle corrective | `c5eaf1d49f29a9976375ee6c344103f47a78353c494eb3ed869f52184cb1fa1f` | 9/9 declared `outputs[].afterSha256` values match. |
| Neutral run/catalog refreeze | `a7f54f88a984cbdd8f4abb9fd21c4e4d906704cab89adbb8dfbfa1811add0810` | 2/4 remain exact: `base-run.ts` and `level-catalog.ts`; the contract doc and test were deliberately superseded by the later player-access contract. |
| Neutral player-access refreeze | `185c854b709d0bf911d9ed6df271e82e57a9278457dd115f6d94862c71b091e6` | 3/3 current outputs match, including the superseding contract doc and 18-test file. |
| session level progression | `ea21d5413f961faf173d76af536dcbca2eb029223aeb9095b3b9a14e0b8cbc3d` | 9/9 current outputs match. |
| Project selector decision | `532c9f26d56082d68d2748eb5dbf740a99b4b8422a980800c06d7d042c3163b6` | 3/8 remain exact, including the immutable selector decision; five shared Project outputs changed in later checkpoints or excluded active drafts. |
| Gearbox selector/Post corrective | `5fd6cdff16a2d04fe071f10a5ec240e8bbe4fe9cf9914a4412bad36344fd998c` | 7/7 current outputs match. |
| session-progression learning | `eab5bbd5af688ac62d8169ec1a74d33f5d1434808de5326eee7e51f77ead8bc1` | Receipt authority hashes match; current ledger SHA-256 is `290a73225d30230a29f9244e4c205baf1b05d10cd379395c3c64aa138e516396`. |

Key current artifact hashes independently recomputed:

- Base compiled builder:
  `b3c9715ea4ecf210327ad4444622ffae4ae5112732805d8875f844ca1d90d5ba`;
- Base focused test:
  `da01405037afc8a8331d6692a7c94d3a1bb5852ba4b73d4bd67723800dd0d93b`;
- Neutral catalog:
  `f0526d75cef0fc97046954a84b50024d91bed855f6725dbe7af390543a7274eb`;
- Neutral Base run:
  `059df97c3f9e73ccd1b9cda37eeda92ba151643f0fdb037640bdd0e8180e7397`;
- Neutral level progression:
  `34a342a7161b210f4908ea5697afaf8d409e8df4d60c45b315675eb5a2ad18ea`;
- Neutral focused test:
  `aec065f52da754147c4d66d8a9a2349ddbf4145eaa9ba262e4956d92e945d49d`;
- progression focused test:
  `872589b5686c234db769bd91dda6516e3322206e70e29a86c4c79a3de87e08f7`;
- Gearbox focused test:
  `664a4eea189b40e9cd7c6823ee41af762d45dcbf7b2101edfb61fc69020b9f13`;
- corrected Gate 0 approval document:
  `601b81d788982be1b834a6e3edc6cd07b0672949d59589dc1588b92bbce0889e`;
- current selector decision:
  `91dec6e7e4c40993125c4d9036443526fcb02abcd96ae5cc2e29f8135d702704`.

## Semantic coherence

| Required behavior | Result |
| --- | --- |
| Catalog exposes exactly ten configured levels, indices `0..9`, with no fallback level `10` or `51`. | PASS |
| Base shuffle consumes exactly `N` draws/swaps for `N` holes, including terminal `0 -> 0`; total construction draws are `tripleCount + holeCount`. | PASS |
| Adding the terminal no-op changes neither assignments nor the target-color queue; all ten boards × three seeds match the source-parity oracle. | PASS |
| Locked Challenge performs zero Base calls. | PASS |
| Playable and completed/replayable Challenge each re-query the same exact configured index and call Base exactly once with only `{ levelIndex, randomSeed }`. | PASS |
| A canonical factual pass invokes `recordPassedLevel` exactly once. | PASS |
| Factual failure, cancellation, Base error, invalid output, invalid envelope, and forgery invoke progression zero times. | PASS |
| Session progression advances current indices `0..8` exactly once, completes at `9`, keeps completed levels replayable, and linearizes overlapping same-level passes without double advance. | PASS |

## Verification log

All commands ran from `D:\workspace\cocos-games\giai-do-vit`.

| Command | Result |
| --- | --- |
| `COCOS_TYPESCRIPT_RUNTIME=native node tools/run-typescript.mjs --test test/base-layer/stage1/level-catalog-contract.test.ts` | PASS 11/11 |
| same Base command with `COCOS_TYPESCRIPT_RUNTIME=tsx` | PASS 11/11 |
| native and `tsx` runs of `test/contracts/stage1-contracts.test.ts` | PASS 18/18 in each runtime |
| native and `tsx` runs of `test/retention/level-progression/stage1/session-progression-contract.test.ts` | PASS 8/8 in each runtime |
| native and `tsx` runs of `test/gearbox/stage1/finite-contract-traces.test.ts` | PASS 10/10 in each runtime |
| `npm.cmd run example` | PASS; score 100, target reached, 3 actions, battle-pass progress 100/tier 1 claimed, soft coins 250 |
| `node .agents/skills/develop-game-in-stages/scripts/validate-layered-docs.mjs .` | PASS; one retention feature folder |
| `node tools/project-framework-learning.mjs validate --project .` | PASS; 20 checkpoints, 11 entries, 0 actions, 11 pending entries |
| same learning validator with checkpoint `stage1-session-progression-contract-20260721` | PASS |
| `node tools/agent-workspace.mjs validate --project . --full --json` | PASS; `valid=true`, errors 0, 13 warnings only for the excluded active Project draft pending repin |
| `git -c core.safecrlf=false diff --check` | PASS; no whitespace errors |
| Base import/dependency and Neutral deferred-policy scans | PASS; zero forbidden hits; Base has exactly one local game-kit type import |
| game-owned TypeScript cross-root import scan | PASS; zero imports from reference inputs, docs, `.agent-work`, or the framework checkout |
| active retention test discovery | PASS; exactly `session-progression-contract.test.ts`; obsolete finite-policy test is absent |

The first sandboxed Node test attempt failed with host `spawn EPERM`; the
approved non-sandboxed rerun executed the same test commands and all eight
runtime/suite combinations passed. This is an execution-environment condition,
not a product failure.

## Scope and limitations

- No Target Output Pack, Resource Report, Cocos Browser Preview, Google Chrome
  capture, visual comparison, game-feel judgment, or balancing playtest was
  performed because this slice is headless and changes no player-visible
  output.
- No claim is made about Stage 2 runtime implementation, Cocos scenes,
  standalone-web packaging, resource readiness, or 100% visual fidelity.
- Workspace validation does not reject `completed + needsRevalidation=true`;
  this audit found that state by inspecting current manifests directly.
- The dirty worktree contains multi-owner staged-workflow evidence. QC did not
  alter, stage, commit, revert, or approve any producer-owned path.

## Review Guide

Objective: restore a fully current Stage 1 authority chain, then let a new
independent QC task evaluate the stable Gate 1 candidate.

Review in this order:

1. this report and its private QC receipt — confirm the semantic/control-plane
   distinction and all three blocking finding IDs;
2. the three manifests named in `QC-S1-CTRL-001..003` — confirm current
   `needsRevalidation=true` and stale dependency IDs;
3. the Base corrective receipt and its nine outputs — confirm exact source
   shuffle parity and unchanged assignments/queues;
4. Neutral, progression, and Gearbox receipts/code/tests — confirm current
   hashes and the 18/8/10 acceptance suites;
5. fresh stable-owner corrective receipts — confirm dependencies now point to
   current tasks and revalidation flags are resolved;
6. the stable Project Gate 1 candidate and a new QC report — only that later
   evidence may support a Gate 1 decision.

Expected end state: all current authority-chain manifests are dependency-clean
and not awaiting revalidation; their fresh receipts and outputs hash exactly;
all native/tsx regressions remain green; Project evidence is stable and
receipted; a new QC task returns PASS or a new owned FIX_REQUIRED. The next
unopened gate remains Gate 1.
