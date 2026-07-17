# Shared and platform services

## Shared contracts

The game kit defines stable contracts for:

- logging;
- clock and ID generation;
- storage;
- ads;
- audio;
- VFX;
- haptics.

All are registered during bootstrap and injected into consumers. Optional presentation services have Null implementations so features remain testable.

## Ads

`AdsService` knows how to ask a platform to show an ad. It does not decide:

- when an ad appears;
- which screen owns the placement;
- what reward is offered;
- whether the player is eligible.

Those are game-design and feature decisions. Placement names are branded configuration values. The platform package supplied later should implement `PlatformAdsBridge` and be wrapped by `BridgeAdsService`.

Rewarded ads return `completed`, `skipped` or `unavailable`. Grant rewards only after `completed`, through `RewardGrantService` with an idempotency key.

## Audio, VFX and haptics

These are presentation feedback services shared across games. Domain features request exported cues but do not load Cocos assets directly. The game owns cue-to-asset mapping and pooling.

## Storage

Development and tests use `MemoryStorageService`. Web or platform SDKs implement `StringStorageBridge`; `BridgeStorageService` exposes the stable contract to `SaveCoordinator`.

## Package integration rule

When a third-party Cocos package arrives:

1. Keep vendor code in its own directory.
2. Write a small adapter implementing an existing game-kit contract.
3. Register the adapter in `createGameRuntime.ts`.
4. Test failure/unavailable paths with a fake bridge.
5. Do not leak vendor types into gameplay or retention modules.

