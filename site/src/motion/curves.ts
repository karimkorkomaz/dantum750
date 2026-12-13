// Datum 750 · D2 "In hand": the motion language. Goku owns this file.
// Every curve, spring, timing and scroll window the site uses lives here (spec 14, "Motion for Goku"
// and the section blocks). Layout and scene code only read these names; nothing is tuned elsewhere.

/** CSS-style cubic-bezier(x1, y1, x2, y2) as a function of progress 0..1 (Newton, then bisection). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t
  const sy = (t: number) => ((ay * t + by) * t + cy) * t
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 6; i++) {
      const e = sx(t) - x
      const d = dx(t)
      if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break
      t -= e / d
    }
    if (t < 0 || t > 1 || Math.abs(sx(t) - x) > 1e-4) {
      let lo = 0, hi = 1
      t = x
      for (let i = 0; i < 24; i++) {
        if (sx(t) < x) lo = t
        else hi = t
        t = (lo + hi) / 2
      }
    }
    return sy(t)
  }
}
export type Ease = (x: number) => number

// ---------------------------------------------------------------- named curves ---
export const glide = cubicBezier(0.16, 1, 0.3, 1) // arrivals, type, labels, the loupe, the cap lifting free
export const carry = cubicBezier(0.65, 0, 0.35, 1) // camera moves, parts travelling, re-posing
export const thread = cubicBezier(0.5, 0, 0.25, 1) // each quarter-turn
export const swap = cubicBezier(0.7, 0, 0.2, 1) // the finish turn
export const sine: Ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t) // idle drift, dapple, breath
// CSS twins of the curves (the HTML uses these through custom properties set in main.tsx)
export const CSS_EASE = {
  glide: 'cubic-bezier(0.16, 1, 0.3, 1)',
  carry: 'cubic-bezier(0.65, 0, 0.35, 1)',
  thread: 'cubic-bezier(0.5, 0, 0.25, 1)',
  swap: 'cubic-bezier(0.7, 0, 0.2, 1)',
}

// ---------------------------------------------------------------- springs ---
export const SPRING = {
  // thread snaps on release. Tuned (Goku): k 260 / zeta 0.7 overshot 1.8 deg on a 42 deg fall and
  // settled soft; 420 / 0.78 clicks home in ~0.25 s and overshoots <= 2% of the fall (<= 0.9 deg).
  detent: { k: 420, zeta: 0.78 },
  // the cap under the finger: critically damped and stiff, so it follows the hand (~6 deg behind at
  // a fast 240 deg/s, dead still when the hand stops). Was the detent spring: 10-20 deg of mush.
  grip: { k: 6400, zeta: 1 },
  set: { k: 140, zeta: 0.55 }, // a part landing on the stone: one rigid rock
}
export const SET_ROCK_DEG = 0.8 // the landing rock never exceeds this

// ---------------------------------------------------------------- scroll ---
export const SCROLL = {
  lenisLerp: 0.09,
  progressDamp: 5, // damp(lambda) on every section's progress before it drives anything
}

// ---------------------------------------------------------------- the twist ---
export const TWIST = {
  degPerPx: 0.6, // 150 px = a quarter-turn
  detentWindow: 15, // deg: (legacy magnet; the drag now uses detentShape below)
  // The thread's feel under the finger: a smooth staircase, no jumps. Near each detent the cap moves
  // at (1 - pull) of the hand (it resists), between detents at (1 + pull) (it falls into the next).
  detentPull: 0.55,
  riseMm: 2.4, // over 270 deg
  freeLiftMm: 18,
  freeLiftDur: 0.6, // s, glide
  freeDropDur: 0.4, // s, when turned back
  buttonQuarterDur: 0.42, // s per quarter from the button (thread)
  buttonScrewBackDur: 0.9, // s, from free back to seated (thread)
  vibrateMs: 8,
  touchLockPx: 8, // touch: travel before deciding twist/spin vs scroll
  touchLockRatio: 1.2, // |dx| > ratio * |dy| means sideways
}

// ---------------------------------------------------------------- the spin ---
export const SPIN = {
  perPx: 0.007, // rad per px
  friction: 3.2, // 1/s, stays where you leave it
  maxV: 8, // rad/s on release
  reposeDur: 0.8, // s, carry: a section change blends the yaw home, never snaps
}

// ---------------------------------------------------------------- the entrance ---
export const ENTRANCE = {
  roomFade: 0.6, // s, glide: the room fades up from #4E2416
  hoverMm: 40,
  hoverDrop: [0.4, 0.35] as const, // start, dur (s), carry
  turns: [0.75, 1.13, 1.51] as const, // starts of the three quarter-turns (s): 0.32 each + 60 ms rests
  turnDur: 0.32,
  pushIn: [1.8, 2.4] as const, // the camera pushes in 4% (glide)
  pushInAmount: 0.04,
  h1At: 2.0, // s: h1 lines rise (1.0 s, 80 ms stagger, glide; see CSS)
  uiAt: 2.3, // s: lede and the turn control
  warmFrames: 8, // frames after the reveal before the clock starts (first shadow pass, compiles)
  // Readable first: if the model is slow, the type does not wait for it. The h1 and lede rise at the
  // latest this long after navigation start (s); the bottle's own entrance still plays when it arrives.
  typeLatest: 1.8,
  // portrait screens: the h1 sits just above the loop, so the cap hovers lower and never crosses it
  hoverMmPortrait: 22,
  slowLoadAfter: 3, // s before LOADING NN% shows
  reducedFade: 0.3,
}

// ---------------------------------------------------------------- the scroll map ---
// Every window is in SCREENS travelled since the section's top entered the viewport (S.sec[id].sD,
// damped): 0 = its top at the bottom of the screen, 1 = its top at the top (the pin starts), then
// through its pinned length (seal 1.5, laid 2.2, keeps 1.5, finishes 1.2). Tuned (Goku): the big
// camera moves ride the section's entry, while the type changes over, and the pinned runs carry the
// object's own moves. Before, the crane and the keeps return were squeezed into 0.3 and 0.5 screens
// of pinned scroll (camera whips) and the keeps figures slid in over the knolled parts.
export const POSE_WINDOWS = {
  seal: [0, 1.0] as const, // hero -> seal close-up, as the seal arrives (carry)
  laid: [0.3, 1.0] as const, // seal -> overhead crane, as the laid-out section arrives
  keeps: [0.32, 1.0] as const, // overhead -> low three-quarter, following the parts home (overlapping)
  finishes: [0, 1.0] as const,
  closing: [0, 0.85] as const, // the page ends before the closing has fully entered
  // phones: the closing frames the bottle in a band that scrolls in with the section (review 18, M3).
  // Blending into it from 0 sank the bottle off the bottom and across the picker; at rest the band
  // (~174-531 of 664) is close to the finishes framing (196-524), so the bottle holds, dips ~50 px and
  // rides into place as the band arrives (Goku, fix 1)
  closingPhone: [0.7, 1.0] as const, // starts once the picker has cross-faded out (it touched the discs at 0.6)
}
export const SEAL = {
  turns: [0.82, 1.22] as const, // three scrubbed quarter-turns if the cap is still closed (overlaps the camera's last 18%)
  turnSlot: 0.11, // each quarter within its slot ...
  turnRest: 0.035, // ... then a rest
  lift: [1.22, 1.4] as const, // cap, plug and loop lift (glide)
  liftMm: 60,
  labelAt: 1.38, // the gasket label appears (triggered, labelDur); held into the laid-out entry
}
export const LAID = {
  crane: POSE_WINDOWS.laid, // camera up and over (carry); the dapple fades out (glide)
  partsStart: 0.8, // while the crane settles (overlap: never an empty plinth): loop, cap, plug, gasket, body, foot pad
  partsStagger: 0.12,
  partDur: 0.34, // each part's flight, carry
  liftMm: 30,
  arcMm: 40, // extra height at mid-flight
  bodySwapAt: 0.5, // Body -> Body_Section, mid-turn, in the air
  padTiltDeg: 6,
  loupeAt: 1.78, // the loupe opens (triggered) after the foot pad lands: 0.92 -> 1 and fade, glide
  loupeOpen: 0.6,
  loupeLeader: 0.4, // then its leader draws
  // phones: when the loupe is due, every label but BODY leaves (0.3 s, CSS .lab), then the loupe opens
  // this much later (review 18, M1; was hard-coded in Scene.tsx). Phone labels also wait until every
  // part has landed, so none is drawn over a part still in flight (review 19, S8).
  phoneLoupeDelay: 0.3,
}
/** Arc headroom above a part's straight path (m): the laid-out frame keeps it in view. */
export const LAID_HEADROOM = (LAID.liftMm + LAID.arcMm) / 1000
/** How much the laid-out frame also holds the standing bottle (0..1): fully while parts are still leaving
 *  it, carried in to the layout alone as the body flies; and back out as the parts start home. Without it
 *  the first flights started out of frame (1440: the body half off the top-right; phones: the cap and
 *  plug through the h2; review 19 S8, review 18 W3). */
export const laidHold = (laidSD: number, keepsSD: number) =>
  Math.max(
    1 - seg(laidSD, LAID.partsStart + 4 * LAID.partsStagger, LAID.partDur, carry),
    seg(keepsSD, KEEPS.partsStart, 0.16, carry), // as the labels leave (not before: they bunched)
  )
/** Reduced motion: the camera cuts at a window's midpoint (poseT is rounded), and the parts are placed
 *  (or home) at that same cut, all at once, never mid-flight or cropped (review 19, S8). */
export const cutAt = (w: readonly [number, number]) => (w[0] + w[1]) / 2
export const KEEPS = {
  partsStart: 0.2, // reverse order: foot pad, body, gasket, plug, cap, loop (labels and loupe leave here)
  partsStagger: 0.06,
  partDur: 0.22,
  screw: [0.72, 0.13] as const, // once the loop is home: one continuous three-quarter turn (thread), no detent stops
  camera: POSE_WINDOWS.keeps,
  figsAt: 1.04, // the h2 and the 24 h / 12 h figures rise only once the camera has landed (triggered) ...
  figsOutBelow: 0.95, // ... and drop away again below this (scrolling back up)
}
export const FINISH = {
  swapDur: 0.9, // s, swap: the bottle turns 180 deg; the new finish comes round from the far side
  maskSoft: 0.03, // the vertical boundary's softness (cos units)
  idleYawDeg: 8, // the idle drift in the Finishes pose ...
  idlePeriod: 9, // ... over 9 s, sine
  reducedFade: 0.2,
  // a pick made mid-turn: the turn is re-planned from its current angle and speed to the next
  // half-turn (at the same swapDur per half-turn), and the new finish takes the far side at the moment
  // the old one is fully hidden. A turn from rest is exactly `swap`, 0.9 s (review 19, S9).
  retargetFullSpeed: 3, // rad/s: at or above this carried speed the turn starts with the handle flattened to 0.25
  // desktop: the h2 scrolls up over the stone before it reaches the wall (review 19, S7: 2.9:1 in
  // transit). It stays at 0 until its bottom is `margin` px above the stone line (~75% of the height in
  // the keeps and finishes framings), then fades in over the next `fadePx` of travel, glide.
  h2Clear: { stoneFrac: 0.75, margin: 10, fadePx: 70 },
  // desktop: the picker sits under the bottle (handoff 25); as Finishes un-pins it fades over its first
  // `fadePx` of rise, linear, before it can reach the base ~19 px above it (review 19, S3)
  pickerExit: { fadePx: 16 },
}
// ---------------------------------------------------------------- phones ---
export const PHONE = {
  // the fixed section copy cross-fades on the section on screen (review 18, M2): out linear, in glide
  copyOut: 0.25,
  copyIn: 0.4,
  // the closing line fades in on arrival (closing screens since entry, linear) instead of sliding over the bottle
  // the closing becomes the active section (the finishes copy and picker cross-fade out) once its top
  // passes mid-screen, by scroll, not by the later camera window
  closingActiveAt: 0.5,
  closingLine: [0.9, 1.0] as const, // once the bottle's top is clear of it (it was crossing the loop at 0.72)
  // the hero turn control sits on the stone; it fades with the camera's first move off the hero pose
  // (poseT, smoothstep) instead of vanishing at a threshold (review 19, S4)
  controlFade: [0.02, 0.12] as const,
  // the lede is on screen at first paint (it is the phone's LCP element); the h1 and the kicker still rise
  // with the entrance, so the arrival keeps its beat
  ledeAtFirstPaint: true,
  // Keeps -> Finishes is keyed to the camera, not the section (review 23: at poseT 3.5 the discs sat over
  // the bottle's foot at 390 and the loop touched "12 h" at 360). The Keeps copy leaves as the camera
  // starts off the Keeps pose; the Finishes h2 and picker arrive once it has nearly landed (carry is
  // within ~1% there). Hysteresis on both, in poseT. A focused disc always shows its picker (CSS).
  keepsCopyOutAbove: 3.04,
  keepsCopyBackBelow: 3.02,
  finCopyInAt: 3.9,
  finCopyOutBelow: 3.8,
}
/** Durations the CSS reads (set as --name in main.tsx next to the curves). */
export const CSS_DUR = {
  'copy-out': `${PHONE.copyOut}s`,
  'copy-in': `${PHONE.copyIn}s`,
}

export const CLOSING = {
  pushIn: 0.12, // the CTA's push-in
  pushInDur: 1.6, // glide
  turnDur: 2.4, // one slow turn, carry
  capOffAt: 2.4, // then the cap: three quarter-turns off (thread, 0.32 s each, 60 ms rests) ...
  capLiftMm: 40, // ... lifts (glide, 0.4 s) ...
  capHold: 0.5, // ... holds ...
  capBackAt: 4.5, // ... drops and screws back on, mirroring the entrance
  panelAt: 6.2, // s: the concept panel (glide)
}

// ---------------------------------------------------------------- idle life ---
export const IDLE = {
  breathYawDeg: 0.4,
  breathYawPeriod: 11,
  breathPitchDeg: 0.25,
  breathPitchPeriod: 7,
  dappleAmp: [0.015, 0.01] as const, // the leaves' sway (~1.5% at ~0.15 Hz)
}

// ---------------------------------------------------------------- reveals (HTML, CSS durations) ---
export const REVEAL = { typeDur: 1.0, typeStagger: 0.08, labelDur: 0.5, reducedFade: 0.3 }

// ---------------------------------------------------------------- helpers ---
/** Progress of a segment [start, start+dur] at x, eased. */
export const seg = (x: number, start: number, dur: number, ease: Ease = (v) => v) =>
  ease(Math.min(1, Math.max(0, (x - start) / dur)))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const DEG = Math.PI / 180

export type Spring = { x: number; v: number }
/** Damped spring step (semi-implicit Euler, substepped so stiff springs stay stable). */
export function springStep(s: Spring, target: number, k: number, zeta: number, dt: number) {
  const c = 2 * zeta * Math.sqrt(k)
  const n = Math.max(1, Math.ceil(dt / (1 / 240)))
  const h = dt / n
  for (let i = 0; i < n; i++) {
    s.v += (k * (target - s.x) - c * s.v) * h
    s.x += s.v * h
  }
}
/** Exponential velocity decay for inertia: friction in 1/s. */
export const decay = (v: number, friction: number, dt: number) => v * Math.exp(-friction * dt)
/** Frame-rate independent exponential smoothing. */
export const damp = (x: number, y: number, lambda: number, dt: number) => lerp(x, y, 1 - Math.exp(-lambda * dt))

/** The detent staircase under the finger (deg in, deg out, monotonic, fixed points at 0/90/180/270). */
export const detentShape = (a: number) =>
  clamp(a - ((TWIST.detentPull * 90) / (2 * Math.PI)) * Math.sin((2 * Math.PI * a) / 90), 0, 270)

/** A turn that starts at the angle and angular velocity it already has and ends on `swap`'s long soft
 *  stop: a cubic-bezier whose first handle matches the current speed (no overshoot: y handles in 0..1). */
export function planTurn(from: number, v0: number, to: number) {
  const span = to - from
  const dur = (FINISH.swapDur * span) / Math.PI
  // from rest: exactly `swap` (0.7, 0, 0.2, 1); carrying speed: the first handle flattens towards 0.25
  // and its slope matches the speed the turn already has
  const x1 = lerp(0.7, 0.25, clamp(v0 / FINISH.retargetFullSpeed))
  const y1 = clamp((x1 * v0 * dur) / Math.max(1e-6, span), 0, 0.9)
  const e = cubicBezier(x1, y1, 0.2, 1)
  return { from, to, dur, at: (p: number) => from + span * e(p) }
}

/** How high the cap hovers before the entrance screws it down (mm). */
export const entranceHover = () =>
  typeof window !== 'undefined' && window.innerHeight > window.innerWidth ? ENTRANCE.hoverMmPortrait : ENTRANCE.hoverMm
