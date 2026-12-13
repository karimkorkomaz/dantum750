// D1 page: the canvas stage plus the HTML type, readings, hour rail and (Frame B) the part labels.
import { useEffect, useLayoutEffect, useRef, type PointerEvent as RPE, type KeyboardEvent } from 'react'
import { Canvas } from '@react-three/fiber'
import { loupeUI } from '../../shared/Loupe'
import { useProgress } from '@react-three/drei'
import * as THREE from 'three'
import { D1Scene } from './D1Scene'
import { CALLOUTS_D1, D1_COPY } from './copy'
import { s1, ui1 } from './store'
import { D1 } from '../motion/curves'
import { FRAME, LITE, MOTION, REDUCED } from '../shared/params'
import { Grain } from '../../shared/Grain'

// dev-only hook for QA: state, fps samples (dt per frame)
if (import.meta.env.DEV) (window as unknown as { __ld: unknown }).__ld = s1

function useEntranceClasses(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current!
    if (!MOTION || REDUCED) {
      el.classList.add('h1-in', 'ui-in', 'labels-in')
      return
    }
    let raf = 0
    const tick = () => {
      if (s1.t >= 1.6) el.classList.add('h1-in')
      if (s1.t >= 2.4) el.classList.add('ui-in', 'labels-in')
      if (s1.t < 2.5) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [root])
}

function Loading() {
  const { progress } = useProgress()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const id = setTimeout(() => ref.current?.classList.add('show'), 3000)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    const id = setInterval(() => s1.ready && ref.current?.classList.add('gone'), 100)
    return () => clearInterval(id)
  }, [])
  return (
    <div ref={ref} className="d1-loading mono" aria-live="polite">
      LOADING {String(Math.round(progress)).padStart(2, '0')}%
    </div>
  )
}

export default function D1App() {
  const root = useRef<HTMLDivElement>(null)
  const h1 = useRef<HTMLHeadingElement>(null)
  const probe = useRef<HTMLSpanElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  useEntranceClasses(root)

  useLayoutEffect(() => {
    ui1.root = root.current
    ui1.h1 = h1.current
    // the h1 stands on Datum A: measure where the baseline of "twice." sits inside the h1 box
    const measure = () => {
      if (!h1.current || !probe.current) return
      const base = probe.current.getBoundingClientRect().bottom - h1.current.getBoundingClientRect().top
      root.current!.style.setProperty('--h1-base', base.toFixed(2) + 'px')
    }
    measure()
    document.fonts.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // ---- input: drag the day anywhere on the stage, drag the bottle to spin it ----
  const drag = useRef<{ mode: 'day' | 'spin' | null; x: number; t: number; v: number; id: number }>({ mode: null, x: 0, t: 0, v: 0, id: -1 })
  const onDown = (e: RPE<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest('.d1-nav')) return
    const mode = s1.pickBottle(e.clientX, e.clientY) ? 'spin' : 'day'
    drag.current = { mode, x: e.clientX, t: performance.now(), v: 0, id: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (mode === 'spin') {
      s1.spinning = true
      s1.spin.v = 0
    } else {
      s1.dragDay = true
      s1.hourV = 0
    }
    root.current!.classList.add('dragging')
  }
  const onMove = (e: RPE<HTMLDivElement>) => {
    const d = drag.current
    // hover cursor: the ring over the bottle
    if (!d.mode && e.pointerType === 'mouse') {
      const over = s1.pickBottle(e.clientX, e.clientY)
      root.current!.classList.toggle('over-bottle', over)
    }
    if (cursor.current) cursor.current.style.transform = `translate3d(${e.clientX - 14}px, ${e.clientY - 14}px, 0)`
    if (!d.mode || e.pointerId !== d.id) return
    const now = performance.now()
    const dx = e.clientX - d.x
    const dt = Math.max(1, now - d.t) / 1000
    d.x = e.clientX
    d.t = now
    if (d.mode === 'day') {
      const dh = dx * D1.hourPerPx
      s1.hour += dh
      d.v = d.v * 0.6 + (dh / dt) * 0.4
      s1.lastInput = now
    } else {
      const da = dx * D1.spinPerPx
      s1.spin.x += da
      d.v = d.v * 0.6 + (da / dt) * 0.4
      s1.lastSpin = now
    }
  }
  const onUp = (e: RPE<HTMLDivElement>) => {
    const d = drag.current
    if (!d.mode || e.pointerId !== d.id) return
    const stale = performance.now() - d.t > 80
    if (d.mode === 'day') {
      s1.dragDay = false
      s1.hourV = REDUCED || stale ? 0 : THREE.MathUtils.clamp(d.v, -12, 12)
      s1.lastInput = performance.now()
    } else {
      s1.spinning = false
      s1.spin.v = REDUCED || stale ? 0 : THREE.MathUtils.clamp(d.v, -D1.spinMax, D1.spinMax)
      s1.lastSpin = performance.now()
    }
    d.mode = null
    root.current!.classList.remove('dragging')
  }

  const onRailKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 3 : 1
    let h = s1.hour
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') h = Math.floor(h + 1e-3) + step
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') h = Math.ceil(h - 1e-3) - step
    else if (e.key === 'Home') h = 0
    else if (e.key === 'End') h = 24
    else return
    e.preventDefault()
    s1.hour = Math.min(24, Math.max(0, h))
    s1.hourV = 0
    s1.lastInput = performance.now()
  }

  const B = FRAME === 'b'
  return (
    <div ref={root} className={`ld d1 frame-${FRAME}${MOTION ? ' motion' : ''}`}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
      onPointerLeave={() => root.current?.classList.remove('over-bottle')}>
      <div className="ld-stage">
        <Canvas
          dpr={LITE ? [1, 1.5] : [1, 2]}
          shadows={{ type: THREE.PCFShadowMap }}
          gl={{ antialias: true, alpha: true }}
          camera={{ fov: 22, near: 0.05, far: 30, position: [0, 0.137, 0.95] }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.NeutralToneMapping
            gl.outputColorSpace = THREE.SRGBColorSpace
          }}
        >
          <D1Scene />
        </Canvas>
      </div>

      <header className="d1-nav">
        <span className="d1-word">Datum 750</span>
        <span className="d1-nav-r">
          <span className="d1-concept">Concept</span>
          <button className="d1-cta" type="button">{D1_COPY.cta}</button>
        </span>
      </header>

      {!B ? (
        <>
          <h1 ref={h1} className="d1-h1">
            <span className="mask lead"><span className="inner">{D1_COPY.leadIn}</span></span>
            <span className="mask disp"><span className="inner">{D1_COPY.display[0]}</span></span>
            <span className="mask disp">
              <span className="inner">{D1_COPY.display[1]}</span>
              <span ref={probe} className="probe" aria-hidden />
            </span>
          </h1>
          <p className="d1-lede ui">{D1_COPY.lede}</p>
          <dl className="d1-read mono ui" aria-label="Readings, concept figures">
            <div><dt>Outside</dt><dd ref={(el) => void (ui1.outside = el)}>22.0 °C</dd></div>
            <div className="red"><dt>Inside</dt><dd>4.0 °C</dd></div>
            <div className="hour"><dt className="sr">Time</dt><dd ref={(el) => void (el && (ui1.hourEl[0] = el))}>09:00</dd></div>
          </dl>
          <div
            ref={(el) => void (ui1.rail = el)}
            className="d1-rail ui"
            role="slider"
            tabIndex={0}
            aria-label="Time of day"
            aria-valuemin={0}
            aria-valuemax={24}
            aria-valuenow={9}
            onKeyDown={onRailKey}
            onPointerEnter={() => (s1.railHover = true)}
            onPointerLeave={() => (s1.railHover = false)}
          >
            <div className="track" />
            {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
              <span key={h} className="tick mono" style={{ left: `${(h / 24) * 100}%` }}>{String(h).padStart(2, '0')}</span>
            ))}
            <div className="thumb" ref={(el) => void (ui1.thumb = el)} />
          </div>
        </>
      ) : (
        <>
          <div className="d1-copyB">
            <h2 className="d1-h2">{D1_COPY.h2}</h2>
            <p className="d1-body">{D1_COPY.body}</p>
          </div>
          <span className="d1-datum mono" ref={(el) => void (ui1.datumA = el)}>{D1_COPY.datum}</span>
          <svg className="d1-leaders" aria-hidden>
            {CALLOUTS_D1.map((c, i) => (
              <g key={c.node} className={c.accent ? 'red' : ''}>
                <path className="leader" ref={(el) => {
                  if (!el) return
                  ui1.labels[i] = { ...(ui1.labels[i] ?? { el: null!, head: null! }), leader: el }
                }} />
                <path className="head" ref={(el) => {
                  if (!el) return
                  ui1.labels[i] = { ...(ui1.labels[i] ?? { el: null!, leader: null! }), head: el }
                }} />
              </g>
            ))}
            <g className="loupe">
              <circle className="rim" ref={(el) => void (loupeUI.rim = el)} cx={-500} cy={-500} r={1} />
              <path className="leader" ref={(el) => void (loupeUI.leader = el)} />
              <path className="head" ref={(el) => void (loupeUI.head = el)} />
            </g>
          </svg>
          <p className="d1-loupe-cap" ref={(el) => void (loupeUI.cap = el)}>
            <span className="name">{D1_COPY.loupeName}</span>
            <span className="mat mono">{D1_COPY.loupeMat}</span>
          </p>
          <ul className="d1-labels" aria-label="Parts">
            {CALLOUTS_D1.map((c, i) => (
              <li key={c.node} className={c.accent ? 'red' : ''} style={{ transitionDelay: `${i * 90}ms` }} ref={(el) => {
                if (!el) return
                ui1.labels[i] = { ...(ui1.labels[i] ?? { leader: null!, head: null! }), el }
              }}>
                <span className="name">{c.name}</span>
                <span className="mat mono">{c.material}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="d1-fine mono">{D1_COPY.concept}</p>
      <div ref={cursor} className="d1-cursor" aria-hidden>
        <svg viewBox="0 0 28 28" width="28" height="28">
          <circle cx="14" cy="14" r="12.5" fill="none" stroke="#EDEAE3" strokeWidth="1.2" />
          <path d="M5.5 14l3-2.6v5.2zM22.5 14l-3-2.6v5.2z" fill="#EDEAE3" />
        </svg>
      </div>
      <Loading />
      <Grain />
    </div>
  )
}
