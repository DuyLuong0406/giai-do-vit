# Giải Đố Vít — Base Layer mechanics

Define approved gameplay mechanics with stable IDs such as `MEC-001`.

For each mechanic record its player-visible purpose, trigger/input, preconditions, authoritative state transition, formulas, timing/collision/randomness rules, factual result, reference IDs and acceptance IDs. Mark deliberate differences from the reference explicitly.

For every movement mechanic also record named states, ordered route/waypoints, axis constraints, coordinate space/transforms, speed or duration, interpolation/easing, collision response, and sprite orientation/frame/scale/pivot behavior for each route leg. Exact-clone movement cannot be approved from an inferred straight-line tween.

## Mechanic catalog

| Mechanic ID | Purpose | Inputs/preconditions | State transition/formula | Result | Reference IDs | Acceptance IDs |
| --- | --- | --- | --- | --- | --- | --- |
