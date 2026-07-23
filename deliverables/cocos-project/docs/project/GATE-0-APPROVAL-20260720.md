# Giai Do Vit - Historical replacement Gate 0 approval record

> **CURRENT AUTHORITY: SUPERSEDED.** On 2026-07-20 the developer withdrew
> `inputs/game-reference-supplement-20260720`. The approved commit below
> included that package and claims derived from it, so this record remains
> immutable decision history but no longer approves the current baseline or
> authorizes Stage 1. Gate 0 is reopened for correction, Stage 1 is paused, and
> Gate 1, Stage 2 and runtime implementation are closed.

## Recorded developer decision

- Approval ID: `PRJ-G0-APPROVAL-001`.
- Approved baseline commit:
  `e5a2543e94b8f0280d21ae821a60a69c37292784`.
- `recordedAt`: `2026-07-20T12:24:30.857+07:00`.
- Time meaning: `recordedAt` is the actual local `+07:00` time at which the
  project agent persisted this approval record. It is not a fabricated claim
  about the original message-send time, which is not available as project
  evidence.

Exact developer approval sentence, preserved verbatim:

> Phê duyệt replacement Gate 0, bắt đầu Stage 1

At the time it was recorded, the sentence approved the replacement Gate 0
baseline identified by the full commit above and activated Stage 1 contract
revalidation. It did not approve a later gate or runtime implementation. The
withdrawal banner above now supersedes that baseline as current authority
without altering the quoted decision.

## Historical state transition at recording time

| Boundary | State established by the historical record | Authority at that time |
| --- | --- | --- |
| Replacement Gate 0 | **APPROVED** | Exact developer sentence plus approved full commit |
| Stage 1 | **ACTIVE** for contract revalidation only | `STAGE-1-PLAN.md` owner order |
| Gate 1 | **CLOSED** | Requires current owner contracts, evidence, audit and explicit developer approval |
| Stage 2 | **CLOSED** | Cannot open before Gate 1 approval |
| Runtime/gameplay implementation | **CLOSED** | This is an enabling documentation decision, not implementation authority |

Historical Gate 0 commit `9792254`, historical Stage 1 proposal commit
`203bda5` and their tasks/receipts remain preserved audit history. This approval
does not revive an invalidated task or silently promote any historical contract
to current authority. Stable layer owners must revalidate their own scopes
through new Stage 1 tasks.

## Current corrective state

| Boundary | Current state | Reopening authority |
| --- | --- | --- |
| Gate 0 | **REOPENED / CORRECTIVE** | Developer withdrawal recorded by failure `STAGE0-REFERENCE-SUPPLEMENT-WITHDRAWN-20260720` |
| Stage 1 | **PAUSED** | Its contract baseline consumed evidence that has lost authority |
| Gate 1 | **CLOSED** | Requires a newly approved corrected Gate 0 before reconsideration |
| Stage 2 | **CLOSED** | Cannot open while Gate 0 is reopened |
| Runtime/gameplay implementation | **CLOSED** | No current approved product/config baseline exists |

The next required developer decision is re-approval of a corrected Gate 0
after the Reference, QC, Base and Project owners provide current corrective
evidence. This record cannot supply that decision by itself.

## Historically approved baseline scope

The developer decision approves the replacement Gate 0 product baseline for:

- exactly ten explicit config-driven levels backed by exact catalog lookup;
- the proposed 1,800-second first-clear curve and later measured
  `27:00..33:00` aggregate acceptance obligation;
- the Base/Gearbox/retention ownership boundaries in
  [`ARCHITECTURE.md`](ARCHITECTURE.md);
- standalone Cocos Creator 3.8.8 web delivery using only the pinned game-local
  framework snapshot;
- later proof obligations for solver/legal replay, production resources,
  Cocos Browser Preview, visual/game-feel/audio/physics QC and player-duration
  measurement.

## Historical non-authorizations and pending decisions

The historical approval did **not** decide or authorize implementation of:

- economy or a coin wallet;
- energy/lives behavior;
- shop or purchase behavior;
- wallet/coin reward grants, including any `+50` presentation;
- hard-level badges;
- result celebration mechanics or campaign/map mechanics;
- any policy for negative legacy `C_Screw` values;
- ads, analytics, ranking, portal or remote services.

Each item remains decision-pending and must receive an explicit owner plus an
approved contract, or an explicit defer decision. Screenshots and historical
behavior are evidence inputs only.

## Historical acceptance trace

| ID | Decision established at recording time and current disposition |
| --- | --- |
| `PRJ-G0-APPROVAL-001` | Historical PASS against the named full commit; superseded as current baseline authority after withdrawal. |
| `PRJ-S1-ACTIVATION-001` | Historically activated Stage 1; now superseded by `PRJ-S1-PAUSE-001`. |
| `PRJ-S1-HISTORY-001` | Still valid as a preservation rule; history is not rewritten or revived. |
| `PRJ-S1-META-DECISION-001` | Historical project decision only; current feature obligations await corrected evidence. |
| `PRJ-FL-G0-APPROVAL-001` | Historical learning checkpoint remains factual and does not authorize framework mutation. |

## Current next decision

The next decision is **developer re-approval of corrected Gate 0**, not Gate 1.
[`STAGE-1-PLAN.md`](STAGE-1-PLAN.md) is paused. No Cocos runtime, player-visible
implementation or Stage 1 contract completion may start from this historical
approval alone.
