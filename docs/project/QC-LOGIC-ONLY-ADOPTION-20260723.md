# Giai Do Vit - logic-only QC control-plane adoption

## Durable project-owner approval

| Field | Value |
| --- | --- |
| Approved framework request | `logic-only-qc-mode-v1` |
| Exact framework-request authority | `Phê duyệt framework request logic-only-qc-mode-v1, cho phép sửa AGENTS/QC skills, agent-work schemas/validator/tests và template tương ứng trên nhánh codex/logic-only-qc-mode, target main.` |
| Framework branch / target | `codex/logic-only-qc-mode` / `main` |
| Exact reviewed control-plane commit | `bdb23b08d9fc25eccdbc37d69c488814e46061e0` |
| Later narrow project authority | `tạm thời chuyển cocos-framework qua logic only qc mode, sau đó tiếp tục làm, không cần chờ framework approve` |
| Selected evidence mode | `logic-only` |
| `approvedBy` | `project developer` |
| `approvedAt` | `2026-07-23T08:47:46.7810741+07:00` |
| `manualVisualReviewOwner` | `developer` |
| Snapshot policy | `docs/project/SNAPSHOT-POLICY.md` |

This file is the durable project-owner approval evidence that the game-local
workspace must pin by exact SHA-256 before any quality check may select
`logic-only`. It succeeds, but does not edit or invalidate, the historical
intent record
[`QC-LOGIC-ONLY-DECISION-20260722.md`](QC-LOGIC-ONLY-DECISION-20260722.md).
That predecessor truthfully described the unsupported state before the approved
control-plane patch was available.

The developer first approved the bounded framework request and its dedicated
branch/target. The later quoted authority permits this game to consume the
reviewed control-plane commit immediately, without waiting for merge, release
or version publication. This is a narrow project-local snapshot adoption, not
general permission to mutate either repository.

## Selected machine evidence contract

Player-visible producer tasks remain `quality.mode: player-visible`. The
selected evidence mode changes only how independent QC verifies them; it does
not make visible work headless and does not waive any product behavior.

Independent `quality-control-agent` evidence must contain all three distinct,
non-image buckets:

1. `logic`: deterministic tests, invariants, typed input/output and state or
   replay traces;
2. `runtime`: the production API/Lab path plus objective Cocos boot/runtime
   logs or machine-readable traces; and
3. `build`: the build result plus standalone boot or an equivalent objective
   artifact check.

Each bucket owns a different file and its exact SHA-256. QC first writes its
`VERIFICATION-PLAN.md` and `EXECUTION-PREFLIGHT.md`, then may persist
`ready-for-implementation`. A later independent round may return `passed` only
when every required objective check passes and no logic/runtime/build finding
remains open. Producers never self-approve.

Codex does not perform interactive visual inspection, capture QC screenshots,
record a viewport claim, or judge visual fidelity, game feel or balancing.
Automated browser execution is permitted only for objective boot/runtime logs
or machine-readable traces and never for images. Those omitted subjective
dimensions are unassessed, not silently passed or marked not applicable.

## Manual review and snapshot separation

The named developer owns any separate visual/manual review. Exact-commit
snapshots follow [`SNAPSHOT-POLICY.md`](SNAPSHOT-POLICY.md) and remain outside
QC state. If the developer records a review, the Project layer writes it under
`docs/project/manual-visual-reviews/<snapshot-id>.md`; neither that receipt nor
the snapshot changes a QC verdict, producer task, gate or release by itself.

This separation preserves the durable operating rule: use Cocos Skills REST
for scene/node/component/asset/console/build work, use the Codex in-app Browser
only for objective runtime smoke, capture no screenshot QC, make no subjective
judgment, and keep Computer Use disabled unless the developer explicitly
authorizes one named action.

## Narrow game-local framework exception

The approved commit may be copied into this independent game only as the exact
control-plane file set for logic-only QC. The adoption:

- creates no symlink, live import, runtime path or context-pack dependency on a
  framework checkout;
- changes neither `GAME_KIT_VERSION` nor game-kit runtime code;
- claims no merge to `main`, release, version publication or framework-wide
  availability;
- authorizes no additional framework or game mutation; and
- leaves every future framework upgrade under the normal released snapshot/
  sync process.

The framework worktree verification for the exact reviewed commit passed
`test:agent-workspace` with 15 tests (14 passed, one Windows symlink skip, zero
failed), `validate-skills` 17/17, create-game smoke and generated-game full
workspace validation with zero errors/warnings. These are objective
control-plane facts, not a merge/release claim and not Stage 3 QC evidence.

## Lifecycle handoff

This Project adoption record does not edit `.agent-work/workspace.json`, any
quality check, `docs/quality`, producer task or QC task. The orchestrator must
hash this exact file, store that hash and the four approval fields in workspace
policy, then use the official quality reconfiguration command for an untouched
legacy preflight. It must not hand-edit a quality manifest or change evidence
mode after a review round/finding exists.

Stage 3 may then activate its player-visible Gearbox selector/Lab task only
after QC owns a passing logic-only preflight. Gate 3 and Stage 4 remain closed.
