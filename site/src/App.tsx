// Datum 750 · D2 "In hand": the page. One fixed canvas (100lvh) behind the scrolling sections; the
// sections only carry type and pin lengths. Labels, the turn control and the loupe's caption live in
// one fixed overlay the scene writes to directly. The CTA collects nothing: no forms, no storage, no network.
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPE } from 'react'
import { S, UI, REDUCED, type LabelEl, type SectionId } from './state/store'
import { scrollToId, scrollTop, startScroll } from './state/scroll'
import { COPY, CALLOUTS } from './content/copy'
import { FINISH_SET } from './config'
import { CLOSING, ENTRANCE, FINISH, KEEPS, PHONE, SPIN, TWIST, clamp, entranceHover, glide, smoothstep } from './motion/curves'
import { loupeUI } from './shared/loupeUI'

// the 3D is its own chunk, loaded after first paint and fonts (review 19, S1)
const Stage = lazy(() => import('./scene/Stage'))
import { Grain } from './shared/Grain'

// dev-only hook for QA: state and fps samples (dt per frame)
if (import.meta.env.DEV) (window as unknown as { __s: unknown }).__s = S

const RING_C = 2 * Math.PI * 17
const finishOf = (id: string) => FINISH_SET.find((f) => f.id === id) ?? FINISH_SET[0]
const ARIA: Record<SectionId, (f: string) => string> = {
  hero: () => COPY.hero.canvasAria,
  seal: () => COPY.seal.canvasAria,
  laid: () => COPY.laid.canvasAria,
  keeps: () => COPY.keeps.canvasAria,
  finishes: (f) => COPY.closing.canvasAria(f),
  closing: (f) => COPY.closing.canvasAria(f),
}

/** A label ref slot: the list item plus its leader and arrowhead in the overlay's SVG. */
function slot(get: () => LabelEl | null, set: (l: LabelEl) => void, key: keyof LabelEl) {
  return (el: HTMLElement | SVGPathElement | null) => {
    if (!el) return
    set({ ...(get() ?? ({} as LabelEl)), [key]: el } as LabelEl)
  }
}

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLDivElement>(null)
  const loading = useRef<HTMLSpanElement>(null)
  const sayRef = useRef<HTMLParagraphElement>(null)
  const turn = useRef<{ btn: HTMLButtonElement | null; label: HTMLElement | null; hint: HTMLElement | null; count: HTMLElement | null; ring: SVGCircleElement | null }>({ btn: null, label: null, hint: null, count: null, ring: null })
  const cursor = useRef<HTMLDivElement>(null)
  const [go3d, setGo3d] = useState(false)
  const progressRef = useRef<HTMLSpanElement>(null)
  const closingLine = useRef<HTMLHeadingElement>(null)
  const finH2 = useRef<HTMLHeadingElement>(null)
  const keepsFoot = useRef<HTMLParagraphElement>(null)
  const picker = useRef<HTMLDivElement>(null)
  const finH2Off = useRef(0)
  const ctaRef = useRef<HTMLButtonElement>(null)
  const [finish, setFinish] = useState(S.finish)
  const [cta, setCta] = useState<'idle' | 'running' | 'done'>('idle')
  const panelRef = useRef<HTMLDivElement>(null)

  const say = (s: string) => {
    if (sayRef.current) sayRef.current.textContent = s
  }

  // viewport: frame on the always-visible height (svh), measured once per real resize, so the
  // toolbar showing and hiding never re-frames the bottle
  useLayoutEffect(() => {
    const measure = () => {
      S.svh = probe.current?.offsetHeight || window.innerHeight
      S.phone = window.innerWidth < 768
      S.footH = (document.querySelector('.foot-bar') as HTMLElement | null)?.offsetHeight ?? 0
      document.documentElement.style.setProperty('--foot-h', `${S.footH}px`)
      // the finishes h2's bottom within its section (static; read on resize and once the fonts are in)
      const h = finH2.current
      finH2Off.current = h ? h.offsetTop + h.offsetHeight : 0
    }
    measure()
    document.fonts?.ready.then(measure)
    let w = window.innerWidth
    const onResize = () => {
      if (S.phone && window.innerWidth === w) return // a phone toolbar: not a resize
      w = window.innerWidth
      measure()
    }
    window.addEventListener('resize', onResize)
    UI.root = root.current
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => startScroll(), [])

  // paint the shell first: the 3D chunk starts after the fonts are in and the main thread is idle
  useEffect(() => {
    let done = false
    const go = () => {
      if (done) return
      done = true
      setGo3d(true)
    }
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    document.fonts.ready.then(() => requestAnimationFrame(() => (idle ? idle(go, { timeout: 600 }) : setTimeout(go, 50))))
    const t = setTimeout(go, 2500) // never wait longer than this
    return () => clearTimeout(t)
  }, [])

  // the per-frame DOM pass: entrance classes, nav, turn control, announcements, canvas label
  useEffect(() => {
    const el = root.current!
    if (REDUCED) el.classList.add('lit', 'h1-in', 'ui-in')
    const t0 = performance.now()
    let raf = 0
    let lastTurn = ''
    let lastTurnFade = -1
    let lastFinH2 = -1
    let lastPickEdge = -1
    let lastDetent = 0
    let lastActive = ''
    let lastFinish = S.finish
    let lastPose = -1
    let wasFree = false
    const tick = () => {
      raf = requestAnimationFrame(tick)
      // the room fades up when the entrance clock starts (after the warm-up frames), not at the reveal
      if (S.ready && (S.t > 0 || !S.entrance)) el.classList.add('lit')
      // readable first: the type never waits more than ENTRANCE.typeLatest for a slow model
      const late = performance.now() > ENTRANCE.typeLatest * 1000
      if (!S.entrance || S.t >= ENTRANCE.h1At || late) el.classList.add('h1-in')
      if (!S.entrance || S.t >= ENTRANCE.uiAt || late) el.classList.add('ui-in')
      // keeps: the h2 and the big figures rise once the camera has landed, never over moving parts
      const ks = S.sec.keeps.sD
      if (ks >= KEEPS.figsAt) el.classList.add('keeps-in')
      else if (ks < KEEPS.figsOutBelow) el.classList.remove('keeps-in')
      loading.current?.classList.toggle('show', !S.ready && performance.now() - t0 > ENTRANCE.slowLoadAfter * 1000)
      if (progressRef.current && !S.ready) progressRef.current.textContent = COPY.hero.loading(S.progress)

      // the nav hides on scroll down, shows on scroll up
      // (never while it holds keyboard focus)
      const navFocus = !!document.activeElement?.closest('.nav')
      el.classList.toggle('nav-hidden', S.scrollDir > 0 && window.scrollY > 120 && !navFocus)

      if (S.active !== lastActive) {
        lastActive = S.active
        el.dataset.active = S.active
        stage.current?.setAttribute('aria-label', ARIA[S.active](finishOf(S.finish).name))
        // the CTA's run belongs to the closing; leaving it resets the bottle
        if (S.active !== 'closing' && S.cta) {
          S.cta = null
          setCta('idle')
        }
      }
      // the control shows while the cap is the visitor's (on phones only at rest in the hero: it sits on
      // the stone, which leaves as the camera moves; review 19, S4)
      el.classList.toggle('cap-ok', S.capEnabled && (S.phone ? S.active === 'hero' && S.poseT < 0.12 : S.active === 'hero' || S.active === 'seal'))

      // phones: the closing band the bottle is framed in, read from the DOM (review 18, M3), and the closing
      // line fades in as the section arrives instead of sliding over the bottle (review 19, S3)
      if (S.phone) {
        const lb = closingLine.current?.getBoundingClientRect()
        const cb = ctaRef.current?.getBoundingClientRect()
        if (lb && cb) {
          S.band.top = Math.max(56, lb.bottom + 16)
          S.band.bottom = cb.top - 16
        }
        const [a, b] = PHONE.closingLine
        if (closingLine.current) closingLine.current.style.opacity = String(clamp((S.sec.closing.s - a) / (b - a)))
        // the hero control fades with the camera's first move (review 19, S4); written only on change
        const tf = REDUCED ? (S.poseT < 0.5 ? 1 : 0) : 1 - smoothstep(PHONE.controlFade[0], PHONE.controlFade[1], S.poseT)
        if (UI.control && tf !== lastTurnFade) UI.control.style.setProperty('--turn-fade', String((lastTurnFade = tf)))
        if (lastFinH2 !== -1 && finH2.current) finH2.current.style.opacity = ''
        lastFinH2 = -1
        // Keeps -> Finishes copy follows the camera landing (review 23)
        const pt = S.poseT
        if (pt > PHONE.keepsCopyOutAbove) el.classList.add('keeps-out')
        else if (pt < PHONE.keepsCopyBackBelow) el.classList.remove('keeps-out')
        if (pt >= PHONE.finCopyInAt && S.active === 'finishes') el.classList.add('fin-in')
        else if (pt < PHONE.finCopyOutBelow || S.active !== 'finishes') el.classList.remove('fin-in')
      }
      // desktop: the Keeps footnote is stone ink; it fades out before it rides up onto the wall (review 23),
      // against the same stone line as the finishes h2 (FINISH.h2Clear)
      if (!S.phone && keepsFoot.current && S.sec.keeps.vis) {
        const H = window.innerHeight
        const top = keepsFoot.current.getBoundingClientRect().top
        const o = clamp((top - FINISH.h2Clear.stoneFrac * H - FINISH.h2Clear.margin) / FINISH.h2Clear.fadePx)
        keepsFoot.current.style.setProperty('--edge', REDUCED ? (o > 0.5 ? '1' : '0') : o.toFixed(3))
      }
      if (!S.phone && finH2.current) {
        // desktop: the finishes h2 fades in only once it is over the wall, never readable-but-failing
        // over the stone (review 19, S7)
        // its bottom on screen, from the section's own scroll (the DOM's, not the damped 3D value)
        const H = window.innerHeight
        const clear = FINISH.h2Clear.stoneFrac * H - FINISH.h2Clear.margin - (H * (1 - S.sec.finishes.s) + finH2Off.current)
        const o = REDUCED ? (clear >= 0 ? 1 : 0) : glide(clamp(clear / FINISH.h2Clear.fadePx))
        if (o !== lastFinH2) finH2.current.style.opacity = String((lastFinH2 = o))
      }
      if (!S.phone && picker.current) {
        // desktop: the picker hangs under the bottle (handoff 25), so as Finishes un-pins it would rise
        // into the base. It fades over its first FINISH.pickerExit.fadePx of rise (the sticky's own top),
        // on top of the data-active gate, so it leaves with its section (review 19, S3)
        const sticky = picker.current.parentElement
        const rise = sticky ? Math.max(0, -sticky.getBoundingClientRect().top) : 0
        const o = REDUCED ? (rise > FINISH.pickerExit.fadePx / 2 ? 0 : 1) : 1 - clamp(rise / FINISH.pickerExit.fadePx)
        if (o !== lastPickEdge) {
          picker.current.style.setProperty('--pk-edge', String((lastPickEdge = o)))
          picker.current.classList.toggle('gone', o === 0)
        }
      } else if (lastPickEdge !== -1 && picker.current) {
        picker.current.style.removeProperty('--pk-edge')
        picker.current.classList.remove('gone')
        lastPickEdge = -1
      }

      // reduced motion: the sections cross-fade between poses (0.3 s), no camera flights
      const pose = Math.round(S.poseT)
      if (REDUCED && pose !== lastPose && lastPose >= 0) {
        el.classList.remove('flash')
        void el.offsetWidth
        el.classList.add('flash')
      }
      lastPose = pose

      // the turn control
      const free = S.free > 0.5
      const key = free ? 'free' : String(S.detent)
      const T = turn.current
      if (key !== lastTurn && T.count && T.ring) {
        lastTurn = key
        T.count.textContent = free ? COPY.turn.free : `${S.detent}/3`
        if (T.label) T.label.textContent = free ? COPY.turn.screwBack : COPY.turn.button
        if (T.hint) T.hint.textContent = free ? COPY.turn.screwHint : COPY.turn.hint
        T.btn?.setAttribute('aria-label', free ? COPY.turn.screwBack : COPY.turn.button)
        T.ring.style.strokeDashoffset = String(RING_C * (1 - S.detent / 3))
        el.classList.toggle('is-free', free)
        // announced when the visitor caused it: during a drag, a button press, or the free lift that follows
        // a drag's release (review 19, S12)
        if (!S.entrance && (S.twisting || S.tween || document.activeElement === T.btn || performance.now() - S.lastInput < 4000)) {
          if (free && !wasFree) say(COPY.turn.say.free)
          else if (!free && S.detent === 0 && lastDetent > 0) say(COPY.turn.say.back)
          else if (!free && S.detent > lastDetent) say(S.detent === 1 ? COPY.turn.say.q1 : COPY.turn.say.q2)
        }
        lastDetent = S.detent
        wasFree = free
      }
      // the finish: announced when the turn ends
      if (!S.swap && lastFinish !== S.finish) {
        lastFinish = S.finish
        say(COPY.finishes.say(finishOf(S.finish).name))
        stage.current?.setAttribute('aria-label', ARIA[S.active](finishOf(S.finish).name))
      }
      // the CTA: the panel after the choreography
      if (S.cta && performance.now() / 1000 - S.cta.t0 >= (REDUCED ? ENTRANCE.reducedFade : CLOSING.panelAt)) setCta((c) => (c === 'running' ? 'done' : c))
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (cta === 'done') panelRef.current?.focus({ preventScroll: !S.phone })
  }, [cta])

  // ---- input on the stage: twist the cap (drag left to unscrew), spin the body (heavy inertia).
  // Touch waits 8 px and locks a direction: sideways twists or spins, anything else is the page scrolling.
  const drag = useRef({ mode: null as null | 'cap' | 'body', pending: null as null | 'cap' | 'body', x0: 0, y0: 0, x: 0, t: 0, v: 0, id: -1 })
  const begin = (mode: 'cap' | 'body', e: { pointerId: number }) => {
    const d = drag.current
    d.mode = mode
    d.pending = null
    d.t = performance.now()
    d.v = 0
    try {
      stage.current?.setPointerCapture(e.pointerId)
    } catch {
      /* the pointer may already be gone */
    }
    S.lastInput = performance.now()
    if (mode === 'cap') {
      S.twisting = true
      S.tween = null
      S.raw = S.cap.x
    } else {
      S.spinning = true
      S.repose = null
      S.spin.v = 0
    }
    root.current!.classList.add('dragging')
  }
  const onDown = (e: RPE<HTMLDivElement>) => {
    if (e.button !== 0) return
    const mode = S.pick(e.clientX, e.clientY)
    if (!mode) return
    const d = drag.current
    d.x0 = d.x = e.clientX
    d.y0 = e.clientY
    d.id = e.pointerId
    if (e.pointerType === 'touch') d.pending = mode
    else begin(mode, e)
  }
  // hover only; the drag itself is tracked on window (below), so nothing the pointer crosses, like the
  // turn control left of the cap, can take its moves (review 23, R1)
  const onHover = (e: RPE<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || drag.current.mode) return
    root.current!.dataset.over = S.pick(e.clientX, e.clientY) ?? ''
  }
  const onMove = (e: PointerEvent) => {
    const d = drag.current
    if (e.pointerType === 'mouse' && cursor.current) cursor.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
    if (e.pointerId !== d.id) return
    if (d.pending) {
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0
      if (Math.hypot(dx, dy) < TWIST.touchLockPx) return
      if (Math.abs(dx) > TWIST.touchLockRatio * Math.abs(dy)) begin(d.pending, e)
      else d.pending = null // vertical: the page scrolls (touch-action: pan-y)
      d.x = e.clientX
    }
    if (!d.mode) return
    const now = performance.now()
    const dx = e.clientX - d.x
    const dt = Math.max(1, now - d.t) / 1000
    d.x = e.clientX
    d.t = now
    if (d.mode === 'cap') S.raw = clamp(S.raw - dx * TWIST.degPerPx, 0, 270)
    else {
      const da = dx * SPIN.perPx
      S.spin.x += da
      d.v = d.v * 0.6 + (da / dt) * 0.4
    }
  }
  const onUp = (e: PointerEvent) => {
    const d = drag.current
    if (e.pointerId !== d.id) return
    d.pending = null
    if (!d.mode) return
    S.lastInput = performance.now()
    if (d.mode === 'cap') S.twisting = false
    else {
      S.spinning = false
      S.spin.v = REDUCED || performance.now() - d.t > 80 ? 0 : clamp(d.v, -SPIN.maxV, SPIN.maxV)
    }
    d.mode = null
    root.current!.classList.remove('dragging')
  }
  const moveRef = useRef(onMove)
  const upRef = useRef(onUp)
  moveRef.current = onMove
  upRef.current = onUp
  useEffect(() => {
    const mv = (e: PointerEvent) => moveRef.current(e)
    const up = (e: PointerEvent) => upRef.current(e)
    window.addEventListener('pointermove', mv, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  const turnQuarter = () => {
    S.lastInput = performance.now()
    const from = S.cap.x
    const at = Math.round(from / 90) * 90
    const to = at >= 270 ? 0 : at + 90
    S.tween = { from, to, t0: performance.now() / 1000, dur: to === 0 ? TWIST.buttonScrewBackDur : TWIST.buttonQuarterDur }
  }

  const pick = (id: string) => {
    S.finish = id
    setFinish(id)
  }
  // a focused disc brings Finishes on screen (review 23, R2). Desktop: the picker sits low, under the bottle, so
  // the browser's own focus scroll would centre it and land 330 px past the pin, with the stack over the
  // bottle; jumping to the section first (synchronously, before that scroll) leaves the disc already in view.
  // Phones keep the smooth scroll (their picker is fixed, so the browser never scrolls for it)
  const onDiscFocus = () => {
    if (S.active !== 'finishes') scrollToId('finishes', { immediate: !S.phone })
  }
  const onRadioKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = FINISH_SET.findIndex((f) => f.id === finish)
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = FINISH_SET[(i + step + FINISH_SET.length) % FINISH_SET.length]
    pick(next.id)
    ;(e.currentTarget.querySelector(`[data-id="${next.id}"]`) as HTMLElement | null)?.focus()
  }

  const openAgain = () => {
    if (cta === 'running') return
    S.cta = { t0: performance.now() / 1000 }
    setCta('running')
  }
  const startAgain = () => {
    // focus moves to the top now (not after the scroll), so it never drops to <body> (review 19, N4)
    ;(document.getElementById('h1') as HTMLElement | null)?.focus({ preventScroll: true })
    scrollTop(() => {
      S.cta = null
      setCta('idle')
      // replay the entrance
      const el = root.current!
      if (!REDUCED) {
        el.classList.remove('h1-in', 'ui-in')
        S.t = 0
        S.entrance = true
        S.hover = entranceHover()
      }
    })
  }

  const F = finishOf(finish)
  const lines = (d: string[], p: string[]) => (
    <>
      {d.map((l, i) => (
        <span key={'d' + l} className="line desk" aria-hidden>
          <span className="inner" style={{ transitionDelay: `${i * 80}ms` }}>{l}</span>
        </span>
      ))}
      {p.map((l, i) => (
        <span key={'p' + l} className="line phone" aria-hidden>
          <span className="inner" style={{ transitionDelay: `${i * 80}ms` }}>{l}</span>
        </span>
      ))}
    </>
  )
  const closingStar = COPY.closing.line.star

  return (
    <div ref={root} className="site" data-active="hero">
      <div ref={probe} className="svh-probe" aria-hidden />

      {/* ---- the stage: one canvas for the whole page ---- */}
      <div ref={stage} className="stage" role="img" aria-label={COPY.hero.canvasAria}
        onPointerDown={onDown} onPointerMove={onHover}
        onPointerLeave={(e) => e.pointerType === 'mouse' && (root.current!.dataset.over = '')}>
        {go3d && (
          <Suspense fallback={null}>
            <Stage />
          </Suspense>
        )}
        <div className="dusk" aria-hidden />
        <div className="xfade" aria-hidden />
      </div>

      {/* ---- nav ---- */}
      <header className="nav">
        <a className="word" href="#hero" onClick={(e) => { e.preventDefault(); scrollTop() }}>{COPY.word}</a>
        <div className="nav-r">
          <span className="concept">{COPY.concept}</span>
          <button type="button" className={`chip f-${F.id}`} aria-label={COPY.chipAria(F.name)} onClick={() => scrollToId('finishes')}>
            <span className="sw" style={{ background: F.hex }} />
          </button>
          <button type="button" className="pill" onClick={() => scrollToId('finishes')}>{COPY.navCta}</button>
        </div>
      </header>

      {/* ---- the sections: type and pin lengths only ---- */}
      <main className="page">
        <section id="hero" className="sec hero">
          <h1 id="h1" className="h1" tabIndex={-1}>
            <span className="kicker">{COPY.hero.kicker}<span ref={loading} className="loading" aria-hidden> · <span ref={progressRef}>{COPY.hero.loading(0)}</span></span></span>
            <span className="sr"> {COPY.hero.h1.desk.join(' ')}</span>
            {lines(COPY.hero.h1.desk, COPY.hero.h1.phone)}
          </h1>
          <p className={PHONE.ledeAtFirstPaint ? 'lede ui now' : 'lede ui'}>{COPY.hero.lede}</p>
          {/* the turn control: straight after the lede in the DOM, so Tab reaches it (review 19, M1); fixed on screen */}
          <div className="turn" ref={(el) => void (UI.control = el)}>
            <div className="ui">
              <button type="button" className="turn-btn" onClick={turnQuarter} aria-label={COPY.turn.button} ref={(el) => void (turn.current.btn = el)}>
                <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden>
                  <circle cx="22" cy="22" r="17" className="track" />
                  <circle cx="22" cy="22" r="17" className="fill" ref={(el) => void (turn.current.ring = el)} style={{ strokeDasharray: RING_C, strokeDashoffset: RING_C }} />
                </svg>
                <span className="txt" aria-hidden>
                  <span className="count mono" ref={(el) => void (turn.current.count = el)}>0/3</span>
                  <span className="label" ref={(el) => void (turn.current.label = el)}>{COPY.turn.button}</span>
                  <span className="hint" ref={(el) => void (turn.current.hint = el)}>{COPY.turn.hint}</span>
                </span>
              </button>
            </div>
          </div>
        </section>

        <section id="seal" className="sec pin seal">
          <div className="sticky">
            <div className="copy mid">
              <h2 className="h2">{COPY.seal.h2}</h2>
              <p className="body">{COPY.seal.body}</p>
            </div>
          </div>
        </section>

        <section id="laid" className="sec pin laid">
          <div className="sticky">
            <div className="copy top">
              <h2 className="h2">{COPY.laid.h2}</h2>
              <p className="body">{COPY.laid.body}</p>
            </div>
          </div>
        </section>

        <section id="keeps" className="sec pin keeps">
          <div className="sticky">
            <div className="keeps-copy">
              <h2 className="h2 small">{COPY.keeps.h2}</h2>
              <dl className="figs">
                {COPY.keeps.figures.map((f) => (
                  <div key={f.q} className="fig">
                    <dt className="q">{f.q}</dt>
                    <dd className="n">{f.fig}<span className="star">*</span></dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="foot" ref={keepsFoot}>{COPY.keeps.foot}</p>
          </div>
        </section>

        <section id="finishes" className="sec pin finishes">
          <div className="sticky">
            <h2 className="h2 fin-h2" ref={finH2}>{COPY.finishes.h2}</h2>
            <div className="picker" ref={picker} style={{ '--pk-n': FINISH_SET.length } as CSSProperties}>
              <div className="discs" role="radiogroup" aria-label={COPY.finishes.groupAria} onKeyDown={onRadioKey}
                onFocus={onDiscFocus}>
                {FINISH_SET.map((f) => (
                  <button key={f.id} type="button" role="radio" data-id={f.id} aria-checked={finish === f.id}
                    aria-label={`${f.name}. ${f.line}`} tabIndex={finish === f.id ? 0 : -1}
                    className={`disc f-${f.id}`} onClick={() => pick(f.id)}>
                    <span className="sw" style={{ background: f.hex }} />
                  </button>
                ))}
              </div>
              <p className="fin-name" aria-hidden>{F.name}</p>
              <p className="fin-line" aria-hidden>{F.line}</p>
            </div>
          </div>
        </section>

        <section id="closing" className="sec closing">
          <div className="closing-in">
            <h2 className="closing-line" ref={closingLine}>
              <span className="sr">{COPY.closing.line.desk.join(' ')}</span>
              {lines(
                COPY.closing.line.desk.map((l, i, a) => (i === a.length - 1 && closingStar ? l + '*' : l)),
                COPY.closing.line.phone.map((l, i, a) => (i === a.length - 1 && closingStar ? l + '*' : l)),
              )}
            </h2>
            <div className="act">
              <button type="button" ref={ctaRef} className={`cta${cta === 'running' ? ' busy' : ''}`} onClick={openAgain} aria-disabled={cta === 'running'}>
                {COPY.closing.cta}
                {/* busy: the pill stays cobalt; a 2 px cream line fills along its foot over the sequence (review 18, M6) */}
                <span className="cta-fill" aria-hidden style={{ transitionDuration: `${REDUCED ? ENTRANCE.reducedFade : CLOSING.panelAt}s` }} />
              </button>
              <p className="note">{COPY.closing.note}</p>
            </div>
            <div ref={panelRef} className={`panel${cta === 'done' ? ' on' : ''}`} role="status" tabIndex={-1}>
              {cta === 'done' && (
                <>
                  <p>{COPY.closing.panel(F.name)}</p>
                  <button type="button" className="again" onClick={startAgain}>{COPY.closing.again}</button>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="foot-bar">
        <p>{COPY.footer.disclaimer}</p>
        <p>{COPY.footer.collects}</p>
        <p>{COPY.footer.credit}</p>
      </footer>

      {/* ---- the overlay: labels on the stone, the gasket label, the loupe's rim and caption, the turn control ---- */}
      <div className="overlay" aria-hidden>
        <svg className="leaders">
          {CALLOUTS.map((c, i) => (
            <g key={c.name} className="lg laid-g">
              <path className="leader" ref={slot(() => UI.laidLabels[i], (l) => (UI.laidLabels[i] = l), 'leader')} />
              <path className="head" ref={slot(() => UI.laidLabels[i], (l) => (UI.laidLabels[i] = l), 'head')} />
            </g>
          ))}
          <g className="lg seal-g">
            <path className="leader" ref={slot(() => UI.sealLabel, (l) => (UI.sealLabel = l), 'leader')} />
            <path className="head" ref={slot(() => UI.sealLabel, (l) => (UI.sealLabel = l), 'head')} />
          </g>
          <g className="loupe-g">
            <circle className="loupe-rim" ref={(el) => void (loupeUI.rim = el)} cx={-500} cy={-500} r={1} />
            <path className="leader" ref={(el) => void (loupeUI.leader = el)} />
            <path className="head" ref={(el) => void (loupeUI.head = el)} />
          </g>
        </svg>
        <ul className="labels">
          {CALLOUTS.map((c, i) => (
            <li key={c.name} className={`lab side-${c.side}`} ref={slot(() => UI.laidLabels[i], (l) => (UI.laidLabels[i] = l), 'el')}>
              <span className="name">{c.name}</span>
              <span className="mat mono">{c.line}</span>
            </li>
          ))}
        </ul>
        <div className="lab seal-lab" ref={slot(() => UI.sealLabel, (l) => (UI.sealLabel = l), 'el')}>
          <span className="name">{COPY.seal.label.name}</span>
          <span className="mat mono">{COPY.seal.label.line}</span>
        </div>
        <div className="lab loupe-cap" ref={(el) => void (UI.loupeCap = el)}>
          <span className="name">{COPY.laid.loupe.name}</span>
          <span className="mat mono">{COPY.laid.loupe.line}</span>
        </div>
      </div>
      <div ref={cursor} className="cursor" aria-hidden>
        <svg viewBox="0 0 28 28" width="28" height="28">
          <circle cx="14" cy="14" r="13" className="ring" />
          <path className="twist" d="M7.5 11.5 A7 7 0 0 1 20.5 11.5" />
          <path className="twist" d="M20.5 11.5 l-3.4 -0.6 M20.5 11.5 l0.9 -3.2" />
          <path className="spin" d="M6 14 h3 M19 14 h3" />
        </svg>
      </div>
      <p ref={sayRef} className="sr" aria-live="polite" />
      <Grain />
    </div>
  )
}
