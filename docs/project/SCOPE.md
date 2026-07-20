# Giai Do Vit - Project scope

## Gate 0 approval

The developer approved Gate 0 and opened Stage 1 on 2026-07-17 (Asia/Bangkok) with the exact message `Phê duyệt Gate 0, bắt đầu Stage 1`. The approval accepts the documented reference constraints, the feature classification, and the presentation modes below. Stage 0 is frozen at commit `9792254`.

## Product promise and fidelity

The product is an independent Cocos Creator 3.8.8 recreation of the supplied screw-puzzle web build. Its fidelity mode is `exact-observable-clone`:

- reproduce every documented observable mechanic, flow, state, layout, balance rule, screen and transition;
- preserve inferred compiled-build rules when they are the strongest available evidence and verify them in the target runtime;
- do not claim original-source identity because original authoring source and design documents were not supplied;
- treat audio mix, sub-frame input races, hidden storage states and engine-specific physics as explicit test obligations rather than invented facts;
- require explicit developer approval for any deliberate mechanic, visual, content or balance deviation.

The 20% creative-freedom project default applies only to non-functional polish where the reference is silent. It is not an acceptance tolerance and cannot change identity, geometry, timing, mechanics, balance or flow.

## In scope

- The complete standalone loading, level-selection, puzzle-run, result and return-to-selector flow documented by Stage 0.
- The eight supplied authored layout families and the reference-compatible level-index mapping, color triples, shuffle, covered-screw rejection, destination reservation, temporary tray, automatic drain, box completion/replacement, plate release, progress, pass, fail and confirmed-exit behavior.
- Replay, first-clear and level-unlock behavior through a dedicated `level-progression` retention feature.
- A one-time migration from the legacy `C_Screw` storage value into a game-owned versioned save slot.
- An optional first-clear platform handoff carrying the observed opaque value `2`; it is not a currency grant and does not establish wallet ownership.
- Development labs and deterministic automated scenarios that use the same typed production APIs.
- Independent QC of every player-visible slice in Cocos Browser Preview using Google Chrome at the approved scenario and viewport.
- Final baseline deliverables after Gate 5: `deliverables/cocos-project/` and `deliverables/web-standalone.zip`.

## Out of scope

- VNG/portal authentication, ranking, advertising, analytics, remote wallet/economy, portal loading overlays and undeclared portal assets.
- A concrete wallet, inventory or reward economy. The value `2` remains an optional external handoff payload only.
- New gameplay modes, levels, art, fonts, monetization, live operations, landscape redesign or content not established by the supplied evidence.
- Claims of hidden-state, authoring-source or engine-timing identity that cannot be observed or measured.
- A default Stage 6 or any platform deployment beyond the standalone web handoff.

## Platforms and constraints

- Authoring/runtime: Cocos Creator `3.8.8` using only this game's pinned snapshot.
- Baseline target: standalone web, portrait design resolution 720 x 1280, target 60 FPS.
- The game must remain playable without portal/vendor services.
- Base Layer must run without Gearbox or retention; each retention feature must run with mocks and no concrete Base Layer.
- Neutral typed contracts are the only cross-layer dependency surface.

## Art and media reuse policy

All mapped supplied production art, audio and font evidence is approved for reuse and must be reused unchanged for its mapped purpose. Preserve source canvas, trim, offset, slicing, cap-inset and audio identity. Do not generate replacement art. A missing or unusable required resource is a blocker or an explicitly approved deviation.

## Approved presentation modes

| Layer | Mode after Gate 0 | Constraint |
| --- | --- | --- |
| Base Layer | `visual-approved` | Board, motion, progress and terminal states must match reference evidence and pass QC. |
| Gearbox Preparation/Post | `visual-approved` | Selector, result and exit flows must match captured states and routes. |
| `level-progression` | `visual-approved` | Lock/unlock/replay presentation is visible; storage/migration edges are headless tests. |
| Portal/platform adapters | `headless` / optional | No portal implementation is part of the baseline. |
