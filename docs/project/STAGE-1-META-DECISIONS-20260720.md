# Giai Do Vit - Stage 1 meta-feature and legacy decisions

## Decision status and boundary

These decisions are **RECORDED FOR THE STAGE 1 CONTRACT BASELINE**. They close
the project-owned decision dependency requested by
`stage1-meta-feature-deferrals-20260720`; they do not approve Gate 1, open
Stage 2, authorize runtime code or create a playable Cocos scene.

The current Gate 1 candidate baseline contains only the exact finite catalog
`0..9` and the current Base, Neutral, two-phase Gearbox and
`level-progression` contracts. Each owning task still needs its own passing
evidence and the complete contract set still needs independent coherence audit
plus explicit developer Gate 1 approval.

Acceptance IDs owned here are:

- `PRJ-S1-META-DECISION-001` - finite contract-only Gate 1 scope;
- `PRJ-S1-META-DEFER-001` - target-visible meta-features explicitly deferred;
- `PRJ-S1-NEGATIVE-LEGACY-DEFER-001` - unsafe legacy input fails closed;
- `PRJ-FL-S1-META-001` - reusable learning is recorded without framework
  mutation authority.

## Finite progression decision

The public progression view is finite and contains only:

```ts
interface LevelProgressionView {
  readonly highestPlayableUnlockedLevelIndex: number; // always 0..9
  readonly campaignStatus: 'in-progress' | 'catalog-completed';
}
```

`progressionCursor` remains private, version-1 persisted compatibility state.
It is not a level ID, is not exposed in the public view and cannot manufacture
a catalog entry. Public projection is exact:

| Private raw cursor | Public playable index | Campaign status | Mutation caused by query/projection |
| ---: | ---: | --- | --- |
| `0..9` | same value | `in-progress` | none |
| `>=10`, if a safe integer | `9` | `catalog-completed` | none; preserve raw cursor |

First clear of configured indices `0..8` may advance only to `1..9`. First
clear of configured index `9` records catalog completion and creates no public
index `10`. Replays and stored idempotent receipts preserve the private cursor.
Exact duplicate/conflict ordering and save obligations remain owned by the
progression contract; this project decision does not implement them.

The save slot remains `giai-do-vit.level-progression` version `1`. No
progression runtime or persisted version-1 release has shipped in this project,
so declaring version `2` would invent a migration history.

## Legacy `C_Screw` decision

Compatibility parsing preserves the observed no-radix
`parseInt(value) || 0` boundary, then applies an explicit safety policy:

| Parsed case | Decision |
| --- | --- |
| missing, empty, nonnumeric or parsed zero | resolve raw cursor `0` |
| nonnegative safe integer, including `10`, `12`, `16` and `51` | preserve the exact raw cursor; publicly project `9` plus `catalog-completed` when raw is `>=10` |
| negative, unsafe integer or non-finite truthy parsed result | return typed `legacy-policy-deferred` |

`legacy-policy-deferred` is fail-closed. It must perform all of the following:

- install no owner state;
- write neither the version-1 slot nor the raw legacy key;
- delete or mutate no raw key;
- expose no ready progression capability;
- assign no reward, campaign, level or other product meaning to the value.

This is an explicit defer decision, not normalization to zero. A future policy
may open only through a separately approved project decision and an owned
progression/persistence contract with migration, zero-side-effect rejection and
user-data preservation tests.

## Deferred fidelity obligations

The following concerns stay in the product fidelity backlog, but none is active
in the Gate 1 baseline and no placeholder behavior may simulate it:

| Deferred concern | Future owner/layer | Condition required to open |
| --- | --- | --- |
| Economy, `+50`, wallet and coin balance | independent economy retention owner plus Gearbox Post contract/presentation | explicit developer-approved reward/economy rules, private state and idempotent command/persistence contract; player-visible target and Resource Report before implementation |
| Energy/lives | independent energy retention owner | approved consume/recovery/time-source/persistence rules and typed capability; player-visible target/resource preflight |
| Shop and purchases | independent shop retention/presentation owner | approved catalog, price, purchase, grant/failure and persistence contract; target/resource preflight |
| Hard-level badge | progression metadata owner plus presentation owner | approved authored difficulty source and display rules; never infer from Base performance or screenshots |
| `Epic!`, emoji and rays | Gearbox Post presentation owner | approved result flow, copy, timing, resources and QC target; no reward meaning inferred |
| Map nodes, locks and `PLAY` | progression query, Gearbox Preparation and map-presentation owners | approved map/selection flow bound to exact catalog availability; resources and responsive/QC target |
| First-clear handoff | Neutral contract owner plus progression and Gearbox integration owners | explicit approval of payload, command/idempotency and routing semantics followed by focused cross-owner tests |

`assets/app/contracts/first-clear-handoff.ts` is dormant historical provenance.
It is not injected, resolved or called by the finite baseline. The current
progression contract may still distinguish first clear, completion and replay;
that fact does not activate the dormant cross-layer handoff.

Future activation must preserve the supplied reference/target evidence and the
100% observable-fidelity obligation. Deferral means "not yet specified or
implemented", not permission to drop the concern from later review.

## No authorization expansion

This decision creates no runtime behavior, mock product behavior, Cocos node,
save migration, QC PASS or framework request. The shared framework and pinned
game-kit remain unchanged. Gate 1 is the next unopened gate; Stage 2 and all
runtime/player-visible work stay closed.
