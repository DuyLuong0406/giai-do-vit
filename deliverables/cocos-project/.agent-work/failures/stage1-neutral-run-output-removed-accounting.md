# Stage 1 neutral RunOutput removed-accounting failure

- Failure ID: `S1-NC-RUN-004-REMOVED-ACCOUNTING`
- Detected: 2026-07-17 (Asia/Bangkok)
- Detector: independent read-only Stage 1 coherence audit
- Status: confirmed
- Owner: `neutral-contracts-agent`
- Affected acceptance: `NC-RUN-004`; downstream Base and Gearbox contract evidence requires revalidation

## Reproduction

`validateScrewPuzzleRunOutput()` currently accepts this impossible terminal failure:

```ts
{
  outcome: { kind: 'failed', reason: 'temporary-tray-full' },
  resolvedLayoutId: 'Customs1',
  totalScrewCount: 15,
  removedScrewCount: 5,
  completedTargetBoxCount: 3,
  remainingByColor: { yellow: 3, green: 3, pink: 0, orange: 0, brown: 0 },
  temporaryTrayCommittedCount: 5,
  outstandingReservationCount: 0,
  activeTransferCount: 0
}
```

The existing validator relates `completedTargetBoxCount` to remaining colors and checks only `removedScrewCount >= temporaryTrayCommittedCount` on failure. Three completed boxes account for nine screws removed from authored plates, and five committed tray slots account for five additional screws. The factual removed count must therefore be at least fourteen, before considering screws committed in partially filled target boxes.

## Required correction

1. Add the terminal accounting invariant:

   `removedScrewCount >= completedTargetBoxCount * 3 + temporaryTrayCommittedCount`

2. Return a stable `removed-accounting` invariant error when it fails.
3. Add an executable regression test that rejects the payload above while retaining valid pass/fail fixtures.
4. Update the neutral contract document and receipt to state the invariant.
5. Revalidate every completed downstream task that consumed the invalidated neutral output contract, and freshly hydrate the active Gearbox task before it resumes.

This is a game-local contract correction. It does not authorize or require a shared `cocos-framework` change.
