# Retention feature checklist

## Design

- Player purpose and time horizon are explicit.
- Entry, progression, claim/reset and expiry rules are defined.
- Feature can be disabled without breaking Base Layer.

## Data

- Owner, state schema and config schema are documented.
- Save slot has a stable ID, version and migration policy.
- Server-authoritative candidates are marked even while storage is local.

## Communication

- Queries have no side effects.
- Commands return typed success/error results.
- Events describe committed facts and are non-critical.
- Required and optional capabilities are distinguished.

## UI and tests

- Domain works without UI.
- UI reacts to typed views/results.
- Tests cover retries, duplicate claims, invalid config, missing optional services and persistence.

