# Giai Do Vit - KPI and technical targets

## Acceptance KPI

- 100% of documented observable checkpoints and acceptance IDs are represented by owner tests or current Chrome QC evidence at their stage.
- Zero deliberate mechanic, balance, route, art or media deviation without explicit developer approval.
- Every mapped supplied production resource is accounted for by a Resource Report before its visible slice starts.
- No unresolved critical/high QC finding at a gate or final handoff.

No DAU, monetization, ad or wallet KPI is approved for the baseline standalone clone.

## Runtime targets

- Portrait design resolution: 720 x 1280.
- Cocos target frame rate: 60 FPS. Formal device-specific frame pacing tolerance waits for an approved target-device profile; desktop Chrome evidence alone must not be presented as device certification.
- Determinism: identical valid `{ levelIndex, randomSeed }` under `mulberry32-v1` yields the same gameplay-random trace.
- Core selector and gameplay remain available when optional portal/handoff adapters are absent or fail.

## Package and resource targets

- Final artifacts are exactly the Cocos project folder and standalone web zip required by the handoff validator.
- No undeclared portal SDK/assets, generated replacement art, Cocos cache folders or secrets enter the deliverables.
- A numeric download-size ceiling is not evidenced by the reference package or developer brief. Record actual compressed/uncompressed/resource totals at Gate 5 and treat any future hard cap as separately approved scope rather than inventing one in Stage 1.
