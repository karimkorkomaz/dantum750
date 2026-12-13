// Motion language for the look-dev (handoffs/10-piccolo-lookdev.md, "Motion feel").
// Goku owns this file: every curve, spring and timing constant used by the frames lives here.

/** CSS-style cubic-bezier(x1, y1, x2, y2) as a function of progress 0..1 (Newton + bisection). */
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

// D1 "Datum, premium": weight, no overshoot anywhere.
export const D1 = {
  settle: cubicBezier(0.22, 1, 0.36, 1), // arrivals, type reveals, labels
  carry: cubicBezier(0.65, 0, 0.35, 1), // camera moves, part lifts
  turn: cubicBezier(0.45, 0, 0.2, 1), // cap quarter-turns
  light: cubicBezier(0.4, 0, 0.2, 1), // light, colour, fog
  holdOmega: 3, // critically damped return of the spun bottle, rad/s
  spinPerPx: 0.008, // rad per px
  spinMax: 9, // rad/s
  spinFriction: 2.4, // 1/s
  spinRestAfter: 4, // s idle before the bottle returns to its yaw
  hourPerPx: 0.03, // h per px of day drag
  hourFriction: 2.4, // 1/s
  idleHourSeconds: 2.5, // the day passes at 1 h every 2.5 s
  heroYaw: -28, // deg
}

// D2 "In hand": expo-out arrivals, a magnetic thread, steel that rocks once and stops.
export const D2 = {
  glide: cubicBezier(0.16, 1, 0.3, 1),
  carry: cubicBezier(0.65, 0, 0.35, 1),
  thread: cubicBezier(0.5, 0, 0.25, 1),
  detent: { k: 260, zeta: 0.7 }, // overshoot <= 1.5 deg on a 90 deg turn
  set: { k: 140, zeta: 0.55 },
  degPerPx: 0.6, // 150 px = a quarter-turn
  detentWindow: 15, // deg: magnetic capture around each 90 deg detent
  riseMm: 2.4, // over 270 deg (3.2 mm pitch x 3/4)
  freeLiftMm: 18,
  spinPerPx: 0.007,
  spinFriction: 3.2,
  heroYaw: -25,
}

/** Progress of a segment [start, start+dur] at time t, eased. */
export const seg = (t: number, start: number, dur: number, ease: Ease = (x) => x) =>
  ease(Math.min(1, Math.max(0, (t - start) / dur)))

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const DEG = Math.PI / 180

/** Damped spring step (semi-implicit Euler, substepped so stiff springs stay stable). */
export type Spring = { x: number; v: number }
export function springStep(s: Spring, target: number, k: number, zeta: number, dt: number) {
  const c = 2 * zeta * Math.sqrt(k)
  const n = Math.max(1, Math.ceil(dt / (1 / 240)))
  const h = dt / n
  for (let i = 0; i < n; i++) {
    s.v += (k * (target - s.x) - c * s.v) * h
    s.x += s.v * h
  }
}
/** Critically damped spring with natural frequency w (rad/s). */
export const criticalStep = (s: Spring, target: number, w: number, dt: number) =>
  springStep(s, target, w * w, 1, dt)

/** Exponential velocity decay for inertia: friction in 1/s. */
export const decay = (v: number, friction: number, dt: number) => v * Math.exp(-friction * dt)

/** Frame-rate independent exponential smoothing (THREE.MathUtils.damp). */
export const damp = (x: number, y: number, lambda: number, dt: number) =>
  lerp(x, y, 1 - Math.exp(-lambda * dt))
