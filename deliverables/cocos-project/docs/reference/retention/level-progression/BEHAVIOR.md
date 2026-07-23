# Level progression behavior

Classification: independent simple retention feature. This document separates
developer-authoritative project semantics from original compiled-build
compatibility evidence.

## Current project semantic boundary — 2026-07-21

The feature owns its private campaign/progression facts. Through the separately
approved typed progression capability, it must be able to supply the semantic
information Gearbox Preparation needs to present a configured selection as:

| Semantic state | Developer evidence | Player-visible consequence |
| --- | --- | --- |
| locked | `USER-SELECTOR-STATE-001`, Level 7 | `Chưa mở khóa`; challenge disabled; no Base start |
| current/playable | `USER-SELECTOR-STATE-002`, Level 6 | challenge enabled; Base may start after Preparation rechecks |
| completed/replayable | `USER-SELECTOR-STATE-003`, Level 1 | `Đã vượt ải`; challenge enabled for replay |

The semantic labels above freeze presentation meaning, not a TypeScript enum,
public view shape, private cursor representation, unlock algorithm, save
slot/version, serialized schema, or migration policy. Those exact contracts
remain owned by the routed Neutral and retention tasks.

Only exact configured project indices `0..9` may be classified. Missing or
invalid catalog entries fail closed; progression may not manufacture them with
modulo, clamp, projection, screenshot data, previous output, or defaults.

Browsing changes Preparation's ephemeral selected level; it does not mutate
private progression facts. After contracts are frozen, Gearbox Post may submit a
factual passed run through a typed progression command. Failed and cancelled
runs do not advance progress. Base never reads or mutates this state.

The new selector evidence does not prove storage durability. Whether and how
the facts persist, including storage schema, slot/version, save order, recovery,
and migration, remains a separate Project/implementation decision.

## Original compiled-build compatibility evidence

The source build stores one scalar highest-unlocked zero-based index under
local-storage key `C_Screw`. Startup uses `parseInt(value) || 0`:

- absent, empty/nonnumeric text, NaN, and parsed zero resolve to 0;
- a negative integer remains negative;
- a numeric prefix such as `"12abc"` becomes 12;
- the value is stored as decimal text with no object envelope.

Its arrows browse indices `0..50`, but initialization is not clamped; clearing
index 50 can store 51 and statically expose display level 52. These are
original-build facts only. They do not authorize the project's storage shape,
legacy parser behavior, out-of-catalog levels, or migration policy.

Original source milestones `C_CustomsReward` at 5, 10, 20, 30, 40, and 60
remain catalogued static evidence only; no reachable claim UI or persistent
claim state was established.

## `X2` limitation

All three new selector screenshots visibly include the first-clear `X2` panel,
including locked Level 7 and completed/replayable Level 1. This proves a
presentation element, not reward eligibility, currency, grant amount, wallet,
transaction, save, or migration behavior. Progression owns no economy by
inference.

## Evidence status and gaps

The original runtime observes a fresh selector, an in-session next-level
unlock, replay without the first-clear result panel, and failure/exit routes
without visible advance. Storage was not inspected, so reload persistence,
malformed parsing, and event/save order remain unobserved. The new evidence
adds the three developer-defined selector states, but still does not supply a
storage trace, mutation trace, exact capability shape, or persistence test.
