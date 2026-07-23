# Layer Lab Standard

Use this standard for Base Layer, Gearbox, retention-feature and integration labs.

## Ownership and team isolation

- Give every layer or feature its own dockable editor panel, runtime lab adapter, fixtures and docs.
- Keep feature-specific panel code inside a feature-owned extension package; do not require a central registry or shared form file.
- Keep shared lab infrastructure small, frozen and free of feature fields or business rules.
- Let two developers work on different feature code, panel code, fixtures and docs without touching the same files.

## One-shot execution

- Edit data before execution, validate it, create an immutable request, then run.
- `Preview in Editor` may be used for fast development interaction, but it is not final Chrome visual evidence.
- In `chrome-visual`, ask Cocos to start Browser Preview, query the current URL/port and open it in Google Chrome. Never construct or hard-code a preview URL.
- In approved `logic-only`, exercise the same production API/Lab route through deterministic logic, runtime and build/boot evidence. Do not perform interactive visual browser inspection or capture screenshots as QC evidence; automated headless browser execution is allowed only for objective boot/runtime logs or machine-readable traces.
- Expose an explicit Stop control for editor-native preview. A gameplay run reaching terminal output does not stop Play mode automatically because the developer may still need to inspect results.
- Do not require live panel-to-runtime synchronization unless a later approved use case needs it.
- Do not mutate live private state from the panel.
- Call the same production APIs, loaders, migrations, commands, queries, presenters and UI used by the game.

## Data and validation

- Let the panel perform only basic UX validation such as required fields, JSON shape, finite numbers and exported enum values.
- Let the owning layer perform authoritative validation with its production validator/loader.
- For retention features, seed owned state only before initialization. After initialization, use production commands and queries.
- Test malformed or old serialized data through a separate raw-save/migration scenario, never by injecting it into live state.

## Profiles and persistence

- Run feature and integration labs against a namespaced Lab Profile using the production schema and persistence flow.
- Never let Lab Profile writes affect the Production Profile.
- Persist lab data when persistence, reload, retry or idempotency is under test; offer reset/delete for the lab namespace.
- Exclude generated requests, lab profiles, lab scenes and lab extensions from release data or release entry points.

## Dependencies and UI

- Build a minimal lab composition root instead of running the full game bootstrap/loading flow.
- Use the real feature, owned state, presenter and UI under test.
- Stop isolated-lab dependency expansion at typed contract boundaries.
- Inject configurable fakes for required cross-feature queries/commands, recorders for navigation/events/analytics, and no-op implementations only for genuinely optional services.
- Record cross-feature navigation in isolated labs; use a paired integration lab when the destination feature must open for real.
- Resolve dependencies once at composition time; do not query a service locator repeatedly.

## Required modes

1. Isolated layer/feature lab: real unit under test and UI, Lab Profile, dependency fakes.
2. Paired integration lab: selected real features, all using the same Lab Profile scope.
3. Full-game Lab Profile: use only after independent feature gates pass.

## Evidence

- Make scenarios versioned and reproducible.
- Show input/profile, dependency presets, action, typed result, before/after state, committed events and persistence result as applicable.
- For Base Layer, show immutable `RunInput`, factual `RunOutput`, seed, replay checksum and performance facts.
- Keep production-profile editing in a separate explicit development tool with backup/restore; never make it the default feature-lab workflow.
