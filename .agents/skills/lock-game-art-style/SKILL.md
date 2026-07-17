---
name: lock-game-art-style
description: Derive a project-owned style-contract.md/json from approved visual references, generate four cross-category proof images, and assemble a Cocos StyleLab for approval. Use before any game-art generation, when references or art direction change, or when auditing style drift.
---

# Lock Game Art Style

Create a provider-neutral style contract that later art skills can reproduce and verify. Never write a provider/model name into the visual language.

## Inputs

- Three to ten readable reference images and a rights declaration for each (`owned`, `licensed`, `public-domain`, or `reference-only`).
- Platform, gameplay camera, target aspect ratios, minimum readability scale, and technical constraints.
- Project root containing `schemas/game-art` and `tools/game-art`.

Stop if rights are absent, references conflict without a declared priority, or fewer than three useful references are available. Do not edit source references.

## Workflow

1. Inspect every reference at full resolution. Record only observable attributes: medium, shapes, line treatment, color, lighting, texture, composition, and UI language. Separate stable rules from subject matter.
2. Draft one semantic JSON object matching `style-contract.schema.json`, without `contractHash`. Make the prompt block concrete, provider-neutral, and reusable across characters, props, UI, and backgrounds.
3. Run:

   ```powershell
   node tools/game-art/cli.mjs lock-style --project <project> --input <observations.json>
   ```

   This is the only supported way to write `.game-art/style/style-contract.json` and `.md`; it gives both the same semantic source and stable hash.
4. Create four `style-probe` jobs: character bust, gameplay prop, UI element, and background crop. Keep the style block identical. Use the requested provider; when comparing built-in imagegen and LiteLLM, keep the prompt, dimensions, alpha requirement, and output brief identical and record both providers separately.
5. Record each output under `.game-art/jobs/<job-id>` with provider/model, prompt hash, style hash, timing, and QA state. Never record credentials.
6. Create a `style-probe` Lab plan with the four imported SpriteFrame UUIDs and run it only after `/health` confirms the intended project:

   ```powershell
   node tools/game-art/cli.mjs create-lab-plan --kind style-probe --input <lab-input.json> --out <lab-plan.json>
   node tools/game-art/cli.mjs run-lab --plan <lab-plan.json> --token-file <project>/temp/cocos-skills/access-token
   ```
7. Review at gameplay scale on light and dark backdrops. Record approve/reject per probe in `.game-art/reports/style-proof.json`. Do not silently mutate the contract after approval; create a new hash and rerun all probes.

## Acceptance

- JSON validates and its hash recomputes exactly.
- Markdown and JSON express the same style rules.
- All four categories share palette, shape, line, lighting, and texture language.
- StyleLab saves/reloads without broken SpriteFrames or console errors.
- Human approval remains `pending` until explicitly recorded.

## Test

```powershell
node .agents/skills/lock-game-art-style/scripts/smoke.mjs
```
