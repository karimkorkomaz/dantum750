// Where things happen along the scroll (Goku owns this module). Units are SCREENS (1 = one visible
// viewport height, 100svh). Scroll never scrubs motion: crossing a mark only sets a TARGET, and the
// director (director.ts) walks toward it on the clock.

// Tuned (Goku). Reading the map top to bottom, in screens:
//   0.00-0.45  sheet 1 (the entrance plays here; the copy is readable from first paint)
//   0.45       turn to the drawing (2.4 s), then the scale step (0.3 s)
//   0.90-2.16  eight teardown steps, one per 0.18 screen (3 cap quarter-turns, 5 lifts)
//   2.16-2.60  exploded hold: all six callouts up; long enough to read, short enough not to drag
//   2.60       rewind + turn to finishes (about 3.75 s: 8 rewound steps, scale back, turn)
//   2.60-3.40  sheet 3 pinned; then the stage releases with only the footer below it
// Was 5.2 screens with an 0.65 exploded hold and 1.2 on sheet 3; 4.4 keeps every beat and drops
// the dead scrolling.
export const TRACK_SCREENS = 4.4 // height of the pinned track; scrollable distance = TRACK_SCREENS - 1

export const TURN_TO_DRAWING_AT = 0.45 // sheet 1 -> 2 (blue laid over paper)
export const STEPS_FROM = 0.9 // first cap quarter-turn
export const STEP_EVERY = 0.18 // one indexed teardown step per this much scroll (8 steps)
export const TURN_TO_FINISHES_AT = 2.6 // sheet 2 -> 3 (parts reassemble, scale steps back, paper laid)

export const EXPLODE_STEPS = 8 // 3 cap quarter-turns + 5 lifts (matches the GLB's Explode action)

// Nav targets (screens)
export const NAV_AT = [0, STEPS_FROM - 0.1, TURN_TO_FINISHES_AT + 0.6]

export type Target = { sheet: 1 | 2 | 3; n: number }

export function targetFor(y: number, reduced: boolean): Target {
  if (y >= TURN_TO_FINISHES_AT) return { sheet: 3, n: 0 }
  if (y >= TURN_TO_DRAWING_AT) {
    // Reduced motion: parts jump straight to place; every callout shows at once.
    if (reduced) return { sheet: 2, n: EXPLODE_STEPS }
    const n = y < STEPS_FROM ? 0 : Math.min(EXPLODE_STEPS, Math.floor((y - STEPS_FROM) / STEP_EVERY) + 1)
    return { sheet: 2, n }
  }
  return { sheet: 1, n: 0 }
}
