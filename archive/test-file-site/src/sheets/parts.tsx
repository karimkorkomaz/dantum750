// Shared sheet furniture: header, title block, chart SVG, axis. Same positions on every sheet, so the
// turn reads as a new sheet in the same file (Piccolo's six things that stay put).
import { Fragment } from 'react'
import { HEADER, SHEET1, SHEET2, SHEET3 } from '../content/copy'
import { outsidePath, penPath } from '../chart'
import { NAV_AT } from '../motion/scrollMap'
import { scrollToScreens } from '../motion/scroll'
import type { Layout } from '../store'

export function Header({ active }: { active: 1 | 2 | 3 }) {
  return (
    <header className="hdr mono">
      <span className="brand">
        <b>{HEADER.brand[0]}</b> · {HEADER.brand[1]} · {HEADER.brand[2]}
      </span>
      <nav aria-label={HEADER.navLabel}>
        {HEADER.nav.map((label, i) => (
          <a
            key={label}
            href={`#sheet-${i + 1}`}
            aria-current={i + 1 === active ? 'page' : undefined}
            className={i + 1 === active ? 'on' : undefined}
            onClick={(e) => {
              e.preventDefault()
              scrollToScreens(NAV_AT[i])
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}

export function TitleBlock({ rows, phone }: { rows: [string, string][]; phone: boolean }) {
  // phones: the three fields that change between sheets (Sheet, Status, Scale/Finish)
  const shown = phone ? [rows[1], rows[2], rows[5][0] === 'Scale' && rows[4][0] === 'Finish' ? rows[4] : rows[5]] : rows
  return (
    <div className="tb mono">
      {shown.map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          {k === 'Status' ? <span className="acc">{v}</span> : v}
        </div>
      ))}
    </div>
  )
}

export function Axis({ L }: { L: Layout }) {
  const every = L.phone ? 6 : 3
  const ticks: number[] = []
  for (let h = 0; h <= 24; h += every) ticks.push(h)
  return (
    <Fragment>
      <p className="axis-title mono" aria-hidden="true">
        {SHEET1.axisTitle}
      </p>
      <div className="axis mono" aria-hidden="true">
        {ticks.map((h) => {
          const x = (h / 24) * L.w
          const style =
            h === 0 ? { left: 8 } : h === 24 ? { right: 8 } : { left: x, transform: 'translateX(-50%)' }
          return (
            <span key={h} style={style}>
              {String(h).padStart(2, '0')}
            </span>
          )
        })}
      </div>
    </Fragment>
  )
}

type ChartProps = {
  L: Layout
  sheet: 1 | 2 | 3
  penClipRef?: (el: SVGRectElement | null) => void
  blotRef?: (el: SVGEllipseElement | null) => void
}

export function Chart({ L, sheet, penClipRef, blotRef }: ChartProps) {
  const pen = penPath(L, sheet === 3 ? L.endX : L.w)
  const top = L.phone ? 56 : 70
  const bottom = L.svh - (L.phone ? 36 : 52)
  const colW = L.w / L.cols
  const clipId = `pen-clip-${sheet}`
  if (sheet === 2) {
    const inset = L.phone ? 6 : 16
    return (
      <svg className="chart" width={L.w} height={L.lvh} viewBox={`0 0 ${L.w} ${L.lvh}`} aria-hidden="true">
        <rect x={inset} y={inset} width={L.w - inset * 2} height={L.svh - inset * 2} fill="none" stroke="#F2EEE4" strokeWidth="1" />
        <path d={`M${L.axisX},${top + 12}V${L.datumY + 10}`} stroke="#A9B8D6" strokeWidth="0.9" strokeDasharray="18 4 3 4" fill="none" />
        <path d={pen} fill="none" stroke="#FF8F84" strokeWidth="2.2" strokeLinecap="round" />
        {L.phone ? (
          <text x={14} y={L.datumY + 17} textAnchor="start" className="svg-mono" fill="#FF8F84" fontSize="10">
            {SHEET2.datum}
          </text>
        ) : (
          <text x={L.w - 36} y={L.datumY - 12} textAnchor="end" className="svg-mono" fill="#FF8F84">
            {SHEET2.datum}
          </text>
        )}
      </svg>
    )
  }
  const reveal = sheet === 1
  return (
    <svg
      className="chart"
      width={L.w}
      height={L.lvh}
      viewBox={`0 0 ${L.w} ${L.lvh}`}
      role="img"
      aria-label={SHEET1.chartLabel}
    >
      {reveal && (
        <defs>
          <clipPath id={clipId}>
            <rect ref={penClipRef} x="0" y="0" width={L.w} height={L.lvh} />
          </clipPath>
        </defs>
      )}
      <g stroke="#DCD5C6" strokeWidth="1">
        {Array.from({ length: L.cols - 1 }, (_, i) => (
          <line key={i} x1={(i + 1) * colW} x2={(i + 1) * colW} y1={top} y2={bottom} />
        ))}
      </g>
      <g clipPath={reveal ? `url(#${clipId})` : undefined}>
        {/* phones: sheet 3's text column is too full for the day's line to run behind it */}
        {!(L.phone && sheet === 3) && (
          <path d={outsidePath(L)} fill="none" stroke="#5C5A55" strokeWidth="1.2" strokeDasharray="2 5" />
        )}
        <path d={pen} fill="none" stroke="#B4281F" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {reveal && <ellipse ref={blotRef} cx="5" cy={L.datumY} rx="4.2" ry="3.3" fill="#B4281F" />}
      {sheet === 3 && (
        <g>
          <path d={`M${L.endX},${L.datumY - (L.phone ? 0 : 14)}V${L.datumY + 14}`} stroke="#B4281F" strokeWidth="2" />
          {L.phone ? (
            <text x={L.w - 16} y={L.datumY + 26} textAnchor="end" className="svg-mono" fill="#B4281F">
              {SHEET3.endLabel}
            </text>
          ) : (
            <text x={L.endX - 8} y={L.datumY - 12} textAnchor="end" className="svg-mono" fill="#B4281F">
              {SHEET3.endLabel}
            </text>
          )}
        </g>
      )}
    </svg>
  )
}

// Layout-blue dye mottle: rendered once to a small canvas (an SVG turbulence filter would re-rasterise
// on every frame of the clip-path turn). It only darkens the blue, so text contrast can only rise.
let mottleUrl = ''
export function mottle() {
  if (mottleUrl) return mottleUrl
  const c = document.createElement('canvas')
  c.width = 480
  c.height = 300
  const ctx = c.getContext('2d')!
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (const [gw, gh, a] of [[12, 8, 0.22], [36, 22, 0.12], [96, 60, 0.06]] as const) {
    const s = document.createElement('canvas')
    s.width = gw
    s.height = gh
    const sc = s.getContext('2d')!
    const img = sc.createImageData(gw, gh)
    for (let i = 0; i < gw * gh; i++) {
      img.data[i * 4] = 10
      img.data[i * 4 + 1] = 22
      img.data[i * 4 + 2] = 58
      img.data[i * 4 + 3] = Math.round(rnd() * 255 * a * 2.2)
    }
    sc.putImageData(img, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(s, 0, 0, c.width, c.height)
  }
  mottleUrl = c.toDataURL('image/png')
  return mottleUrl
}
