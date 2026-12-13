// THE FILE'S CLOCK (Goku owns this module). Piccolo's contract, handoffs/03-piccolo-merged.md:
//   1 tick = one chart hour.
//   Continuous moves (pen, sheet carriage, rise, fades) are LINEAR.
//   Indexed steps (cap quarter-turns, lifts, scale step, finish change) are a 2-tick move with a
//   hard-stop ease cubic-bezier(.2,0,0,1), then a 1-tick hold. No overshoot, spring or bounce, ever.
// Every timing on the site is derived from the constants below; change them here only.

// Tuned (Goku): 120 ms made each turn 2.88 s, which read as a pause rather than a page being laid,
// and left the motion trailing the scroll. 100 ms keeps "one tick = one chart hour" and every ratio,
// and makes the whole file 17 % quicker: pen and turns 2.4 s, steps 200 + 100 ms.
export const TICK = 100 // ms

// Indexed step: move STEP_TICKS with the hard-stop ease, then hold HOLD_TICKS. Ratio 2 : 1.
export const STEP_TICKS = 2
export const HOLD_TICKS = 1
export const STEP_MS = STEP_TICKS * TICK // 200
export const HOLD_MS = HOLD_TICKS * TICK // 100
export const STEP_EASE: [number, number, number, number] = [0.2, 0, 0, 1] // cubic-bezier, no overshoot

// Fades (labels, the phone body copy): linear
export const FADE_TICKS = 4
export const FADE_MS = FADE_TICKS * TICK // 400

// Continuous: the pen draws one chart hour per tick (24 h = 2.4 s)
export const PEN_HOURS = 24
export const PEN_MS = PEN_HOURS * TICK // 2400

// The turn: the new sheet is laid at pen speed, one hour column per tick (24 columns = 2.4 s).
// On phones the chart has 12 two-hour columns, so a column takes 2 ticks and the turn lasts the same.
export const TURN_MS = PEN_HOURS * TICK // 2400
// 'glide': the edge travels linearly (the carriage keeps pace with the pen).
// 'snap':  the edge advances one column at a time; each column is a miniature indexed step
//          (2/3 of the column's time moving with STEP_EASE, 1/3 holding), so the sheet is laid
//          like a chart recorder's stepper, in the same move-then-hold grammar as the teardown.
// Dev only: add #turn=snap or #turn=glide to the URL to compare (qa/frame.html?...&hash=%23turn%3Dsnap).
const DEFAULT_TURN: 'glide' | 'snap' = 'glide'
const devTurn =
  import.meta.env.DEV && typeof location !== 'undefined' ? location.hash.match(/turn=(glide|snap)/)?.[1] : undefined
export const TURN_STYLE = (devTurn as 'glide' | 'snap' | undefined) ?? DEFAULT_TURN
export const TURN_QUANTIZE = TURN_STYLE === 'snap'

// Rewind: when the reader leaves the drawing, the reassembly is a rewind of what they already
// watched, not new information. Reverse steps then run on a clock this many times faster
// (same ease, same move : hold ratio). Keeps the way out of sheet 2 from feeling long.
export const REWIND = 2
// When the reader jumps two sheets at once (nav click, fast fling), each turn runs this much faster.
export const TURN_CATCHUP = 2.5

// Entrance. The copy is on the page from first paint (readable first; see entrance.ts).
export const ENTRANCE_DELAY_MS = 2 * TICK // pen touch-down after fonts are ready
export const RISE_TICKS = 10 // bottle rises like mercury: linear screen-space reveal from the base
export const RISE_MS = RISE_TICKS * TICK // 1000

// Phones: when the cap starts turning, the sheet 2 body copy fades so the edge labels have the column.
// (styles.css carries the same 400 ms as a CSS transition.)
export const PHONE_COPY_FADE_MS = FADE_MS

// The motion clock's "now". Production: exactly performance.now(). Dev only: #slow=4 in the URL runs
// every motion at quarter speed so GIFs and screenshots can be captured densely (then re-timed).
const devSlow = import.meta.env.DEV && typeof location !== 'undefined' ? Number(location.hash.match(/slow=([\d.]+)/)?.[1]) : NaN
export const clock = { now: typeof performance !== 'undefined' ? performance.now() : 0, slow: devSlow > 0 ? devSlow : 1 }
