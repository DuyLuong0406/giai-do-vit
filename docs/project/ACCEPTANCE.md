# Giai Do Vit - acceptance index

## Current decision state

| Boundary | State | Meaning |
| --- | --- | --- |
| Corrected Gate 0 | **APPROVED** | Exact developer sentence approves full commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`. |
| Stage 1 | **FROZEN AND COMMITTED** | Exact approved baseline is commit `ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. |
| Gate 1 | **APPROVED** | Exact developer sentence: `Phê duyệt Gate 1, bắt đầu Stage 2`. |
| Stage 2 | **DEVELOPER-APPROVED / PRODUCT GATE CLOSED** | Exact candidate `f52f7d334eb58d0e05aacacd499490c7876162a4` is approved under the logic/runtime-only automated-QC rule. |
| Logic-only QC control plane | **PROJECT-ADOPTED / ORCHESTRATOR ACTIVATION BOUNDARY** | The durable 2026-07-23 record selects `logic-only` against exact reviewed commit `bdb23b08d9fc25eccdbc37d69c488814e46061e0`; Codex uses objective logic/runtime/build evidence only, while developer manual review remains separate. |
| Cocos tool operating rule effective `2026-07-22` | **RECORDED / PROJECT-CORE AUTHORITY** | Cocos mutations use Cocos Skills REST; objective web smoke/runtime uses the Codex in-app Browser; Computer Use is off unless explicitly re-enabled for one named action; a missing API produces one manual user action rather than scene-JSON editing or machine takeover. |
| Existing Stage 2 machine quality check | **UNTOUCHED AT ADOPTION WRITE / OFFICIAL RECONFIGURATION REQUIRED** | Project does not hand-edit it. The orchestrator pins the adoption SHA and uses `quality-reconfigure` only while the legacy preflight has no review round/finding. |
| Base implementation | **APPROVED OUTPUT / LIFECYCLE OWNED BY ORCHESTRATOR** | Production component/Lab, saved scene, exact bundle and Web Mobile logic smoke remain approved; later lifecycle transition must use the selected-mode CLI and independent QC, never a Project-doc claim. |
| Base import/compile | **BOUNDED PASS** | Commit `ab0ec014d90ceaf2250be6411e8138977547cf96` proves import/compile closure only, not a scene, Lab, visual PASS or Gate 2. |
| Cocos setup routing | **COMPLETED / OWNER-ROUTED** | Four Neutral metas, portrait project settings, persisted Base scene and exact 28 global/sibling/game-kit metas have owning completion evidence in the approved commit. |
| Pinned scene/Preview tooling | **GAP VERIFIED / STAGE 2 WORKAROUND COMPLETE** | Skills For Cocos 1.3.0 still lacks scene-create/Save As and Preview launch/current-URL support. Stage 2 obtained its saved scene/build through the approved narrow manual-action and authenticated verification route; no screenshot QC was performed. |
| Gate 2 | **APPROVED** | Exact developer sentence `Phê duyệt Gate 2` on `2026-07-22`; no visual or machine-QC `PASS` is inferred. |
| Stage 3 | **OPEN** | Exact developer direction opens only the two-phase Gearbox and its independent Lab. |
| Gearbox implementation | **HEADLESS CORE COMPLETE / COCOS UI GATED** | The stable Gearbox owner has completed and verified the two-phase core and pure Lab; the conditional reuse-only art mechanism and exact ownership are recorded, while the actual inventory hash remains pending. |
| Retention implementation / Stage 4 | **CLOSED** | No production retention or later-stage authority follows from this opening. |

Project-level PASS below means the named headless document/evidence condition
was met. Only the named approval record establishes corrected Gate 0 approval.
Only separately identified owner receipts establish headless acceptance. The
current Gearbox revalidation receipt establishes owner/control acceptance for
its unchanged headless outputs. Independent cycle-2 QC and the exact developer
sentence establish Gate 1 approval against the frozen commit only. The later
Gate 2 record separately approves the exact Stage 2 Base runtime candidate
under the logic-only rule. It does not turn intentionally absent screenshots
or subjective review into a visual or machine quality `PASS`.

## Logic-only QC control-plane adoption acceptance

Current authority:
[`QC-LOGIC-ONLY-ADOPTION-20260723.md`](QC-LOGIC-ONLY-ADOPTION-20260723.md).

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-QC-LOGIC-ONLY-ADOPTION-001` | **PASS (project policy)** | The durable adoption binds approved request `logic-only-qc-mode-v1`, branch `codex/logic-only-qc-mode`, target `main`, exact reviewed commit `bdb23b08d9fc25eccdbc37d69c488814e46061e0`, the developer's later narrow use-before-merge authority and one SHA-pinnable approval record. |
| `PRJ-QC-MANUAL-OWNER-001` | **PASS (separate ownership)** | Independent QC owns objective logic/runtime/build evidence; `developer` owns separate manual visual review. Codex performs no interactive visual inspection, screenshot QC, viewport claim or subjective visual/game-feel/balance judgment. |
| `PRJ-QC-SNAPSHOT-SEPARATION-001` | **PASS (non-QC boundary)** | Exact-commit snapshots and Project-owned manual-review receipts remain outside `docs/quality`; neither may change a QC verdict, producer task, gate or release by itself. |
| `PRJ-S3-QC-BOUNDARY-001` | **PASS (activation contract)** | Stage 3 player-visible work remains `quality.mode: player-visible`, selects `logic-only`, requires QC-owned verification plan/execution preflight before activation and later requires three distinct hashed logic/runtime/build buckets for independent completion. |
| `PRJ-FRAMEWORK-TEMP-SYNC-001` | **PASS (narrow exception)** | The game may consume only the exact approved control-plane commit without waiting for merge; it creates no live framework dependency, changes no `GAME_KIT_VERSION`, claims no merge/release and grants no other cross-repository authority. |
| `PRJ-FL-S3-QC-001` | **PASS (non-final checkpoint)** | Checkpoint `stage3-logic-only-qc-adoption-20260723` updates existing gap `FW-CAP-006`, creates no duplicate root cause/action/request, preserves the shared-framework merge/release boundary and keeps Gate 3/Stage 4 closed. |

The Project task writes no workspace, quality manifest or `docs/quality`
artifact. The orchestrator must insert the exact adoption hash and approval
fields into workspace policy, then use the official CLI for any untouched
legacy-check transition. The QC owner separately creates Stage 3 plans,
preflight and review evidence.

## Stage 3 opening and Gearbox handoff acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S3-OPEN-001` | **PASS** | [`STAGE-3-OPENING-20260722.md`](STAGE-3-OPENING-20260722.md) preserves the exact developer direction and opens only Stage 3 Gearbox after approved Gate 2. |
| `PRJ-S3-GEARBOX-HANDOFF-001` | **PASS** | [`STAGE-3-PLAN.md`](STAGE-3-PLAN.md) defines exactly Preparation/Post, the production Base adapter, injected mocks/recorders, GearboxLab, failure matrix and Gate 3 blockers. Headless work precedes Cocos UI, which is gated by approved element inventory/report and exact ownership. |
| `PRJ-S3-SAVE-TRACE-BOUNDARY-001` | **PASS** | The injected Stage 3 save port is Lab/fake trace evidence only, not production persistence. An `advanced` or `catalog-completed` command commits before save; save failure terminates with `committed: true`, `persisted: false`, no success event/navigation and no retry, rollback or recovery. `replay` skips save and cannot repair a prior failure; `runId` is correlation-only with no processed-run/save-repair ledger. |
| `PRJ-S3-LOGIC-QC-BOUNDARY-001` | **PASS (historical opening truth, later machine support adopted)** | Stage 3 uses objective checks and no screenshot/subjective review. At opening, the legacy check stayed unchanged; the later 2026-07-23 adoption now permits an official logic-only transition through orchestrator/QC ownership without rewriting this point-in-time fact. |
| `PRJ-S3-STAGE4-CLOSED-001` | **PASS** | Production retention, production persistence/rewards/platform behavior, Stage 4 and later gates remain closed until explicit Gate 3 approval. |
| `PRJ-FL-S3-OPEN-001` | **PASS (non-final checkpoint)** | Learning checkpoint `stage3-open-gearbox-20260722` reuses `FW-CAP-004` and `FW-CAP-006`, adds no duplicate entry/action/request and grants no framework mutation authority. |

## Stage 3 selector art delegation acceptance

Current authority:
[`STAGE-3-ART-DECISION-20260722.md`](STAGE-3-ART-DECISION-20260722.md).

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S3-ART-AUTH-001` | **PASS (conditional authority recorded)** | The exact developer sentence is preserved and authorizes automatic approval only after the subsequent frozen inventory satisfies every stated machine condition. This row does not approve an unknown hash. |
| `PRJ-S3-REUSE-STYLE-001` | **PASS (reuse-only exception)** | Exhaustive supplied-input audit reports important missing assets `NONE`. Only byte-exact supplied PNGs plus runtime text/primitives are authorized; generation, reskinning, replacement art and style probes are excluded. |
| `PRJ-S3-ART-HASH-001` | **PASS (binding requirement, hash pending)** | The Gearbox inventory task must reach `100%` semantic coverage, zero unresolved/`needs-clarification`, minimum confidence `0.8`, important missing `NONE`, then record its actual canonical hash with decision ID `stage3-selector-art-delegated-auto-approval-20260722`. Any later semantic change requires a new hash and re-evaluation. |
| `PRJ-S3-UI-OWNERSHIP-001` | **PASS (routing only)** | Current workspace scopes route `.game-art/ui/gearbox-selector`, `extensions/gearbox-lab` and `docs/evidence/gearbox/selector-ui` to Gearbox, and `assets/app/gearbox.meta` to Integration. This grants no layout/runtime/QC/Gate 3 approval. |

The art decision does not create a `layout-spec.json`, import an asset, mutate a
Cocos scene, change the machine quality check, approve visual fidelity or open
Gate 3/Stage 4. It is a prerequisite contract for the next Gearbox-owned
inventory task only.

## Gate 2 approval acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-G2-APPROVAL-001` | **PASS** | [`GATE-2-APPROVAL-20260722.md`](GATE-2-APPROVAL-20260722.md) preserves the exact sentence `Phê duyệt Gate 2`, decision date `2026-07-22`, exact candidate commit `f52f7d334eb58d0e05aacacd499490c7876162a4` and snapshot ID `20260722T081933Z-f52f7d334eb5-base-layer-stage2`. |
| `PRJ-G2-EVIDENCE-001` | **PASS (logic/runtime)** | The Base receipt records `62/62`, solver/replay `30/30`, focused `16/16`, browser production harness `10/10`, zero Base Lab markers/errors and the independent ten-level production boundary; the snapshot manifest binds 1,239 verified blobs, zero forbidden paths and the exact resource/runtime closure. |
| `PRJ-G2-LOGIC-QC-BOUNDARY-001` | **PASS (truth boundary)** | Screenshot and subjective visual/game-feel/balancing review were intentionally not performed. The unchanged quality check remains `ready-for-implementation` with zero rounds; the Base task remains active because pinned completion would otherwise require a fabricated visual `PASS`. |
| `PRJ-G2-STAGE-CLOSE-001` | **PASS / HISTORICAL CLOSURE SNAPSHOT** | At Gate 2 close, Stage 3 was the next unopened stage and Gearbox/retention were closed. That pre-opening state is superseded by the explicit Stage 3 direction above: two-phase Gearbox is now open, while Gate 3, Stage 4 and production retention remain closed. |
| `PRJ-FL-G2-001` | **PASS (non-final checkpoint)** | Project-learning checkpoint `gate-2` reuses existing `FW-CAP-006`, adds no duplicate entry/action/request and grants no framework mutation authority. |

Gate verdict: **APPROVED** against exact candidate commit
`f52f7d334eb58d0e05aacacd499490c7876162a4`. This is developer gate authority,
not a machine player-visible QC `PASS`.

## Current Stage 2 Cocos checkpoint acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S2-STATUS-001` | **PASS (approved cumulative checkpoint)** | Earlier domain/resource/import commits remain bounded evidence. Commit `432e389` adds the production component/Lab, saved scene, exact bundle and Web Mobile logic smoke; `f52f7d334eb58d0e05aacacd499490c7876162a4` is the exact repinned candidate approved at Gate 2. |
| `PRJ-S2-META-ROUTING-001` | **PASS (work control)** | Neutral's four contract metas remain complete at `5c0a7c4`. Both Integration setup tasks are completed with owner receipts: portrait settings and persisted scene state pass, and the exact 28 global/sibling/game-kit metas pass 28/28 AssetDB and identity checks. |
| `PRJ-S2-NEXT-SLICE-001` | **PASS / HISTORICAL SUPERSEDED HANDOFF** | The former capability-aware Stage 2 handoff is satisfied by the approved runtime candidate. Its no-screenshot/no-subjective-review boundary remains current, as does the unchanged `ready-for-implementation` machine check. Its pre-opening statement that Stage 3 stayed closed is superseded: Stage 3 two-phase Gearbox is now open. |

## Historical predecessor logic-only intent and snapshot decision acceptance

This section preserves the 2026-07-22 unsupported-mode truth. The current
machine-supported authority is the 2026-07-23 adoption above; the predecessor
file and these point-in-time acceptance results are not rewritten.

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-QC-LOGIC-ONLY-INTENT-001` | **PASS (decision recorded; not QC PASS)** | [`QC-LOGIC-ONLY-DECISION-20260722.md`](QC-LOGIC-ONLY-DECISION-20260722.md) records the developer-authored direction effective `2026-07-22`: Codex automation runs logic/runtime checks only, Codex performs no screenshot capture or subjective visual/game-feel/balance judgment, and the developer owns visual/manual review. |
| `PRJ-QC-TOOLING-BOUNDARY-001` | **PASS (unsupported-mode boundary)** | The decision explicitly preserves the pinned player-visible contract, canonical `QUALITY-POLICY.md`, workspace, task/check modes, schemas, tools and current QC manifest. `qc-stage2-base-layer-ten-levels` remains `ready-for-implementation`; logic evidence and snapshots do not constitute current-validator `passed`. This policy record did not itself approve Gate 2; the later exact developer decision does so separately without changing the machine state. |
| `PRJ-SNAPSHOT-MILESTONE-001` | **PASS (policy only; no snapshot created)** | [`SNAPSHOT-POLICY.md`](SNAPSHOT-POLICY.md) requires each coherent major feature/layer/large-bundle snapshot to live under ignored `.agent-work/cache/review-snapshots/<snapshot-id>/project`, derive from one exact committed Git object, exclude caches/secrets before export and include a commit/tree/test/Cocos-version/limitation manifest. It is a developer review aid and never QC PASS, Gate PASS, task completion or a release. |
| `PRJ-FL-QC-POLICY-001` | **PASS (non-final learning checkpoint)** | Checkpoint `stage2-logic-only-qc-snapshot-decision-20260722` records one non-duplicate reusable gap as `FW-CAP-006`: the pinned workflow lacks a configurable logic-only automation/manual-review mode and exact-commit milestone snapshot support. It creates no action or framework request and grants no framework mutation authority. |

## Durable Cocos tool operating policy acceptance

Current authority:
[`COCOS-TOOL-OPERATING-DECISION-20260722.md`](COCOS-TOOL-OPERATING-DECISION-20260722.md).

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-OPS-COCOS-SKILLS-001` | **PASS (policy)** | Every future/resumed task uses the project-pinned Cocos Skills REST surface for scene, node, component, asset, console and build operations after exact `/health` project identity verification. |
| `PRJ-OPS-BROWSER-SMOKE-001` | **PASS (policy)** | The Codex in-app Browser is used only for objective web boot/input/route/runtime checks; Codex captures no screenshot QC and makes no subjective visual/game-feel/balance judgment. |
| `PRJ-OPS-COMPUTER-USE-001` | **PASS (policy)** | Computer Use is disabled unless the developer explicitly re-enables it for one named action; the authorization expires after that action. |
| `PRJ-OPS-MANUAL-FALLBACK-001` | **PASS (policy)** | When Cocos Skills lacks an API, the agent requests exactly one narrow manual user action and waits for confirmation instead of hand-editing scene/prefab serialization or taking over the machine. |
| `PRJ-OPS-QC-TRUTH-001` | **PASS (truth boundary)** | This project rule changes agent operation only. It does not mutate the pinned QC machine record or turn objective checks/manual actions into QC PASS. It did not itself approve Gate 2; the later developer approval is separate authority. |
| `PRJ-FL-COCOS-TOOL-POLICY-001` | **PASS (non-final learning checkpoint)** | Checkpoint `stage2-cocos-tool-operating-policy-20260722` reuses existing gaps `FW-CAP-005` and `FW-CAP-006`, creates no duplicate entry/request and grants no shared-framework authority. |

## Gate 1 approval and Stage 2 opening acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-G1-APPROVAL-001` | **PASS** | [`GATE-1-APPROVAL-20260721.md`](GATE-1-APPROVAL-20260721.md) preserves the exact sentence `Phê duyệt Gate 1, bắt đầu Stage 2`, decision date, persistence time and full Stage 1 commit `ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. |
| `PRJ-G1-FROZEN-EVIDENCE-001` | **PASS** | The approval record binds all eight frozen public path/byte/SHA-256 triples, cycle-2 report `5124ab6a4fa1d0d32805b13ff940b576ce1ee0d807e6aab6495176d31ee3e3cd`, QC receipt `e20961a3e7f889a4c154407e689e81426876bf06350f34d2b8b75104239216e9` and Project freeze receipt `7f818bf4093f02a953c9a5a3954a68f72a2d4af5061c1f0f20f5862b463eb364`; the immutable candidate/evidence files remain byte-exact. |
| `PRJ-S2-OPEN-BOUNDARY-001` | **PASS (historical opening control)** | Gate 1 initially opened only Stage 2 Base Layer planning/control, its QC-only Browser Preview/web-build evidence path and independent QC preflight. Those controls later passed without opening Gate 2+, Gearbox runtime, retention implementation, Integration gameplay/platform behavior, final `deliverables/web-standalone.zip` acceptance or framework mutation. |
| `PRJ-S2-BASE-HANDOFF-001` | **PASS (historical handoff; controls later satisfied)** | Activation required exact Base ownership for `extensions/base-layer-lab`, global Cocos settings outside Base, and ready-for-implementation PASS for `qc-stage2-base-layer-ten-levels`. All three controls were later satisfied/routed before the Base task activated; current execution status is recorded above. |
| `PRJ-FL-G1-APPROVAL-001` | **PASS (non-final checkpoint)** | Checkpoint `gate-1-approved-stage2-open-20260721` records the reusable unowned-Lab/global-settings gap as `FW-CAP-004`; it creates no framework request, action or mutation authority. |

Gate verdict: **APPROVED** against full commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. At this historical checkpoint,
the next unopened gate was **Gate 2**; Gate 2 was later approved and Stage 3
was explicitly opened.

## Corrected approval and activation acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-G0-CORRECTED-APPROVAL-001` | **PASS** | [`GATE-0-CORRECTED-APPROVAL-20260720.md`](GATE-0-CORRECTED-APPROVAL-20260720.md) preserves the exact developer sentence, actual local persistence time and full approved baseline commit `ccef8ae43a765806a73e9452bdc178aad60ad9df`. |
| `PRJ-S1-CORRECTED-ACTIVATION-001` | **PASS (historical / superseded activation checkpoint)** | At the corrected-Gate-0 checkpoint, only ordered headless Stage 1 opened. The newer selector correction required Reference -> Project -> Neutral -> session progression -> Gearbox -> audit/Base regression -> learning; Gate 1, Stage 2 and runtime/player-visible work remained closed at that point. This point-in-time state is superseded by the current status table above: Gate 1 and Gate 2 are approved, Stage 3 two-phase Gearbox is open, and Gate 3/Stage 4 remain closed. |
| `PRJ-FL-G0-CORRECTED-APPROVAL-001` | **PASS** | Non-final checkpoint `gate-0-corrected-approved-20260720` records a decision-only transition, reuses existing learning, creates no new entry/request and authorizes no framework mutation. |

## Current selector and session-progression acceptance

Current authority:
[`STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md`](STAGE-1-SELECTOR-PROGRESSION-DECISION-20260721.md).

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S1-SELECTOR-OWNERSHIP-001` | **PASS** | Gearbox Preparation owns configured-level browsing, selected label, board preview, state-dependent Challenge presentation and the final same-index query immediately before Base; locked/absent/malformed/failed results cause zero Base calls. |
| `PRJ-S1-PROGRESSION-OWNERSHIP-001` | **PASS** | The independent retention feature alone owns and mutates private session states `locked | playable | completed-replayable`; Neutral owns only typed query/command contracts and Gearbox never writes feature state directly. |
| `PRJ-S1-BASE-INDEPENDENCE-001` | **PASS** | Base remains unchanged and independently runnable with exact immutable `{ levelIndex, randomSeed }` input and factual output/errors; it owns no selector, lock, completion, replay or progression state. |
| `PRJ-S1-POST-PASS-ONLY-001` | **PASS** | Gearbox Post alone submits the typed progression command, only after validating canonical factual `passed` output for the exact started configured level; failure, cancel, Base error and invalid/mismatched output submit nothing and never advance. |
| `PRJ-S1-COMPLETED-REPLAYABLE-001` | **PASS** | Current playable pass at `0..8` advances exactly the next configured index; current playable pass at `9` yields `catalog-completed` with all configured levels replayable and no index `10`; completed replay never advances. |
| `PRJ-S1-X2-VISIBLE-DEFER-001` | **PASS** | `X2` is authorized only as visible selector presentation. Reward/economy behavior, persistence/durability, default initial state, slot/schema/order, `C_Screw` migration, command ledger, runtime details and QC tolerances remain unapproved. |
| `PRJ-S1-SELECTOR-CORRECTIVE-ORDER-001` | **PASS** | Mandatory order is Reference complete -> Project decision -> Neutral contract -> independent session progression feature -> Gearbox -> cross-owner audit plus unchanged Base regression -> learning checkpoint -> Gate 1 candidate; later gates remain closed. |
| `PRJ-FL-S1-SELECTOR-PROGRESSION-001` | **PASS** | Non-final checkpoint `stage1-selector-progression-authority-20260721` extends existing finite-catalog and corrective-revalidation learning, creates no framework request and authorizes no framework mutation. |

These eight results remain the enabling Project decision. The later corrected
Neutral, session-progression and Gearbox owners have now supplied their own
separate receipts; historical finite-resolver and minimal Gearbox outputs stay
superseded audit evidence.

## Superseded corrective Stage 1 meta acceptance

[`STAGE-1-META-DECISIONS-20260720.md`](STAGE-1-META-DECISIONS-20260720.md)
and the following results are byte-preserved historical evidence. The current
selector/session decision supersedes their authority.

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S1-META-DECISION-001` | **PASS / HISTORICAL SUPERSEDED** | The prior decision stopped at a later finite catalog capability and intentionally froze no concrete progression state; the newer developer selector evidence replaces that boundary. |
| `PRJ-S1-META-DEFER-001` | **PASS / HISTORICAL SUPERSEDED** | Its broad deferral remains history; current authority now admits selector presentation and session progression while continuing the explicit economy/persistence exclusions. |
| `PRJ-S1-NEGATIVE-LEGACY-DEFER-001` | **PASS / HISTORICAL COMPATIBLE** | Legacy parsing/migration still remains unapproved, but current authority comes from the selector/session decision. |
| `PRJ-FL-S1-META-001` | **PASS / HISTORICAL** | The earlier checkpoint remains immutable learning history and grants no current authority or framework mutation. |

These four historical results are excluded from the current task acceptance
tally.

## Corrected Gate 0 acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-G0-REOPEN-001` | **PASS / HISTORICAL PRE-APPROVAL** | The source-aligned correction was coherently reopened and presented for decision; the current approval record now supersedes that decision state. |
| `PRJ-G0-CONFIG-001` | **PASS** | Candidate config version `2.0.0-gate0-candidate-source-aligned`, canonical digest `757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52`, exact lookup/fail-closed policy and `runtimeApproved=false` are consistent across Project and Base evidence. |
| `PRJ-G0-LEVELS-001` | **PASS** | Ten explicit complete boards map `C1..C8,C3,C4`; configured totals are 132 plates/498 holes/166 triples, separated from eight unique source layouts totaling 104/393/131. |
| `PRJ-G0-DURATION-001` | **PASS** | Per-level values `75,105,200,175,150,175,235,310,200,175` sum to 1,800 seconds and are explicitly provisional/unmeasured, never a countdown; later 27-33 minute acceptance requires at least five qualified players x three seeds with failures/retries/cancellations retained. |
| `PRJ-G0-TARGETS-001` | **PASS** | QC authority is exactly bounded to `REF-RT-001..011`, console-only `REF-RT-012` and `USER-PORTRAIT-001..011`; portrait gaps, viewport limits and blocked production preflight are explicit. |
| `PRJ-G0-REVIEW-001` | **PASS** | The current Project Review Guide preserves corrected Gate 0 authority while leading with the final Stage 1 candidate objective, risks, decision-order files, exact checks, limitations and next unopened Gate 1. |
| `PRJ-FL-G0-CORRECTIVE-001` | **PASS / HISTORICAL** | Withdrawal checkpoint `gate-0-reference-withdrawal-20260720` and `FW-PROC-006` remain unchanged evidence of the rollback; no history is rewritten. |
| `PRJ-FL-G0-REBASE-001` | **PASS / HISTORICAL PRE-APPROVAL** | Non-final checkpoint `gate-0-source-aligned-rebase-ready-20260720` records the completed pre-approval correction without duplicating a framework root cause, creating a framework request or authorizing mutation. |

Gate verdict: **APPROVED** against full commit
`ccef8ae43a765806a73e9452bdc178aad60ad9df`.

## Stage 1 work-control acceptance

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S1-SCOPE-001` | **PASS (scope control)** | Stage 1 stayed headless and owner-routed; no runtime or supplement-only feature work opened. |
| `PRJ-S1-ARCH-001` | **PASS (scope control)** | Base, Neutral, session progression and Gearbox remain separate owner-scoped modules with typed boundaries. |
| `PRJ-S1-ACCEPT-001` | **PASS (historical scope control)** | At the Stage 1 checkpoint, Gate 1 required persisted independent coherence evidence and explicit developer approval; both later occurred without promoting historical outputs. |
| `PRJ-S1-PLAN-001` | **PASS (work control)** | The ordered Reference -> Project -> Neutral -> session feature -> Gearbox route was enforced; all owner/control corrections are complete and the frozen candidate now waits only on independent final QC. |

These four results remain work-control constraints. **Project authority does
not substitute for a downstream owner receipt.**

## Owning evidence index

### Reference

Corrected Gate 0 receipt:
`.agent-work/layers/reference/receipts/stage0-rebase-reference-after-supplement-withdrawal-20260720.json`
(`ready-for-review`). It establishes:

- source totals 8 layouts / 104 plates / 393 holes / 131 triples;
- source-aligned tap, three-box, five-tray and queue behavior;
- original runtime `720 x 1280`, DPR 1, portrait, 60 FPS;
- bounded runtime IDs `REF-RT-001..012`;
- eleven unique portrait files with partial Levels 3-5 coverage;
- direct approximate ten-level/thirty-minute config-only intent;
- no exact project candidate approval.

Detailed Reference acceptance remains in
[`../reference/INTAKE.md`](../reference/INTAKE.md) and
[`../reference/REFERENCE-ANALYSIS.md`](../reference/REFERENCE-ANALYSIS.md).

Selector receipt:
`.agent-work/layers/reference/receipts/stage1-record-player-level-selector-evidence-20260721.json`
(`FIX_READY`). It establishes three byte-stable state samples, Gearbox
Preparation ownership, private progression-state ownership, locked/no-Base and
enabled playable/replay behavior, while explicitly deferring storage and `X2`
semantics. Its five Reference acceptance IDs pass.

### Quality control

Historical Stage 0 receipt:
`.agent-work/layers/quality-control/receipts/stage0-rebase-qc-targets-to-current-evidence-20260720.json`
(`FIX_READY`). It establishes:

- visual targets `REF-RT-001..011` and `USER-PORTRAIT-001..011`;
- `REF-RT-012` is console-only, `visualTarget=false`;
- portrait counts by Levels 1-10 are `0,0,5,4,2,0,0,0,0,0`;
- catalog evidence integrity PASS;
- production resource preflight `BLOCKED_NOT_STARTED`;
- no machine quality check and no player-visible PASS.

That blocked state is point-in-time history. Current Stage 2 QC evidence is
[`TARGET-OUTPUT.md`](../quality/stage2-implement-base-layer-ten-levels/TARGET-OUTPUT.md),
[`RESOURCE-REPORT.md`](../quality/stage2-implement-base-layer-ten-levels/RESOURCE-REPORT.md)
and `.agent-work/quality/qc-stage2-base-layer-ten-levels.json`. Together they
establish passing target/resource preflight and
`ready-for-implementation`. They do not contain a Browser Preview review round,
comparison report, finding resolution or player-visible `PASS`.

Detailed historical QC acceptance remains in
[`../quality/stage0-level-config-baseline/TARGET-OUTPUT.md`](../quality/stage0-level-config-baseline/TARGET-OUTPUT.md)
and its Resource Report.

### Base Layer

Current receipts:
`.agent-work/layers/base-layer/receipts/stage1-refreeze-base-contract-after-reference-rebase-20260720.json`
and
`.agent-work/layers/base-layer/receipts/stage1-correct-base-shuffle-draw-source-parity-20260721.json`
(SHA-256
`c5eaf1d49f29a9976375ee6c344103f47a78353c494eb3ed869f52184cb1fa1f`).
Together they establish:

- strict schema/digest validation;
- 10 boards / 8 source layouts / configured 132/498/166;
- immutable two-key input, exact lookup, factual six-group output and six typed
  no-output error families;
- 30 seeded board checks, 30 target-queue checks, the inclusive source shuffle
  loop through index `0`, and three destination-accounting regressions;
- focused tests `11 passed / 0 failed`;
- no runtime, solver, production resources, Chrome evidence or cohort;
- no reward, unlock, persistence, route or result instruction in Base output.

Those receipts are the frozen Stage 1 foundation. The following is a
**historical / superseded point-in-time Stage 2 Base checkpoint**. At that
checkpoint, the Stage 2 Base evidence added:

- headless domain commit `177e61bf35e40da07f535d9f82149e7b1c21f730`;
- exact resource/adapter commit
  `91187f5b0bdebc6cdac6b13862a4943b41f88c12`;
- bounded import/compile commit
  `ab0ec014d90ceaf2250be6411e8138977547cf96` and
  [`STAGE2-COCOS-IMPORT-COMPILE-RECEIPT.md`](../base-layer/STAGE2-COCOS-IMPORT-COMPILE-RECEIPT.md);
- context repin `ba6072816515b6fc3add2bd5c00e618e5a374eec`; and
- current combined Stage 1/Stage 2 Base regression `57/57`, including the three
  import-contract tests.

At that historical checkpoint, this evidence closed domain/resource/import
prerequisites only; the production Cocos component, BaseLayerLab, saved scene,
Browser Preview/Chrome QC, Base-only web build and Gate 2 remained open.
Detailed Base acceptance remains in
[`../base-layer/ACCEPTANCE.md`](../base-layer/ACCEPTANCE.md). That authority is
superseded by the [current Stage 2 state](STAGE-2-PLAN.md#authority-and-current-state)
and [`GATE-2-APPROVAL-20260722.md`](GATE-2-APPROVAL-20260722.md): the exact Base
runtime candidate now includes the production component, Lab, persisted scene,
exact runtime bundle and web smoke evidence; Gate 2 is developer-approved and
Stage 3 two-phase Gearbox is open. Screenshot and subjective machine-QC truth
remains unchanged: neither was performed under the approved logic-only rule.

### Neutral run/catalog and player-level access contracts

Current receipts are the shared run/catalog refreeze, its Base-shuffle
revalidation
`.agent-work/layers/neutral-contracts/receipts/stage1-revalidate-neutral-run-after-base-shuffle-parity-20260721.json`
(SHA-256
`23584106a1f1e01a536e6959cc73f1d237c0fb5d570a4a457697707a566f1837`),
plus
`.agent-work/layers/neutral-contracts/receipts/stage1-refreeze-player-level-access-contract-20260721.json`
(SHA-256
`185c854b709d0bf911d9ed6df271e82e57a9278457dd115f6d94862c71b091e6`).
They establish:

- mechanical parity with Base v2/revision-3 catalog/run authority;
- direct `Result`, exact six-group output/error boundaries and exact catalog
  identity;
- exact two-method `getLevelState`/`recordPassedLevel` access contract;
- configured indices `0..9`, exact locked/playable/completed states and
  advanced/catalog-completed/replay receipts; and
- focused tests `18 passed / 0 skipped / 0 failed` under native and `tsx`.

Detailed Neutral review evidence remains in
[`../contracts/STAGE-1-CONTRACTS.md`](../contracts/STAGE-1-CONTRACTS.md).

The earlier catalog-only finite resolver remains preserved history and is not
current acceptance for the corrected selector/session chain.

Neutral additionally completed exactly four Creator-generated frozen-contract
metadata files at `5c0a7c4f743d0c7fa5fbc03af9fd125e62491b35`. The receipt
`.agent-work/layers/neutral-contracts/receipts/stage2-register-neutral-cocos-import-metadata-20260722.json`
passes 4/4 JSON/UUID/AssetDB checks with zero observed editor errors and changes
no contract TypeScript.

### Historical / superseded narrow Integration Cocos setup checkpoint

The following paragraph is point-in-time evidence only. At that checkpoint,
task `stage2-configure-cocos-project-settings` remained active and incomplete.
Its blocked receipt recorded that the exact `giai-do-vit` Cocos Creator 3.8.8
instance on port 1922 had previously been identified and no Project Settings UI
mutation was attempted. The developer then reported Windows unlocked/reachable,
but the latest root read-only checks found only Cocos Dashboard, no Creator
project window and `http://127.0.0.1:1922/health` unreachable. The same stable
task still had to rediscover/relaunch and identity-verify the exact Creator
project before UI mutation. Task
`stage2-register-global-cocos-import-metadata` remained ready behind settings
completion and owned exactly the 28 paths in its manifest. Neither task
authorized Integration gameplay/platform behavior, visual PASS or Gate 2.

That checkpoint is superseded by the current status table and
[Stage 2 state](STAGE-2-PLAN.md#authority-and-current-state): both narrow
Integration setup tasks are complete, with portrait/persisted-scene evidence
and exact closure of all 28 global/sibling/game-kit metadata paths in their
owner receipts. Gate 2 is developer-approved and Stage 3 two-phase Gearbox is
open. Integration gameplay/platform behavior remains closed.

### Pinned Cocos scene/Preview capability

An earlier authenticated read-only audit of the then-reachable exact port-1922
instance and the project-local Skills For Cocos 1.3.0 source passed with this
bounded result:

- `/health` identifies `giai-do-vit`, Cocos Creator 3.8.8 and instance
  `giaidovit_A4005F85`;
- the 112-skill full-auto manifest has exactly six `scene_*` entries:
  context/save/reload/open/close/list, with no create or Save As;
- no Browser Preview launch or current-URL skill exists;
- `screenshot_scene` is documented and implemented as
  `not_supported_in_cocos`;
- `scene_context` reports only active `Main Light` and `Main Camera`, with no
  selection; and
- `scene_list` reports zero scene assets.

This evidence established an untitled, unpersisted scene at that earlier
checkpoint; it is not current scene evidence while the project instance is
unavailable. The developer reports the desktop unlocked, but no Creator project
window is discoverable and the latest `/health` probe is unreachable. Exact
instance rediscovery plus identity verification is required before Project
Settings, first Save As, Preview or authenticated REST mutation. None of this
blocks Base-owned source/component/Lab-extension or headless work. Under the
pinned contract, any later Preview URL must be discovered rather than guessed;
the effective `2026-07-22` direction still forbids Codex screenshot capture.

### Independent session progression

Current receipt:
`.agent-work/layers/retention-level-progression/receipts/stage1-refreeze-session-level-progression-from-selector-evidence-20260721.json`
at SHA-256
`ea21d5413f961faf173d76af536dcbca2eb029223aeb9095b3b9a14e0b8cbc3d`.
It establishes the explicit private session fixture, exact per-level projection,
one-step/final/replay transitions, serialized no-double-advance behavior and
the absence of persistence/reward/UI/Base leakage. The current active discovery
contains one approved test file and passes `8/8` under native and `tsx`.

### Corrected and revalidated Gearbox

The semantic corrective receipt remains preserved at
`.agent-work/layers/gearbox/receipts/stage1-correct-selector-progression-flow-20260721.json`
(SHA-256
`5fd6cdff16a2d04fe071f10a5ec240e8bbe4fe9cf9914a4412bad36344fd998c`).
Current owner/control authority is the later revalidation receipt
`.agent-work/layers/gearbox/receipts/stage1-revalidate-gearbox-after-base-shuffle-parity-20260721.json`
at SHA-256
`f8d34599f464f3899ef422c2bb0eb15c984d60f14c5e511ef2deb5fe239b9a2e`.
It establishes exactly Preparation/Post, configured browse with zero Base
calls, final same-index authorization, canonical envelope validation and
pass-only `recordPassedLevel`; all seven public outputs remain byte-identical,
the focused suite passes `10/10` under native and `tsx`, and
`QC-S1-CTRL-003` is resolved. The current revalidation task and authoritative
corrective task both have `needsRevalidation=false`.

## Historical predecessor Project CTRL-002 handoff acceptance

These PASS results describe the completed point-in-time Project handoff in
receipt SHA-256
`c2f61a0dfb890d2e61384845fc0f4fe82ffbfeacdfb91ad4fb3c30cf0455095c`.
They are preserved history now superseded by the final freeze below. They do
**not** state that final QC passed, that Gate 1 is approved or that Stage 2 is
open.

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S1-GATE1-CANDIDATE-001` | **PASS (historical conditional handoff)** | The predecessor receipt binds the then-current hashes and `AWAITING_GEARBOX_REVALIDATION` state; the shared candidate document is intentionally superseded by the final freeze. |
| `PRJ-S1-GATE1-OWNER-CHAIN-001` | **PASS (historical through Project)** | At that checkpoint Base corrective and Neutral revalidation were current, selector authority was revalidated, session progression was current and Gearbox `QC-S1-CTRL-003` remained open. |
| `PRJ-S1-GATE1-TEST-EVIDENCE-001` | **PASS (headless)** | QC cycle 1 and the Neutral corrective independently report native and `tsx` Base `11/11`, Neutral `18/18`, session `8/8`, Gearbox `10/10`; cycle 1 disposition remains `FIX_REQUIRED`, not Gate 1 PASS. |
| `PRJ-S2-READINESS-BOUNDARY-001` | **PASS (planning boundary)** | Stage 2 facts are recorded as read-only planning evidence, with production resources/replay/runtime/QC still unopened. |
| `PRJ-FL-GATE1-CANDIDATE-001` | **PASS (non-final checkpoint)** | Checkpoint `stage1-project-ctrl002-awaiting-gearbox-20260721` reuses `FW-PROC-003` and `FW-PROC-004`, creates no duplicate entry/action/request and authorizes no framework mutation. |

## Historical final Gate 1 candidate freeze acceptance

These Project PASS results establish the stable headless candidate as it stood
before cycle-2 QC and the later developer decision. Its then-current state was
`AWAITING_FINAL_QC`; the immutable artifacts preserve that truthful historical
boundary. Current approval authority is the separate Gate 1 approval section
above.

| ID | Result | Acceptance oracle |
| --- | --- | --- |
| `PRJ-S1-FINAL-CANDIDATE-001` | **PASS (stable Project freeze)** | [`GATE-1-CANDIDATE-20260721.md`](GATE-1-CANDIDATE-20260721.md) binds the exact completed owner/control chain and leads with `AWAITING_FINAL_QC`, without preclaiming QC or Gate 1 approval. |
| `PRJ-S1-FINAL-OWNER-CHAIN-001` | **PASS** | The six direct dependencies are completed and `needsRevalidation=false`: Base corrective, Neutral revalidation, predecessor Project revalidation, Gearbox revalidation, session progression and QC cycle 1; historical/superseded flags outside this chain are explicitly excluded. |
| `PRJ-S1-FINAL-TEST-EVIDENCE-001` | **PASS (headless)** | Native and `tsx` each pass Base `11/11`, Neutral `18/18`, session `8/8` and Gearbox `10/10`, total `47/47` with zero failures/skips; `npm.cmd run example` passes. |
| `PRJ-S1-FINAL-QC-BOUNDARY-001` | **PASS (handoff boundary)** | Cycle 1 remains historical `FIX_REQUIRED`; only a future `PASS` at `docs/quality/stage1-headless-gate1-coherence-cycle2/REPORT.md` may make this candidate ready for an explicit developer Gate 1 decision. |
| `PRJ-S2-FINAL-READINESS-BOUNDARY-001` | **PASS (planning boundary)** | No important Base art/geometry is reported missing, while the exact color mapping, `Customs8 x=-26`, four-layer visible window and two-layer dynamic window remain Stage 2 planning facts; production solver/replay/resources/runtime/QC are unopened. |
| `PRJ-FL-FINAL-GATE1-CANDIDATE-001` | **PASS (non-final checkpoint)** | Checkpoint `stage1-final-gate1-candidate-awaiting-qc-20260721` reuses `FW-PROC-003` and `FW-PROC-004`, creates no duplicate entry/action/request and grants no framework mutation authority. |

## Required source-aligned boundary checks

The approved corrected baseline fails coherence review if any current Project
output:

- describes the withdrawn supplement or its targets as current authority;
- says the historical Gate 0 approval currently authorizes work;
- treats Gate 1 approval as authority beyond Stage 2 Base Layer/QC preflight;
- reports a catalog identity other than the version/digest above;
- replaces full boards with phases or reports old 122/462 totals;
- adds landscape, drag/rotation, seven-slot/two-lock rack, display timer,
  numeric lock or supplement-only result/meta mechanics;
- permits screenshot/OCR/scene/previous-output/source-formula/modulo/default
  runtime level construction;
- treats 1,800 seconds as measured, a countdown or proof of 27-33 minutes;
- calls a resource/import/compile PASS a scene, Lab, Browser Preview,
  player-visible, web-build or Gate 2 PASS;
- treats the untitled two-node editor scene or `scene_list=0` as a persisted
  scene asset;
- claims pinned REST can create/Save As the first scene, launch/discover
  Browser Preview or capture a screenshot;
- blocks Base-owned Component/Lab-extension source or headless tests merely
  because the Creator project instance is currently unavailable;
- treats historical Neutral/Base/Gearbox/progression WIP as current contracts;
- treats preserved progression source/test bodies as an approved view, cursor,
  unlock, save or migration policy;
- maps an unconfigured index with modulo, clamp, projection or fallback;
- assigns selector browsing/preview/label/Challenge/final re-query outside
  Gearbox Preparation or lets locked state call Base;
- assigns private session state outside the progression feature or lets Base or
  Gearbox mutate it directly;
- advances anywhere except canonical current playable pass, advances a
  completed replay, or manufactures a level after final index `9`;
- lets any phase other than Gearbox Post submit the pass command, or submits it
  for failure/cancel/error/invalid output;
- treats visible `X2` as reward/economy authority;
- approves persistence/durability, a default initial state, command ledger,
  legacy parsing/default-zero/high-cursor behavior, slot/schema/order or
  migration; or
- carries withdrawn-supplement meta claims forward as fidelity obligations.

## Historical pre-approval Gate 2 conditions

This section preserves the conditions and evidence state used to build the
Gate 2 candidate. Current approval authority is the separate Gate 2 section
above; nothing below is retroactively relabeled as visual or machine QC `PASS`.

The current Stage 1 chain is complete through Gearbox and the final Project
freeze: corrected Base, revalidated Neutral, the revalidated Project decision,
independent session progression and revalidated Gearbox all have current
evidence. Current native and `tsx` runs each pass Base `11/11`, Neutral
`18/18`, session `8/8` and Gearbox `10/10`; `npm.cmd run example` also passes.

QC cycle 1 report SHA-256
`9950cb9fd758bd17803a2be58885a330649e6b92371c46d916728c20144dc9ca`
and receipt SHA-256
`adb76b064f83a67e9cbb95ffe56493050f09f8dc7f4a9ad32b21b526c887ca1a`
remain historical `FIX_REQUIRED`: semantic/tests PASS, control plane blocked at
that checkpoint. All three control findings have later current owner
resolutions, but cycle 1 is never rewritten to PASS. Independent cycle 2 then
passed the unchanged candidate, and the developer approved Gate 1 against
commit `ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`.

Stage 2 subsequently passed its Base QC preflight and activated the stable Base
producer. Commits `177e61bf35e40da07f535d9f82149e7b1c21f730`,
`91187f5b0bdebc6cdac6b13862a4943b41f88c12` and
`ab0ec014d90ceaf2250be6411e8138977547cf96` now establish the bounded
headless-domain, exact-resource/adapter and Cocos-import/compile checkpoints.
The combined Base regression passes `57/57`. None changes the Gate 2 criteria.

Gate 2 requires the complete independently runnable ten-level Base Layer,
production APIs and dockable Lab, a saved Base-only scene, actual Browser
Preview evidence and independent player-visible PASS. Existing 30/30 legal
solver/replay and approved resource/import evidence are prerequisites, not
substitutes for those visible/runtime checks. The first scene must be created
through Creator Save As after the exact Creator project is relaunched/
rediscovered and `/health` re-verifies identity; only then may supported REST
construct and save it. Preview must be launched through Creator GUI and its
actual URL/captures obtained from Google Chrome because the pinned extension
has no Preview control or screenshot support. Gate 2 also requires a Base-only
ten-level web build artifact smoke-tested for boot, level loading, input and
terminal flow. That artifact is Stage 2 QC evidence, not the final full-game
`deliverables/web-standalone.zip`.

Those are the current pinned-validator conditions. The effective `2026-07-22`
developer direction does not authorize Codex to perform the screenshot or
subjective comparison portion and does not silently waive it. Until the
framework can explicitly configure logic-only automation plus developer manual
review, the existing quality check remains `ready-for-implementation` and no
Gate 2 PASS may be inferred from tests or snapshots.

## Current open evidence and lifecycle limitation

- Screenshot and subjective visual-fidelity, game-feel and balancing review
  were intentionally not performed under the approved logic-only rule.
- At Project-adoption write time, the untouched Stage 2 check remains at its
  legacy preflight state. Its official evidence-mode transition belongs to the
  orchestrator and QC after the workspace pins the exact adoption hash; Project
  writes no false `PASS` or hand-edited lifecycle state.
- The selected mode requires objective logic, runtime and build artifacts. It
  makes no visual, game-feel or balancing claim.
- No measured five-player/three-seed duration cohort or formal visual, motion,
  audio, physics, responsive or performance tolerance exists.
- No approved production persistence/default-state, migration, durable command
  ledger, reward/economy or `X2` behavior exists.

Gate 2 and Stage 2 Base gameplay are developer-approved at the exact commit and
snapshot named above. **Stage 3 two-phase Gearbox and its independent Lab are
open, and the headless owner output is complete.** Gate 3, Stage 4, production
retention/persistence and later Integration gameplay/platform behavior remain
closed.
