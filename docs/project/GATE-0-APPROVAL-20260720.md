# Giai Do Vit - Replacement Gate 0 approval record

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

The sentence approves the replacement Gate 0 baseline identified by the full
commit above and activates Stage 1 contract revalidation. It does not approve a
later gate or any runtime implementation.

## State transition

| Boundary | State after this record | Authority |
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

## Approved baseline scope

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

## Explicit non-authorizations and pending decisions

This approval does **not** decide or authorize implementation of:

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

## Acceptance trace

| ID | Decision established by this record |
| --- | --- |
| `PRJ-G0-APPROVAL-001` | Replacement Gate 0 is approved against the named full commit and verbatim developer sentence. |
| `PRJ-S1-ACTIVATION-001` | Stage 1 is active only for ordered contract revalidation. |
| `PRJ-S1-HISTORY-001` | Historical and invalidated tasks remain preserved and are not revived. |
| `PRJ-S1-META-DECISION-001` | Economy, energy, shop, rewards, badges, result/map mechanics and negative legacy `C_Screw` policy remain pending. |
| `PRJ-FL-G0-APPROVAL-001` | Project learning records this as a developer decision/state transition with no new framework learning. |

## Next gate

The next unopened gate is Gate 1. Stage 1 owners may now revalidate contracts in
the order defined by [`STAGE-1-PLAN.md`](STAGE-1-PLAN.md). No Cocos runtime or
player-visible implementation task may start from this approval alone.
