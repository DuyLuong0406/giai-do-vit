# UI element inventory contract

The inventory is the pre-generation source of truth for one referenced screen. Its purpose is to let a developer verify what the agent saw before time or money is spent on art generation and before Cocos is mutated.

## Required artifacts

Store one review package per screen:

```text
.game-art/ui/<screen-id>/
|-- ui-element-inventory.json
|-- review/
|   |-- UI-ELEMENT-REPORT.md
|   |-- reference.png
|   |-- ui-element-contact-sheet.png
|   |-- element-crops/<element-id>.png
|   `-- ignored-crops/<region-id>.png
`-- layout-spec.json                 # forbidden until inventory approval
```

Validate `ui-element-inventory.json` with `schemas/game-art/ui-element-inventory.schema.json`. Generate its visual review package with:

```powershell
python .agents/skills/generate-game-ui-art/scripts/build-element-report.py `
  --inventory <project>/.game-art/ui/<screen-id>/ui-element-inventory.json `
  --output-dir <project>/.game-art/ui/<screen-id>/review
```

The reference path is resolved relative to the inventory file. Each `illustration` is a report-relative path and must use the deterministic filename required by the schema.

## Decomposition rules

- Inventory every visible element instance, not only broad sections. Include frames, backgrounds, character art, equipment slots, slot contents, state overlays, notification dots, labels, icons, stars, progress bars, special controls, navigation tabs, and decorations.
- A reusable component and its instances are different concepts. Give instances unique element IDs and group them through `componentId`.
- Use a separate element for every visibly distinct state present in the reference, such as empty, occupied, locked, selected, disabled, pressed, checked, and notification. Do not hide state differences inside one generic crop.
- Use the tight visible bounds in `sourceRect`. Parent panels may overlap child rectangles; this is expected.
- Keep runtime text, numbers, timers, currencies, and user data separate from generated bitmap art through `contentPolicy`.
- Record ambiguity instead of guessing. Set `status: needs-clarification`, add a question, and keep the review unapproved.
- An ignored region is allowed only when it is intentionally outside implementation scope and has a crop plus a concrete reason.

## Coverage rule

Split the whole reference into high-level, possibly overlapping `coverage.zones`. Every zone must map to at least one element or ignored region, every element/ignored region must appear in a zone, and the rectangular union must meet `coverage.minimumRatio` (at least 90%; use 100% for a full screenshot). Coverage does not replace element crops; it catches entire areas the agent failed to inspect.

## Approval integrity

The report prints a semantic content hash computed from the inventory with `review` removed. To approve:

1. The developer reviews the source, contact sheet, every element crop, hierarchy, state, runtime/generated split, interaction, responsive intent, and all omissions.
2. Resolve all items below 0.8 confidence, all `needs-clarification` statuses, and every open question.
3. Set `review.status` to `approved`, copy the report hash to `review.contentHash`, and set `approvedBy` plus `approvedAt`.
4. Re-run the builder with `--require-approved`.

Any semantic inventory edit changes the computed hash and invalidates approval. A generation job, `layout-spec.json`, Resource Report with a PASS verdict, or Cocos mutation must not start while this command fails.

## Downstream traceability

Use `layout-spec.json` schema version 2. Its `inventory.path`, `inventory.contentHash`, and `inventory.approvalStatus` must match the approved inventory. Every layout element must carry a unique `inventoryElementId`. A bitmap entry in `RESOURCE-REPORT.md` must list the element IDs it serves; runtime-only elements must be listed as runtime resources rather than silently omitted.

When one approved inventory element is implemented by multiple Cocos children (for example, button background plus runtime label), the layout element owns the inventory ID and documents its runtime children. Do not assign the same inventory ID to unrelated layout elements.
