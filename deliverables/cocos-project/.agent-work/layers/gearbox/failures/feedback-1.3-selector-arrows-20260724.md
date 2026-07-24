# Feedback 1.3 selector-arrow failure evidence

- Finding: `F13-SEL-Z-001`.
- Affected history: completed task `corrective-feedback-1-2-gearbox`; its prior
  failure evidence is
  `.agent-work/layers/gearbox/failures/visual-review-selector-menu-20260724-feedback-1.2.md`.
- Exact cause: `NextLevelButton` and `PreviousLevelButton` are children of
  `SelectorShell`, while the opaque `SelectorPreview` is a later sibling of
  that shell. Cocos UI renders by hierarchy/sibling traversal, so arrow-local
  z values cannot lift them above the later preview subtree; the preview covers
  most of each arrow and leaves only the outer tips visible.
- Corrective boundary: the same stable `gearbox-agent` must preserve arrow
  position/direction and move their render ownership/order above
  `SelectorPreview`, then add a source-contract regression test. Base,
  progression, gameplay and reward contracts are unchanged.
- Lifecycle: preserve and invalidate the historical completed task, then link a
  new corrective Gearbox task to this evidence and the affected task.
- QC boundary: project policy remains `logic-only`; independent QC may verify
  hierarchy, ordering, runtime and build facts, but this evidence makes no
  screenshot, visual-fidelity or visual-PASS claim.
