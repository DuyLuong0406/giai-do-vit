# Architecture overview

## Goal

Ship small-to-midcore TikTok/Douyin games quickly while keeping code readable for human debugging and safe for AI implementation.

## Repository topology

```text
cocos-foundation/
├── packages/game-kit/          reusable pure TypeScript snapshot
├── templates/cocos-game/       independent Cocos Creator project seed
├── templates/game-reference-package/ provider input skeleton
├── schemas/                    versioned external input contracts
├── tools/                      create and explicit upgrade scripts
├── examples/vertical-slice/    executable integration proof
├── docs/                       design and technical references
└── .agents/skills/             repeatable AI workflows

cocos-games/
├── game-a/                     own .git, docs, assets and game-kit copy
└── game-b/                     own .git, docs, assets and game-kit copy
```

Real products do not live in `examples`. `examples` verifies architecture only.

## Reference intake boundary

```mermaid
flowchart LR
    P["Provider input: source, build, docs, media or links"] --> V["Normalization plus schema and safety validation"]
    V --> R["Immutable inputs/game-reference"]
    R --> N["Reference report plus layer-scoped evidence"]
    N --> A["Approved owning mechanics, balancing and layer docs"]
    A --> I["Implementation"]
```

The provider package declares source code, intended design, user flow, art/visual evidence, product links, authority, completeness and permitted usage. Raw evidence is never rewritten or silently treated as project design. Stage 0 records gaps, conflicts, retention complexity and presentation readiness before code starts. `docs/reference/REFERENCE-ANALYSIS.md` gives developers and later AI agents a reading map across the Base Layer, complete flow, features, observed mechanics, balancing evidence and relevant framework examples.

## Runtime layers

```mermaid
flowchart LR
    UI["Cocos UI / Presenters"] --> G["Gearbox"]
    G --> PRE["Preparation Phase"]
    PRE --> BASE["Base Layer"]
    BASE --> POST["Post Phase"]
    POST --> C["Typed capabilities"]
    C --> R1["Retention A"]
    C --> R2["Retention B"]
    R1 --> D1["Private data A"]
    R2 --> D2["Private data B"]
    POST --> SAVE["SaveCoordinator"]
```

## Dependency rule

Callers depend on neutral contracts, not concrete features. A composition root creates implementations, registers them, resolves each dependency once and injects it. The registry is sealed before gameplay starts.

## Portability rule

The game kit has no dependency on a particular game. A generated game owns:

- gameplay implementation;
- feature configuration;
- Cocos scenes and prefabs;
- UI and art;
- platform adapters;
- complete documentation and local skills;
- a local framework example snapshot and catalog for implementation guidance;
- a copied game-kit snapshot.

No symlink, submodule or runtime path points back to this foundation.

Generated games also have no write authority over this repository. A game-originated framework gap is recorded in the game, explicitly approved by a developer, then implemented in a separate framework workspace on a dedicated `codex/*` branch. Verified work is pushed and delivered through a merge request into `main`; games consume only a later merged/versioned snapshot.

## AI work control plane

Layer implementation and long-running AI context follow the [Layer Agent, Task and Context Model](layer-agent-context-model.md). It provides one writer per layer, deterministic context rehydration, request-only cross-layer changes and corrective tasks without rewriting completed history. This control plane protects the runtime ownership rules above; it is not a new runtime layer.

Independent QC is a control-plane layer, not a runtime dependency. The quality-control agent owns targets, resource reports, Chrome evidence, comparisons and findings under `docs/quality`; it never edits producer output. Player-visible tasks cannot activate before resource preflight or complete before QC `PASS`. The baseline ends after Gate 5 with a Cocos project folder and standalone web zip.

Every game also maintains the [Project-to-framework learning loop](project-framework-learning-loop.md). Its project-owned report accumulates evidence-backed improvements throughout delivery, receives explicit framework dispositions and a final action checklist, and routes accepted shared changes through the separate developer-approved framework-change workflow.
