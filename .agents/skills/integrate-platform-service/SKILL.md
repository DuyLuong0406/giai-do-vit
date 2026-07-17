---
name: integrate-platform-service
description: Integrate a Cocos, TikTok/Douyin, ads, storage, audio, VFX, haptics, analytics, image-generation, or other vendor package behind a stable game-kit service contract. Use when adding or replacing a platform SDK, connecting a supplied Cocos package, or preventing vendor APIs from leaking into gameplay and retention modules.
---

# Integrate Platform Service

Keep vendor code at the edge and expose the smallest stable project contract.

## Workflow

1. Read `AGENTS.md`, `docs/TECH.md` and [references/integration-checklist.md](references/integration-checklist.md).
2. Inspect the actual package API and target-platform lifecycle.
3. Select an existing game-kit contract or define a neutral one if the capability is new.
4. Implement a thin bridge/adapter in the game project.
5. Map vendor errors and cancellation into typed project results.
6. Register the adapter in `createGameRuntime.ts` and inject it.
7. Keep a fake or Null implementation for tests and unsupported platforms.
8. Test success, cancellation, unavailable, repeated call and lifecycle recovery.
9. Document configuration and platform setup in `TECH.md` without exposing secrets.

## Guardrails

- Do not import vendor types into Base Layer or retention domain code.
- Do not make ads placement/timing decisions inside the SDK adapter.
- Do not silently convert platform failure into reward success.
- Do not store API keys or private credentials in the repository.
- Verify the package against Cocos Creator 3.8.8 before relying on it.

