---
name: generate-game-ui-art
description: Extract and visually report every element in a game UI reference, gate developer approval, then generate style-locked assets and reconstruct the responsive screen as Cocos nodes/prefabs with UILayoutLab evidence. Use for HUDs, menus, dialogs, shops, result screens, or screenshot-to-Cocos UI reconstruction.
---

# Generate Game UI Art

Generate separate reusable UI elements and a structural Cocos layout. Never generate one flattened screenshot and call it a screen implementation. Never generate assets or mutate Cocos before the developer approves the visual element inventory.

## Required input

- Approved style contract and one layout image/wireframe with rights declaration.
- Design resolution, target aspect ratios, safe areas, localization needs, interactions, dynamic values, and screen state.

## Workflow

1. Create `ui-element-inventory.json` using `ui-element-inventory.schema.json`. Identify the full semantic hierarchy: screen root, panels, repeated component instances, controls, icons, labels, progress, decoration, overlays, and every visible state variant. Separate generated bitmap art from runtime text/data.
2. Follow [the element inventory contract](references/element-inventory-contract.md). Run `build-element-report.py` to crop one illustration per element and produce `UI-ELEMENT-REPORT.md` plus a contact sheet. Use coverage zones and explicit ignored-region evidence so a whole screen area cannot disappear silently.
3. Stop for developer review. Resolve every question and low-confidence item. Re-run the report builder with `--require-approved`; do not create generation jobs, `layout-spec.json`, Resource Report PASS, or Cocos calls until approval and its content hash validate.
4. Write and validate schema-version-2 `layout-spec.json` using `layout-spec.schema.json`. Copy the approved inventory path/hash/status and map every layout element to a unique `inventoryElementId`. Give each element a parent, rect, anchor, asset ID, and nine-slice requirement where relevant.
5. Create `ui-art` jobs grouped by compatible element type. Generate transparent panels/icons/buttons separately with padding for slicing; do not bake labels, currencies, timers, or user data into images.
6. Normalize each output, define borders/pivots, import SpriteFrames, and record UUIDs. Give every shared asset one consistent border definition; create separate SpriteFrames when instances need different borders. Map each resource back to its inventory element IDs in `RESOURCE-REPORT.md`.
7. Build the Cocos hierarchy in `UILayoutLab` from the layout spec using UITransform, Widget/anchors, Sprite, Label, Button, and Layout components. For every `nineSlice`, call `texture_set_slice` on project-owned art and create the consuming Sprite/Button with `spriteType: sliced` and `sizeMode: custom`. Wire interactions only to declared callbacks.
8. Test at the design resolution, narrow/wide targets, safe-area variants, long localized strings, empty/max data, and disabled/pressed states.
9. Run the project quality-control loop. Compare the actual Cocos Browser Preview in Chrome against the approved reference and inventory; record structure, spacing, hierarchy, style, and state deviations explicitly. Do not hide them with a background screenshot.

## Acceptance

- `UI-ELEMENT-REPORT.md` embeds a source crop for every element, and its approved hash still matches `ui-element-inventory.json`.
- Coverage meets the declared threshold; every visible layout element is inventoried or explicitly ignored with evidence and a reason.
- Every approved inventory element maps to a named asset or runtime Cocos component through `inventoryElementId`.
- Text/data remains editable and layout is responsive.
- Nine-slice panels and button states do not deform.
- Serialized proof shows non-zero SpriteFrame borders and `cc.Sprite._type = 1` for every declared nine-slice element.
- Prefab/node hierarchy matches the layout spec and reloads without broken references.
- The quality report records Cocos Browser Preview evidence and a PASS verdict for the screen.

## Test

```powershell
node .agents/skills/generate-game-ui-art/scripts/smoke.mjs
```
