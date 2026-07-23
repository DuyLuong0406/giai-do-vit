# Corrective Base Layer execution preflight

`QC-CORRECTIVE-BASE-PREFLIGHT-001`: **PASS** (implementation readiness only).

| Gate | Objective fact | Result |
| --- | --- | --- |
| Approval | `QC-LOGIC-ONLY-ADOPTION-20260723.md` exists and matches SHA-256 `619c28509cab0942bb3db7aae5dd0768ff5956289e7587f539400860a06d4e5d`; manual visual owner is `developer`. | PASS |
| Task contract | Producer task is player-visible, names `qc-corrective-visual-base-layer-portrait`, selects `logic-only`, and owns only Base paths. | PASS |
| Failure scope | Corrective evidence identifies mojibake, portrait cropping/letterboxing and Base composition drift; no typed Base rule or config authority change is authorized. | PASS |
| Approved resources | Manifest closes 22 Base SpriteFrames, 15 prefabs, five audio clips, one animation and ten config levels; important missing assets `NONE`. | PASS |
| Text path | UTF-8 runtime labels and Cocos system font path are available; correction must remove mojibake without baking replacement glyphs. | PASS |
| Production API | `GameBaseLayer`, config repository, public run session and Base Lab are the only allowed gameplay path; output/config separation remains frozen. | PASS |
| Cocos identity guard | Before every Cocos Skills REST mutation/build, rediscover endpoint/token and require `/health` to report project `giai-do-vit`, Creator `3.8.8`, instance `giaidovit_A4005F85`; never log token. | PASS (conditional entry guard) |
| Runtime route | Producer must expose objective READY/start/terminal/cancel/error markers and deterministic traces for the plan scenarios. | PASS |
| Build route | Producer must create a fresh Web Mobile build and independently boot its exact bytes; prior build output cannot satisfy this correction. | PASS |
| Forbidden evidence | QC creates no screenshot, viewport claim or visual/game-feel/balance judgment; developer review stays outside QC state. | PASS |

## Activation sequence

1. The orchestrator creates the untouched quality check with
   `tools/agent-workspace.mjs quality-preflight` using this plan and report.
2. The Base producer corrects presentation through its production API/Lab,
   regenerates Cocos metadata and runs its owned tests without changing
   contracts or config authority.
3. QC executes the seven scenarios, stores independent logic/runtime/build
   artifacts and issues `FIX_REQUIRED` or `PASS` in a later review round.

This preflight is not a review verdict, visual approval, build result, snapshot,
Gate claim or producer completion.
