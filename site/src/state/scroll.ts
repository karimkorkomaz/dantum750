// Scroll: Lenis for the feel, then every section reports `enter` and pinned progress `p`, damped
// (spec 14: lambda 5) before anything reads them. The scene blends poses along one continuous
// `poseT` built from those damped values, so no pose is ever linear in raw scroll.
import Lenis from 'lenis'
import { S, SECTION_IDS, REDUCED, type SectionId } from './store'
import { PHONE, SCROLL, POSE_WINDOWS, carry, clamp, seg } from '../motion/curves'

let lenis: Lenis | null = null
const els = {} as Record<SectionId, HTMLElement | null>
let lastY = 0

export function startScroll() {
  for (const id of SECTION_IDS) els[id] = document.getElementById(id)
  if (!REDUCED) lenis = new Lenis({ lerp: SCROLL.lenisLerp, autoRaf: true })
  return () => {
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToId(id: string, opts: { immediate?: boolean; done?: () => void } = {}) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis && !opts.immediate) lenis.scrollTo(el, { duration: 1.6, onComplete: () => opts.done?.() })
  else {
    el.scrollIntoView({ behavior: REDUCED || opts.immediate ? 'auto' : 'smooth' })
    opts.done?.()
  }
}
export const scrollTop = (done?: () => void) => {
  if (lenis) lenis.scrollTo(0, { duration: 2, onComplete: () => done?.() })
  else {
    window.scrollTo(0, 0)
    done?.()
  }
}

/** Per frame, before the scene reads anything. */
export function readScroll(dt: number) {
  const vh = window.innerHeight
  for (const id of SECTION_IDS) {
    const el = els[id]
    const s = S.sec[id]
    if (!el) continue
    const r = el.getBoundingClientRect()
    s.enter = clamp((vh - r.top) / vh)
    const run = r.height - vh
    s.p = run > 1 ? clamp(-r.top / run) : r.top <= 0 ? 1 : 0
    s.vis = r.top < vh && r.bottom > 0
    s.s = clamp((vh - r.top) / vh, 0, r.height / vh)
    // reduced motion: no scrubbed smoothing (the pose cross-fades instead)
    const k = REDUCED ? 1 : 1 - Math.exp(-SCROLL.progressDamp * dt)
    s.enterD += (s.enter - s.enterD) * k
    s.pD += (s.p - s.pD) * k
    s.sD += (s.s - s.sD) * k
  }
  const y = window.scrollY
  if (Math.abs(y - lastY) > 2) S.scrollDir = Math.sign(y - lastY)
  lastY = y

  const q = S.sec
  // the pose index: hero 0 -> seal 1 -> laid out 2 -> keeps 3 -> finishes 4 -> closing 5. Each camera
  // move rides its section's own window (motion/curves.ts, POSE_WINDOWS, in screens since entry), so
  // the big moves happen while the type changes over, never squeezed into a pinned run.
  const w = POSE_WINDOWS
  const win = (x: number, ab: readonly [number, number]) => seg(x, ab[0], ab[1] - ab[0], carry)
  let t = win(q.seal.sD, w.seal) + win(q.laid.sD, w.laid) + win(q.keeps.sD, w.keeps) + win(q.finishes.sD, w.finishes) + win(q.closing.sD, S.phone ? w.closingPhone : w.closing)
  if (REDUCED) {
    // no camera flights: hold each pose and switch at the midpoint (the page cross-fades over it)
    t = Math.round(t)
  }
  S.poseT = t
  S.active = SECTION_IDS[clamp(Math.round(t), 0, 5)]
  // phones: the closing's camera window runs late (it waits for its band), the section does not
  if (S.phone && q.closing.s >= PHONE.closingActiveAt) S.active = 'closing'
}
