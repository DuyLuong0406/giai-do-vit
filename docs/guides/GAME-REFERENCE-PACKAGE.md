# Game Reference Package v1

Use this contract when another team supplies a game, prototype, design package or set of product references for Cocos implementation. The provider exports raw evidence; the game team validates it and derives project-owned layer documentation. Neither side should infer missing files from folder names alone.

## Required package boundary

```text
game-reference-package/
├── manifest.yaml                 required; machine-readable inventory
├── README.md                     required; package purpose and usage notes
├── source/                       optional reference source code
│   ├── web/
│   ├── cocos/
│   ├── unity/
│   └── native/
├── docs/                         optional authored documents
│   ├── GD.md
│   ├── USER-FLOW.md
│   ├── ART-VISUAL.md
│   ├── DATA.md
│   └── TECH.md
├── media/                        optional visual evidence
│   ├── INDEX.md
│   ├── screenshots/
│   ├── videos/
│   └── wireframes/
├── assets/                       optional supplied production/source assets
│   ├── INDEX.md
│   ├── art-source/
│   ├── exports/
│   ├── audio/
│   └── fonts/
├── links/
│   └── REFERENCES.md             optional product/reference links and intent
└── rights/
    └── USAGE.md                  required rights and copying/AI-use declaration
```

Do not create empty optional files or directories. Declare missing inputs in `manifest.yaml`. Do not include `.git`, `node_modules`, Cocos `library`/`temp`/`local`, build caches, `.env`, API keys, access tokens, credentials or private keys.

## Manifest contract

Validate the manifest against [`schemas/game-reference-package.schema.json`](../../schemas/game-reference-package.schema.json). Every package must declare these five categories even when missing:

- `source-code`
- `game-design`
- `user-flow`
- `art-visual`
- `product-link`

Every provided or partial artifact declares:

- `locationType`: `path` or `url`;
- `location`: package-relative path or HTTP(S) URL;
- `completeness`: `complete`, `partial` or `unknown`;
- `authority`: whether it represents intended design, current implementation, behavior, visual reference or inspiration;
- `usage`: whether production use, porting, reference/research only, or unknown is allowed.

Example:

```yaml
schemaVersion: 1

package:
  id: fruit-slice-reference
  title: Fruit Slice Reference
  version: 1.0.0
  providedBy: internal-design-team
  providedAt: 2026-07-13

artifacts:
  - id: web-prototype
    category: source-code
    status: provided
    locationType: path
    location: source/web
    completeness: complete
    authority: current-implementation
    usage: porting-approved
    platform: web
    entryPoint: index.html
    runCommand: npm run dev

  - id: intended-game-design
    category: game-design
    status: provided
    locationType: path
    location: docs/GD.md
    completeness: partial
    authority: intended-design
    usage: porting-approved

  - id: intended-user-flow
    category: user-flow
    status: provided
    locationType: path
    location: docs/USER-FLOW.md
    completeness: complete
    authority: intended-design
    usage: porting-approved

  - id: visual-definition
    category: art-visual
    status: missing

  - id: comparison-products
    category: product-link
    status: provided
    locationType: url
    location: https://example.com/reference
    completeness: partial
    authority: inspiration-only
    usage: research-only

rights:
  declarationPath: rights/USAGE.md
  defaultUsage: reference-only
```

Artifact IDs are unique stable identifiers. A source-code artifact also declares its platform and an entry point relative to its artifact directory. The validator never executes `runCommand`; the intake agent inspects source and instructions before deciding whether execution is safe and useful.

## Provider content requirements

### Source code

Include a source `README.md` covering runtime/tool versions, install/run commands, entry point, implemented and mocked scope, known defects, and assets or modules that must not be ported. Include a lock file when the ecosystem supports one. Exclude dependencies and generated caches.

### Game design and user flow

Describe intended behavior separately from current implementation. User flow should cover screen entry/exit, happy path, close/back behavior, navigation, eligibility, loading, empty, error and unavailable states.

### Art and visual

State art direction, view/camera, layout rules, typography/color language, UI states, required element/sprite states, animation/VFX expectations, approved assets and known gaps. Mark inspiration separately from production-approved art.

### Media, assets and links

Use `INDEX.md` to map files to screens/features and state why each matters. For every product link, state the exact behavior, flow or visual quality being referenced and what must not be copied.

### Rights

`rights/USAGE.md` must state ownership and permitted use for source code, art, screenshots, video, audio, fonts and image-generation input. `unknown` is valid for intake but blocks copying or production use until resolved.

## Validation outcomes

Run from the foundation or a generated game:

```bash
npm run validate:reference-package -- --package /absolute/path/game-reference-package
```

- `valid`: contract and declared artifacts are complete enough for intake.
- `valid-with-gaps`: the package is structurally safe, but declared content is missing, partial, unknown or needs a decision.
- `invalid`: schema, paths, required declarations, rights, package hygiene or secret checks failed.

Both provider and game team should run the same validator. The receiving team keeps the package unchanged at `inputs/game-reference/`; derived interpretation belongs in `docs/reference/`, and approved project visual/design work belongs in `design/` or the owning layer docs.

## Source and playable-build analysis outputs

Stage 0 creates `docs/reference/REFERENCE-ANALYSIS.md` as the developer and AI handoff. It summarizes supplied data, the Base Layer, end-to-end flow, feature catalog, mechanic/balance coverage, uncertainty and candidate framework examples for later stages.

When authored documents/data exist, stated mechanics and values retain document authority and stable heading/key/table anchors. When source code exists, mechanics and balance values use stable file/symbol/key evidence anchors. When only a playable or built project exists, controlled runtime experiments record setup, samples, units, tolerances and confidence. Measured, statistically estimated and inferred values must never be labeled source-exact.

Detailed observations live in layer-scoped reference files. Approved clone behavior lives separately in `docs/base-layer/MECHANICS.md`, `docs/base-layer/BALANCING.md` or the owning retention feature folder.

## Minimal and complete packages

A minimal package may provide only an intended GD while explicitly marking source code, user flow, art/visual and product links missing. It returns `valid-with-gaps` and requires a readiness decision before implementation.

A complete package supplies all five basic categories, clear authority/usage, source run instructions, screen/visual evidence and rights. Additional data, technical, playable-build and asset artifacts may be declared without changing the schema.
