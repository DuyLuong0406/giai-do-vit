# Platform integration checklist

## Boundary

- Vendor package location and version are recorded.
- Stable project contract is narrower than the vendor API.
- Composition root is the only wiring location.

## Lifecycle

- Init, foreground/background, pause/resume and disposal are handled.
- Repeated calls and concurrent calls have defined behaviour.
- Platform-unavailable behaviour is explicit.

## Testing

- Fake bridge covers success, cancel, timeout/error and retry.
- Rewarded ads grant only after completed outcome.
- Storage failure does not corrupt in-memory owner state.
- Audio/VFX resources are released or pooled appropriately.

