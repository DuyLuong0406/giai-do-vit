# Plate transparency round 01 objective runtime

| Field | Value |
| --- | --- |
| Scenario | `F13A-PLATE-ALPHA-001` |
| Artifact | isolated `feedback13a-qc/web-mobile` |
| URL | `http://127.0.0.1:4194/` |
| Viewport | `720x1280`, reset after test |
| Evidence mode | `logic-only` |
| Result | **PASS** |

## Cocos identity and diagnostics

Cocos Skills `/health` reported:

- project: `giai-do-vit`;
- Creator: `3.8.8`;
- instance: `giaidovit_A4005F85`;
- server: healthy.

Authenticated `debug_get_errors(limit=500)` returned 0 before and after the
runtime exercise.

## Objective browser trace

The exact fresh artifact emitted:

1. `[GIAI_DO_VIT_BASE_LAB_READY]`;
2. Gearbox `READY` on playable Level 6;
3. first immutable `BASE_ENTER` for Level 6;
4. typed confirmed cancellation with Base cleanup
   `settled-idempotent`, followed by Gearbox `CANCELLED`;
5. a complete selector sweep whose `SELECTION` markers covered indices 0
   through 9 exactly, including completed Levels 1-5, playable Level 6 and
   locked Levels 7-10;
6. a locked Challenge click at Level 10 that emitted no challenge or
   `BASE_ENTER` marker;
7. a second immutable Level 6 `BASE_ENTER`, followed by more than 12 seconds
   of active runtime.

The browser console contained 0 warning/error entries after the sweep, repeat
entry and active runtime interval. The repeated Box2D transform/contact failure
from the earlier Feedback 1.3 round did not recur.

Exact alpha is not inferred from pixels. It is pinned by the focused production
source contract and by the independently built compiled assignment recorded in
`OBJECTIVE-BUILD.md`; this runtime bucket proves that the same built production
path boots, selects all 10 config entries, mounts Base repeatedly and remains
error-free.

No screenshot was captured and no visual, game-feel or balancing PASS is
claimed.
