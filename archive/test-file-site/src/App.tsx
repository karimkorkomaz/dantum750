import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CALLOUTS, FINISHES, FOOTER, FOOTNOTE, SHEET1, SHEET2, SHEET3, type FinishId } from './content/copy'
import { registerDirectorDom, setFinish, cutTo } from './motion/director'
import { registerEntranceDom, replayEntrance, startEntrance } from './motion/entrance'
import { TRACK_SCREENS } from './motion/scrollMap'
import { refreshScroll, scrollToScreens, startScroll } from './motion/scroll'
import { invalidateLabelMetrics, registerLabelDom } from './labels'
import { relayout, useLayout } from './layout'
import { store } from './store'
import { Axis, Chart, Header, TitleBlock, mottle } from './sheets/parts'

const Scene = lazy(() => import('./scene/Scene')) // three.js lives in this chunk only

export default function App() {
  const L = useLayout()
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const s1 = useRef<HTMLElement>(null)
  const s2 = useRef<HTMLElement>(null)
  const s3 = useRef<HTMLElement>(null)
  const carriage = useRef<HTMLDivElement>(null)
  const copy1 = useRef<HTMLDivElement>(null)
  const readings = useRef<(HTMLElement | null)[]>([])
  const h2 = useRef<HTMLHeadingElement>(null)
  const [finish, setFinishState] = useState<FinishId>('raw')
  const [log, setLog] = useState({ hour: 6, name: 'Raw Steel', count: 0 })
  const [show3d, setShow3d] = useState(false)

  // DOM the motion modules write to directly
  useLayoutEffect(() => {
    registerDirectorDom({ stage: stage.current!, sheets: [s1.current!, s2.current!, s3.current!], carriage: carriage.current! })
    registerEntranceDom({
      copy: copy1.current!,
      readings: readings.current as HTMLElement[],
    })
  }, [])

  // scroll + clock; entrance starts after fonts so the pen and the type arrive together
  useEffect(() => {
    const stop = startScroll(track.current!)
    let started = false
    const go = () => {
      if (started) return
      started = true
      startEntrance(performance.now())
    }
    document.fonts.ready.then(go)
    const t = setTimeout(go, 1200)
    const onResize = () => {
      relayout()
      invalidateLabelMetrics()
      refreshScroll()
    }
    window.addEventListener('resize', onResize)
    return () => {
      stop()
      clearTimeout(t)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // deferred 3D: after first paint + fonts + idle (snippets/deferred-3d.md)
  useEffect(() => {
    let done = false
    const go = () => {
      if (!done) (done = true), setShow3d(true)
    }
    document.fonts.ready.then(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1000 })
      else setTimeout(go, 200)
    })
    const t = setTimeout(go, 2500)
    return () => clearTimeout(t)
  }, [])

  const pickFinish = (id: FinishId) => {
    const f = FINISHES.find((x) => x.id === id)!
    setFinishState(id)
    setFinish(id)
    setLog((l) => ({ hour: (l.hour + (l.count ? 1 : 0)) % 24, name: f.name, count: l.count + 1 }))
  }

  const runAgain = () => {
    scrollToScreens(0, true)
    cutTo(1)
    replayEntrance(performance.now())
    ;(document.querySelector('#h1') as HTMLElement | null)?.focus({ preventScroll: true })
  }

  const finishName = FINISHES.find((f) => f.id === finish)!.name
  const logTime = String(log.hour).padStart(2, '0') + ':00'

  return (
    <>
      <div id="track" ref={track} style={{ height: `calc(var(--svh) * ${TRACK_SCREENS})` }}>
        <div id="stage" ref={stage} data-sheet="1">
          {/* SHEET 1 · PROOF (paper) */}
          <section id="sheet-1" ref={s1} className="sheet paper s1" aria-labelledby="h1">
            <Chart
              L={L}
              sheet={1}
              penClipRef={(el) => el && registerEntranceDom({ penClip: el })}
              blotRef={(el) => el && registerEntranceDom({ blot: el })}
            />
            <Header active={1} />
            <div className="copy" ref={copy1}>
              <p className="eyebrow mono">{SHEET1.eyebrow}</p>
              <h1 id="h1" tabIndex={-1}>
                {SHEET1.h1[0]}
                <em>{SHEET1.h1[1]}</em>
              </h1>
              <p className="lede">{SHEET1.lede}</p>
              {L.phone && <p className="foot mono">{FOOTNOTE}</p>}
            </div>
            <div className="readings mono" aria-live="off">
              <span>{SHEET1.settled.outside[0]}</span>
              <span ref={(e) => void (readings.current[0] = e)}>{SHEET1.settled.outside[1]}</span>
              <b ref={(e) => void (readings.current[1] = e)}>{SHEET1.settled.outside[2]}</b>
              <span className="in">{SHEET1.settled.inside[0]}</span>
              <span className="in" ref={(e) => void (readings.current[2] = e)}>{SHEET1.settled.inside[1]}</span>
              <b className="in" ref={(e) => void (readings.current[3] = e)}>{SHEET1.settled.inside[2]}</b>
            </div>
            {!L.phone && <p className="foot mono">{FOOTNOTE}</p>}
            <Axis L={L} />
            <TitleBlock rows={SHEET1.tb} phone={L.phone} />
          </section>

          {/* SHEET 2 · DRAWING (layout blue) */}
          <section
            id="sheet-2"
            ref={s2}
            className="sheet blue s2"
            aria-labelledby="h2"
            style={{ clipPath: 'inset(0 100% 0 0)', backgroundImage: `url(${mottle()})` }}
          >
            <Chart L={L} sheet={2} />
            <Header active={2} />
            <div className="copy">
              <p className="eyebrow mono">{SHEET2.eyebrow}</p>
              <h2 id="h2" ref={h2}>
                {SHEET2.h2}
              </h2>
              <p className="body">{SHEET2.body}</p>
            </div>
            <p className="sr-only" role="img" aria-label={SHEET2.alt} />
            <TitleBlock rows={SHEET2.tb} phone={L.phone} />
          </section>

          {/* SHEET 3 · FINISHES (paper again) */}
          <section id="sheet-3" ref={s3} className="sheet paper s3" aria-labelledby="h3" style={{ clipPath: 'inset(0 100% 0 0)' }}>
            <Chart L={L} sheet={3} />
            <Header active={3} />
            <div className="copy">
              <p className="eyebrow mono">{SHEET3.eyebrow}</p>
              <h2 id="h3">
                {SHEET3.h2[0]}
                <em>{SHEET3.h2[1]}</em>
              </h2>
              <div className="finishes mono" role="group" aria-label={SHEET3.finishLabel}>
                {FINISHES.map((f) => (
                  <button key={f.id} type="button" aria-pressed={finish === f.id} onClick={() => pickFinish(f.id)}>
                    <span className="t">{finish === f.id ? logTime : '—'}</span>
                    <span className="chip" style={{ background: f.hex }} />
                    <span className="nm">{f.name}</span>
                    <span className="lg">{f.log}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="cta mono" onClick={runAgain}>
                {SHEET3.cta}
              </button>
              <p className="cta-note mono">{SHEET3.ctaNote}</p>
              {L.phone && <p className="foot mono">{FOOTNOTE}</p>}
            </div>
            <div className="readings log mono">
              <span>LOGGED · {logTime}</span>
              <b>FINISH SET · {log.name.toUpperCase()}</b>
            </div>
            <p className="sr-only" aria-live="polite">
              {log.count ? `Finish set · ${log.name}` : ''}
            </p>
            {!L.phone && <p className="foot mono">{FOOTNOTE}</p>}
            <Axis L={L} />
            <TitleBlock rows={SHEET3.tb(finishName)} phone={L.phone} />
          </section>

          {/* the leading edge of a sheet being laid (and the pen, during the entrance) */}
          <div className="carriage" ref={carriage} data-mode="off" aria-hidden="true">
            <i style={{ top: L.datumY - 4.5 }} />
          </div>

          <div className="gl" aria-hidden="true">
            <Suspense fallback={null}>{show3d && <Scene />}</Suspense>
          </div>

          <LabelsOverlay heading={h2} />
        </div>
      </div>
      <footer className="site-foot mono">{FOOTER}</footer>
    </>
  )
}

function LabelsOverlay({ heading }: { heading: React.RefObject<HTMLHeadingElement | null> }) {
  const L = useLayout()
  const root = useRef<SVGSVGElement>(null)
  const r = useRef({
    groups: [] as SVGGElement[], leaders: [] as SVGPathElement[], heads: [] as SVGPathElement[],
    dots: [] as SVGCircleElement[], line1: [] as SVGTextElement[], line2: [] as SVGTextElement[], line3: [] as SVGTextElement[],
  })
  const cap = useRef<SVGTextElement>(null)
  const dims = useRef<SVGGElement>(null)
  const dimPath = useRef<SVGPathElement>(null)
  const dimHeads = useRef<SVGPathElement>(null)
  const dimText = useRef<SVGTextElement>(null)
  const sectionText = useRef<SVGTextElement>(null)
  useLayoutEffect(() => {
    registerLabelDom({
      root: root.current!, ...r.current, cap: cap.current!, dims: dims.current!, dimPath: dimPath.current!,
      dimHeads: dimHeads.current!, dimText: dimText.current!, sectionText: sectionText.current!, heading: heading.current ?? undefined,
    })
    store.dirty = true
    return () => registerLabelDom(null)
  }, [heading])
  return (
    <svg ref={root} className={`labels ${L.phone ? 'is-phone' : ''}`} width={L.w} height={L.lvh} viewBox={`0 0 ${L.w} ${L.lvh}`} aria-hidden="true" visibility="hidden">
      {CALLOUTS.map((c, i) => {
        const ink = c.accent ? '#FF8F84' : '#F2EEE4'
        const sub = c.accent ? '#FF8F84' : '#A9B8D6'
        return (
          <g key={c.node} opacity="0" ref={(e) => void (e && (r.current.groups[i] = e))}>
            <path ref={(e) => void (e && (r.current.leaders[i] = e))} fill="none" stroke={ink} strokeWidth="1" />
            <path ref={(e) => void (e && (r.current.heads[i] = e))} fill={ink} />
            <circle ref={(e) => void (e && (r.current.dots[i] = e))} r="0" fill={ink} />
            <text ref={(e) => void (e && (r.current.line1[i] = e))} className="l1" fill={ink}>
              {c.name}
            </text>
            <text ref={(e) => void (e && (r.current.line2[i] = e))} className="l2" fill={sub}>
              {c.material}
            </text>
            <text ref={(e) => void (e && (r.current.line3[i] = e))} className="l2" fill={sub} />
          </g>
        )
      })}
      <text ref={cap} className="l1" fill="#F2EEE4" opacity="0" />
      <g ref={dims} opacity="0">
        <path ref={dimPath} fill="none" stroke="#F2EEE4" strokeWidth="1" />
        <path ref={dimHeads} fill="#F2EEE4" />
        <text ref={dimText} className="l1" textAnchor="middle" fill="#F2EEE4">
          {SHEET2.diameter(Math.round(store.model.radiusM * 2000))}
        </text>
        <text ref={sectionText} className="l2" textAnchor="middle" fill="#A9B8D6">
          {SHEET2.sectionTitle}
        </text>
      </g>
    </svg>
  )
}
