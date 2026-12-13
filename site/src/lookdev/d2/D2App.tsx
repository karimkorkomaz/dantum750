// D2 page: the still life plus the type, the turn control (Frame A) and the labels on the stone (Frame B).
import { useEffect, useLayoutEffect, useRef, type PointerEvent as RPE } from 'react'
import { Canvas } from '@react-three/fiber'
import { loupeUI } from '../../shared/Loupe'
import { useProgress } from '@react-three/drei'
import * as THREE from 'three'
import { D2Scene } from './D2Scene'
import { CALLOUTS_D2, D2_COPY } from './copy'
import { s2, ui2 } from './store'
import { D2, clamp } from '../motion/curves'
import { FRAME, LITE, MOTION, REDUCED } from '../shared/params'
import { Grain } from '../../shared/Grain'

// dev-only hook for QA: state, fps samples (dt per frame)
if (import.meta.env.DEV) (window as unknown as { __ld: unknown }).__ld = s2

const RING_C = 2 * Math.PI * 17

export default function D2App() {
  const root = useRef<HTMLDivElement>(null)
  const loading = useRef<HTMLSpanElement>(null)
  const { progress } = useProgress()

  // entrance classes and the turn control's state, polled per frame (cheap DOM writes only on change)
  useEffect(() => {
    const el = root.current!
    if (!MOTION || REDUCED) el.classList.add('lit', 'h1-in', 'ui-in')
    const t0 = performance.now()
    let raf = 0
    let last = ''
    const tick = () => {
      // the room fades up when the entrance clock starts (after the warm-up frames), not at the reveal
      if (s2.ready && (!MOTION || s2.t > 0)) el.classList.add('lit')
      if (MOTION && s2.t >= 2.0) el.classList.add('h1-in')
      if (MOTION && s2.t >= 2.3) el.classList.add('ui-in')
      if (loading.current) loading.current.classList.toggle('show', !s2.ready && performance.now() - t0 > 3000)
      const free = s2.free > 0.5
      const key = free ? 'free' : String(s2.detent)
      if (key !== last && ui2.counter && ui2.ring) {
        last = key
        ui2.counter.textContent = free ? D2_COPY.freeCount : `${s2.detent}/3`
        if (ui2.turnLabel) ui2.turnLabel.textContent = free ? D2_COPY.screwBack : D2_COPY.turnButton
        if (ui2.turnHint) ui2.turnHint.textContent = free ? D2_COPY.screwHint : D2_COPY.turnHint
        ui2.turnBtn?.setAttribute('aria-label', free ? D2_COPY.screwBack : D2_COPY.turnButton)
        ui2.ring.style.strokeDashoffset = String(RING_C * (1 - s2.detent / 3))
        el.classList.toggle('is-free', free)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  useLayoutEffect(() => void (ui2.root = root.current), [])

  // ---- input: twist the cap (drag left to unscrew), spin the body (heavy inertia) ----
  const drag = useRef<{ mode: 'cap' | 'body' | null; x: number; t: number; v: number; id: number }>({ mode: null, x: 0, t: 0, v: 0, id: -1 })
  const onDown = (e: RPE<HTMLDivElement>) => {
    if (e.button !== 0) return
    const mode = s2.pick(e.clientX, e.clientY)
    if (!mode) return
    drag.current = { mode, x: e.clientX, t: performance.now(), v: 0, id: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (mode === 'cap') {
      s2.twisting = true
      s2.tween = null
      s2.raw = s2.cap.x
    } else {
      s2.spinning = true
      s2.spin.v = 0
    }
    root.current!.classList.add('dragging')
  }
  const onMove = (e: RPE<HTMLDivElement>) => {
    const d = drag.current
    if (!d.mode && e.pointerType === 'mouse') {
      const over = s2.pick(e.clientX, e.clientY)
      root.current!.dataset.over = over ?? ''
    }
    if (!d.mode || e.pointerId !== d.id) return
    const now = performance.now()
    const dx = e.clientX - d.x
    const dt = Math.max(1, now - d.t) / 1000
    d.x = e.clientX
    d.t = now
    if (d.mode === 'cap') {
      // drag left to unscrew; the thread stops at seated (0) and at free (270)
      s2.raw = clamp(s2.raw - dx * D2.degPerPx, 0, 270)
    } else {
      const da = dx * D2.spinPerPx
      s2.spin.x += da
      d.v = d.v * 0.6 + (da / dt) * 0.4
    }
  }
  const onUp = (e: RPE<HTMLDivElement>) => {
    const d = drag.current
    if (!d.mode || e.pointerId !== d.id) return
    if (d.mode === 'cap') s2.twisting = false
    else {
      s2.spinning = false
      s2.spin.v = REDUCED || performance.now() - d.t > 80 ? 0 : clamp(d.v, -8, 8)
    }
    d.mode = null
    root.current!.classList.remove('dragging')
  }
  const turnQuarter = () => {
    const from = s2.cap.x
    const at = Math.round(from / 90) * 90
    const to = at >= 270 ? 0 : at + 90
    s2.tween = { from, to, t0: performance.now(), dur: to === 0 ? 0.9 : 0.42 }
  }

  const B = FRAME === 'b'
  return (
    <div ref={root} className={`ld d2 frame-${FRAME}${MOTION ? ' motion' : ''}`}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <div className="ld-stage">
        <Canvas
          dpr={LITE ? [1, 1.5] : [1, 2]}
          shadows={{ type: THREE.PCFShadowMap }}
          gl={{ antialias: true, alpha: true }}
          camera={{ fov: 26, near: 0.03, far: 12, position: [0, 0.27, 0.75] }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.NeutralToneMapping
            gl.outputColorSpace = THREE.SRGBColorSpace
          }}
        >
          <D2Scene />
        </Canvas>
      </div>
      <div className="d2-dusk" aria-hidden />

      <header className="d2-nav">
        <span className="d2-word">Datum 750</span>
        <button className="d2-cta" type="button">{D2_COPY.cta}</button>
      </header>

      {!B ? (
        <>
          <p className="d2-kicker">
            {D2_COPY.kicker}
            <span ref={loading} className="d2-loading"> · LOADING {String(Math.round(progress)).padStart(2, '0')}%</span>
          </p>
          <h1 className="d2-h1">
            {D2_COPY.h1.map((l, i) => (
              <span key={l} className="line desk"><span className="inner" style={{ transitionDelay: `${i * 80}ms` }}>{l}</span></span>
            ))}
            {D2_COPY.h1Phone.map((l, i) => (
              <span key={l} className="line phone" aria-hidden><span className="inner" style={{ transitionDelay: `${i * 80}ms` }}>{l}</span></span>
            ))}
          </h1>
          <p className="d2-lede ui">{D2_COPY.lede}</p>
          <div className="d2-turn" ref={(el) => void (ui2.control = el)}>
            <div className="ui">
            <button type="button" className="d2-turn-btn" onClick={turnQuarter} aria-label={D2_COPY.turnButton} ref={(el) => void (ui2.turnBtn = el)}>
              <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden>
                <circle cx="22" cy="22" r="17" className="track" />
                <circle cx="22" cy="22" r="17" className="fill" ref={(el) => void (ui2.ring = el)}
                  style={{ strokeDasharray: RING_C, strokeDashoffset: RING_C }} />
              </svg>
              <span className="txt">
                <span className="count mono" ref={(el) => void (ui2.counter = el)} aria-live="polite">0/3</span>
                <span className="label" ref={(el) => void (ui2.turnLabel = el)}>{D2_COPY.turnButton}</span>
                <span className="hint" ref={(el) => void (ui2.turnHint = el)}>{D2_COPY.turnHint}</span>
              </span>
            </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="d2-copyB">
            <h2 className="d2-h2">{D2_COPY.h2}</h2>
            <p className="d2-body">{D2_COPY.body}</p>
          </div>
          <svg className="d2-leaders" aria-hidden>
            {CALLOUTS_D2.map((c, i) => (
              <g key={c.name}>
                <path className="leader" ref={(el) => {
                  if (el) ui2.labels[i] = { ...(ui2.labels[i] ?? { el: null!, head: null! }), leader: el }
                }} />
                <path className="head" ref={(el) => {
                  if (el) ui2.labels[i] = { ...(ui2.labels[i] ?? { el: null!, leader: null! }), head: el }
                }} />
              </g>
            ))}
            <circle className="loupe-rim" ref={(el) => void (loupeUI.rim = el)} cx={-500} cy={-500} r={1} />
          </svg>
          <ul className="d2-labels" aria-label="Parts">
            {CALLOUTS_D2.map((c, i) => (
              <li key={c.name} className={`side-${c.side}`} ref={(el) => {
                if (el) ui2.labels[i] = { ...(ui2.labels[i] ?? { leader: null!, head: null! }), el }
              }}>
                <span className="name">{c.name}</span>
                <span className="mat mono">{c.material}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Grain />
    </div>
  )
}
