# Corrective visual pass — Feedback 1.1 (round 02)

## Objective

Align the player-visible portrait Base Layer and Gearbox selector with the
approved reference evidence while preserving the config-driven 10-level logic.
The output is ready for developer visual confirmation from an isolated exact
commit snapshot; automated QC remains logic-only by project policy.

## Review order

1. `docs/reference/evidence/runtime/REF-RT-003/01-level-1-clean-board.jpg` — authoritative Base Layer geometry.
2. `docs/reference/evidence/` and `.game-art/ui/gearbox-selector/layout-spec.json` — approved source art and selector layout.
3. `assets/app/gameplay/presentation/CocosBaseScenePorts.ts` and `CocosBaseLayerComponent.ts` — portrait projection, HUD and source UUID palette mapping.
4. `assets/app/gearbox/lab/CocosGearboxLabComponent.ts` and `assets/app/gearbox/lab/GearboxLab.scene` — selector typography, sizing and state presentation.
5. `assets/app/gearbox/lab/GearboxLab.scene` `BaseRuntime` feedback refs — embedded Base integration resources repaired through Cocos Skills.
6. `docs/quality/corrective-feedback-1-1/rounds/02/VERIFICATION.md` — objective checks and limitations.

## Expected end state

- Portrait viewport uses fixed-width scaling without gray side bands.
- Base Layer has the supplied two-tone sky/cyan background, dark title pill,
  correctly sized three target boxes, tray holes, progress carton/label and
  close control.
- Box and screw visuals use the audited supplied UUID assets, not generated
  substitutes; level data remains config-loaded.
- Runtime UUID-to-palette mapping is explicit and matches the supplied source
  image bytes (`f6c0d66`); the Web activation digest must remain green.
- Gearbox labels are valid UTF-8 (`Tháo ốc`, `Nhấp vào mũi tên trái và phải để
  chọn cấp độ`, `Tiền thưởng lần đầu`, `Thử thách`) and the locked/unlocked/
  completed challenge flow is unchanged.

## Verification commands

- `npm.cmd run example` — expected score 100, targetReached true.
- `npm.cmd run test:game-art` — expected 13/13 (run with the approved elevated
  workspace when Windows spawn policy blocks the normal shell).
- `npm.cmd run validate:cocos-skills` — expected valid Skills For Cocos package.
- `npm.cmd run validate:reference-package` — expected valid-with-gaps because
  the supplied package intentionally omits source-code/GD/product-link files.
- `npm.cmd run validate:framework-learning` — expected pass with no pending
  entries.
- Logic-only regression suite — expected 137/137.

## Known limitations

- Direct build from the live editor workspace can hit a locked `temp/logs` file;
  the verified handoff uses an isolated copy of the exact source commit and
  Cocos Creator 3.8.8 CLI `--project` build. The resulting artifact is
  `build/web-mobile-corrective-final` (167 files, official exit code 36).
- No screenshot or visual verdict is recorded by QC, per the approved
  logic-only policy. Developer visual confirmation is still required.
- The five optional static-label `@property` references in Gearbox remain
  editor-serialized null; the scene's authored labels are UTF-8 and the runtime
  flow does not use forbidden scene-tree lookup.
- The embedded Gearbox `BaseRuntime` feedback references were repaired in
  `94d0132`; Preview interaction must be rerun to confirm the result panel path.

## Commits and next gate

- Base corrective: `02a3ea2` (`fix(base): align gameplay projection with supplied reference`).
- Gearbox corrective: `b6453d3` (`fix(gearbox): align selector visuals with supplied reference`).
- Runtime resource wiring: `94d0132` (`fix(runtime): wire feedback art in gearbox base scene`).
- Runtime/build verification docs: `b646cea` plus the final build verification commit.
- This review guide and verification record are committed in the final docs
  snapshot commit. The next action is developer visual review and fresh Web
  build; no new stage gate is claimed here.
