# Stage 2 Base Layer domain checkpoint review guide

## Objective and expected end state

Review the `S2-BL-00` headless Base Layer domain checkpoint and confirm that a
valid immutable run can load an exact candidate board, execute deterministic
puzzle transactions, settle one factual terminal result and clean up through
the production-facing orchestration boundary. The expected end state is a
reproducible **PASS** for the domain checkpoint with 40/40 Base tests, all 30
level/seed solver cases proven, production fail-closed without activation and
no claim of Cocos presentation, resources, Lab, QC, web output or Gate 2.

## Critical decisions and risks

- Candidate bytes are packaged for deterministic verification, but
  `runtimeApproved=false` remains authoritative. Production construction needs
  a separate catalog/resource-bound activation; no activation exists.
- `createVerificationFixture` and the test-only `testProductionSource()` wrapper
  exercise candidate behavior without granting production acceptance.
- The compiled tap rule checks for an unreserved tray slot before scanning
  target boxes. A full or fully reserved tray therefore rejects even a
  matching-target tap; this is deliberate source parity.
- Replacement, drain and plate removal are explicit asynchronous domain work.
  A future adapter must schedule callbacks without inventing rules.
- Cleanup completes before output/cancellation. A cleanup failure overrides
  cancellation and returns `runtime-error/base-driver-cleanup`.
- The remaining risk is adapter fidelity: Cocos transforms, contacts, timing,
  resources and audio have not yet been projected or quality-gated.

## Ordered review path

This is decision/read order, not implementation order.

1. Start with [ACCEPTANCE.md](ACCEPTANCE.md). Confirm the domain-only PASS,
   eight corrective closures, exact command results and exclusions.
2. Review [INPUT-OUTPUT.md](INPUT-OUTPUT.md), [DATA.md](DATA.md) and
   [`level-catalog.ts`](../../assets/app/gameplay/contracts/level-catalog.ts).
   Confirm two-field immutable input, factual output/error ownership, exact
   catalog identity and the production activation boundary.
3. Review [`runtime-config.ts`](../../assets/app/gameplay/config/runtime-config.ts)
   and [`GameBaseLayer.ts`](../../assets/app/gameplay/GameBaseLayer.ts). Confirm
   exact-byte validation, verification-versus-production construction, one
   active run and cleanup/error ordering.
4. Review [`geometry.ts`](../../assets/app/gameplay/domain/geometry.ts) and
   [`ScrewPuzzleDomain.ts`](../../assets/app/gameplay/domain/ScrewPuzzleDomain.ts).
   Confirm live full-transform coverage, reservation-before-removal, explicit
   lifecycle counters, plate settlement, terminal guards and checksum scope.
5. Review [`ScrewPuzzleSolver.ts`](../../assets/app/gameplay/domain/ScrewPuzzleSolver.ts)
   and [`ScrewPuzzleReplay.ts`](../../assets/app/gameplay/domain/ScrewPuzzleReplay.ts).
   Confirm they use public lifecycle APIs and reject replay identity, checksum
   and destination tampering.
6. Review the five files under `test/base-layer/stage2` plus the unchanged
   `test/base-layer/stage1` regression suite. Confirm each implementation claim
   above has a direct oracle and that the 30-case diagnostic stays bounded at
   93 expanded states and beam width 1.
7. Finish with [STAGE-2-PLAN.md](../project/STAGE-2-PLAN.md). Confirm that
   presentation/resources/Lab/QC remain later controlled work and that this
   checkpoint does not silently open them.

## Implementation order, for orientation

The checkpoint was implemented as packaged config and hashing, then live
geometry/domain transactions, then run orchestration, then solver/replay and
finally independent corrective hardening. Review order intentionally starts
from acceptance and ownership decisions before entering that implementation.

## Verification

Run from the game Git root:

```powershell
node tools/run-typescript.mjs --test test/base-layer/stage1/*.test.ts test/base-layer/stage2/*.test.ts
node tools/run-typescript.mjs --test test/base-layer/stage2/solver-replay.test.ts
node tools/agent-workspace.mjs validate --full
git diff --check
```

Expected:

- full suite: `40` passed, `0` failed;
- matrix-only: `3` passed, `0` failed and
  `{ solved: 30, maximumExpanded: 93, maximumBeam: 1 }`;
- workspace validation: `PASS`;
- diff check: exit code `0` and no output.

## Limitations and handoff

There is no actual production activation manifest or verified Cocos resource
import. Presentation, input, motion, scheduling, physics, audio, BaseLayerLab,
Browser Preview, Chrome evidence, player-visible QC, measured-duration cohort,
packaged production replay loader, standalone web output, Gearbox and retention
integration are out of scope. Solver artifacts remain in-memory verification
evidence.

The exact catalog and eight source-layout JSON copies are data artifacts; deep
manual review is unnecessary after their byte/hash/count checks pass. No
generated Cocos caches or vendor files should be reviewed or committed.

The approved Stage 1 baseline commit is
`ba4a01108ec6bde3dc27d75dcf6785948abc1e8b`. This Stage 2 checkpoint commit is
pending orchestrator review; the Base worker does not commit. The next unopened
gate is **Gate 2**.
