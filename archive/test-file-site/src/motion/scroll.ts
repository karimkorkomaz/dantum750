// Scroll plumbing: Lenis smooth scroll, one ScrollTrigger over the pinned track, and the single GSAP
// ticker that drives Lenis, the director and the entrance. (Goku: timings live in clock.ts and
// scrollMap.ts; this file is wiring.)
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { store } from '../store'
import { tickDirector } from './director'
import { tickEntrance } from './entrance'
import { clock } from './clock'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null
let onFrame: (() => void) | null = null
/** The 3D scene registers its invalidate() here (frameloop="demand"). */
export const setFrameRequester = (fn: (() => void) | null) => void (onFrame = fn)

export function startScroll(track: HTMLElement) {
  ScrollTrigger.config({ ignoreMobileResize: true })
  if (!store.reduced) {
    lenis = new Lenis({ lerp: 0.12, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
  }
  const st = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      store.scrollY = self.scroll() / store.layout.svh
    },
  })
  store.scrollY = window.scrollY / store.layout.svh

  let last = performance.now()
  if (import.meta.env.DEV) (window as unknown as { __clock: typeof clock }).__clock = clock // QA: motion time
  const tick = (time: number) => {
    lenis?.raf(time * 1000)
    const real = performance.now()
    const dt = Math.min(100, real - last) / clock.slow // a backgrounded tab must not teleport a turn
    last = real
    clock.now = clock.slow === 1 ? real : clock.now + dt
    const now = clock.now
    tickDirector(now, dt)
    tickEntrance(now)
    if (store.dirty && onFrame) {
      store.dirty = false
      onFrame()
    }
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    st.kill()
    lenis?.destroy()
    lenis = null
  }
}

/** Scroll to a point measured in screens. `immediate` jumps without smoothing. */
export function scrollToScreens(y: number, immediate = false) {
  const px = y * store.layout.svh
  if (lenis) lenis.scrollTo(px, { immediate, force: true })
  else window.scrollTo({ top: px, behavior: 'instant' as ScrollBehavior })
  if (immediate) store.scrollY = y
}

export const refreshScroll = () => ScrollTrigger.refresh()
