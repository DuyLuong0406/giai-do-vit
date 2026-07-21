# Giai Do Vit - Stage 2 Base Layer plan

## Authority and current state

Gate 1 is **APPROVED** against frozen commit
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b` by the exact decision recorded in
[`GATE-1-APPROVAL-20260721.md`](GATE-1-APPROVAL-20260721.md). Stage 2 is open
for the independently runnable Base Layer and its independent QC preflight.

| Boundary | State |
| --- | --- |
| Stage 2 Base planning/control plane | **OPEN** |
| QC Target Output and Resource preflight | **OPEN** |
| Base producer task | **PROPOSED/READY ONLY; MUST NOT ACTIVATE YET** |
| Base-only Browser Preview/web build artifact | **REQUIRED FOR GATE 2 AFTER PREFLIGHT** |
| Gate 2 | **CLOSED** |
| Gearbox runtime | **CLOSED** |
| Retention implementation | **CLOSED** |
| Integration/platform implementation | **CLOSED** |
| Full-game `deliverables/web-standalone.zip` acceptance | **CLOSED UNTIL GATE 5** |

## Objective and Gate 2 end state

Deliver all ten configured puzzle levels as one independently runnable Cocos
Creator 3.8.8 Base Layer. It must consume only immutable
`{ levelIndex, randomSeed }`, use the frozen complete-board catalog, execute the
tap/coverage/box/tray/plate loop, and return only factual pass/failure output or
typed cancellation/errors. The same production API must run through a
project-owned dockable Base Layer Lab.

Gate 2 may be presented only after all ordered flow slices pass direct tests,
legal solver/replay evidence covers every configured level and declared seed,
the full Base flow replays without Gearbox or retention, a Base-only Browser
Preview/web build artifact covering all ten levels passes smoke tests, and every
visible slice has independent Cocos Browser Preview/Google Chrome QC `PASS`.
This Stage 2 artifact is QC evidence only; it is not the final full-game
`deliverables/web-standalone.zip`.

## Mandatory pre-activation controls

Producer task: `stage2-implement-base-layer-ten-levels`.
Quality check: `qc-stage2-base-layer-ten-levels`.
Quality folder: `docs/quality/stage2-implement-base-layer-ten-levels/`.

The producer task must remain proposed/ready and inactive until all conditions
below pass:

1. The orchestrator adds exact `extensions/base-layer-lab` ownership to the
   stable `base-layer-agent`. Existing Base scopes remain
   `assets/app/gameplay`, `docs/base-layer` and `test/base-layer`.
2. Stable QC writes the Target Output Pack, Resource Report and machine quality
   manifest for the quality ID above and marks it ready for implementation.
3. The Resource Report audits all referenced/design/runtime/shipping assets,
   fonts, audio, import identities, substitutes and missing coverage before any
   implementation or generated replacement.
4. The task is hydrated against the approved Gate 1 record, frozen Base docs,
   frozen contracts/catalog, current quality artifacts and this plan.
5. Workspace validation confirms one stable Base writer and no overlapping
   active task.

Global Cocos project, Browser Preview and web-build settings are not Base
ownership. The project currently has no `project.json`, `settings`, `profiles`
or `build-templates` source paths. If such files become necessary, the
orchestrator must create a separate narrow Integration/project-setup task with
only the exact paths that exist. That enabling work cannot add Gearbox,
retention or platform behavior. It must still enable the required Base-only web
artifact and Browser Preview smoke path for Stage 2 QC.

## Owner and write boundary

The stable `base-layer-agent` may write only:

- `assets/app/gameplay` for Base domain, Cocos adapters, lab runtime adapter and
  versioned fixtures;
- `docs/base-layer` for Base-owned runtime/flow evidence and Review Guides;
- `test/base-layer` for direct contract, domain, replay and adapter checks; and
- `extensions/base-layer-lab` only after the orchestrator grants that exact
  scope.

It may not edit Project, Neutral, Gearbox, retention, Integration or QC output.
Any frozen contract mismatch or cross-layer need becomes a request routed by
the orchestrator. QC writes only `docs/quality` and its private evidence; it
never edits producer output.

## Ordered production flow slices

Enabling setup is not a playable slice. After preflight, implement in this
order and keep the full prefix runnable after every step.

| Slice ID | Entry → action → observable result | Primary frozen acceptance | QC requirement |
| --- | --- | --- | --- |
| `S2-BL-00` | approved catalog/resources → production loader, deterministic builder, legal solver/replay package and Lab request path → immutable board or typed pre-interaction error with seed/checksum/performance facts | `BL-CONFIG-001`, `BL-CONFIG-002`, `BL-LEVEL-001`, `BL-LEVEL-002`, `BL-CON-001`, `BL-CON-002`, `BL-CON-003`, `BL-CON-009`, `BL-CON-010` | Enabling evidence; no visual PASS claim |
| `S2-BL-01` | immutable valid request → Cocos Browser Preview → complete portrait board, three active boxes, five-slot tray, progress and correct source presentation | `BL-GD-001`, `BL-ELEMENT-001`, `BL-CON-003`, `BL-CON-006` | Independent target-versus-actual visual/game-feel PASS |
| `S2-BL-02` | interactive board → covered tap and exposed tap → unchanged rejection or one exclusive reservation/motion/commit to box or tray | `BL-GD-001`, `BL-CON-003`, `BL-CON-006` | Independent coverage, input, motion, cue and transaction PASS |
| `S2-BL-03` | third matching screw plus compatible tray content → full-box cue/progress, serialized replacement and compatible drain → settled conserved state | `BL-ELEMENT-001`, `BL-CON-003`, `BL-CON-006` | Independent box/tray/progress/game-feel PASS |
| `S2-BL-04` | final clear, settled full tray, dismissed exit and confirmed exit → factual pass/failure, same-run resume or typed cancellation with idempotent cleanup | `BL-CON-004`, `BL-CON-005`, `BL-CON-007`, `BL-CON-008`, `BL-CON-009` | Independent terminal/cancel behavior PASS; result screens remain out of scope |
| `S2-BL-05` | all ten levels × all three declared seeds → full replay, performance/balance evidence and Base-only web build smoke → deterministic checksums, no illegal state, ten-level Browser Preview/build artifact and Gate 2 candidate | `BL-DURATION-001` plus every Base acceptance above | Full Base journey and Base-only web artifact PASS; no Gearbox/retention or final-deliverable claim |

For each player-visible slice: prepare target/resources before activation,
implement production plus Lab path, capture actual Cocos Browser Preview in
Google Chrome at the recorded viewport/scenario, compare visual fidelity, game
feel and balance, route every `FIX_REQUIRED` finding back to the same stable
Base owner, and persist `PASS` before completing the slice.

## Frozen facts and negative constraints

- Ten explicit configured entries are `Customs1..Customs8`, then exact repeats
  `Customs3`, `Customs4`; configured totals are 132 plates, 498 holes and 166
  triples. No modulo, clamp, source formula, screenshot/OCR, scene scrape,
  previous output or generated default may construct a level.
- Runtime color visuals are exactly `0 pink`, `1 yellow`, `2 orange`,
  `3 green`, `4 brown`.
- `Customs8` root `x = -26`.
- Visible inclusive window is `top..top-3` (four layers); dynamic inclusive
  window is `top..top-1` (two layers).
- Read-only conservative solver witnesses are `30/30`; they are inputs to, not
  substitutes for, the production solver/replay/runtime package.
- No important Base art/geometry is currently reported missing, but only the
  QC Resource Report may declare production resource readiness.
- The 1,800-second sum is a provisional hypothesis, never a countdown or
  terminal rule. Later 27–33 minute acceptance needs at least five qualified
  players × all three declared seeds, retaining failures/retries/cancellations.
- Base owns no selector, progression, rewards, `X2`, result panel, navigation,
  persistence, economy, ads, analytics or platform side effect.

## Verification and evidence contract

Every slice must include a concise Review Guide and exact commands/results.
Before Gate 2, require at minimum:

- direct Base unit/domain/adapter tests and the frozen Stage 1 Base regression;
- legal solver and deterministic replay coverage for ten levels × three seeds;
- malformed input/config/integrity/runtime, rollback, late-callback,
  double-settlement and cancellation probes;
- production API parity between game presentation and dockable Base Lab;
- Cocos Browser Preview URL queried from the pinned project extension, never
  guessed or hard-coded;
- one Base-only ten-level web build artifact stored as Stage 2 evidence and
  smoke-tested for boot, level loading, input and terminal flow; it must not be
  published or accepted as `deliverables/web-standalone.zip`;
- Google Chrome screenshots/traces and independent QC comparisons for all
  declared visible scenarios;
- layered-doc, framework-learning, full workspace, UTF-8/link and scoped diff
  validation; and
- one coherent Gate 2 candidate receipt while the producer task remains active
  for orchestrator review.

## Review Guide

Review first the Gate 1 approval and this plan, then Base input/output and
acceptance contracts, then quality preflight, producer implementation and
tests, then replay/runtime evidence and independent QC. Confirm that the Lab
uses the same production API, that global build settings are outside Base, and
that no later layer has opened.

Known limitation at plan publication: exact Base Lab ownership and the Stage 2
QC Target Output/Resource preflight are not yet installed, so the producer must
not activate. Stage commit for this transition is pending orchestrator review.
Next unopened gate: **Gate 2**.
