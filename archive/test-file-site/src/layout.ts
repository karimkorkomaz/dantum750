// Layout: one function turns the viewport + the model's real proportions into the numbers that BOTH
// the chart SVG and the 3D scene use, so the bottle's base lands exactly on the red line.
// Everything is in CSS px from the stage's top-left; the orthographic camera uses the same units.
import { DRAWING_SCALE, store, type Layout } from './store'

let probeS: HTMLDivElement | null = null
let probeL: HTMLDivElement | null = null
function probe(h: string) {
  const d = document.createElement('div')
  d.style.cssText = `position:fixed;top:0;left:0;width:0;height:100vh;height:${h};visibility:hidden;pointer-events:none`
  document.body.appendChild(d)
  return d
}
// Small viewport (toolbars shown) and large viewport. Stable while a mobile toolbar animates.
export function viewportHeights() {
  probeS ??= probe('100svh')
  probeL ??= probe('100lvh')
  const svh = probeS.offsetHeight || window.innerHeight
  const lvh = Math.max(svh, probeL.offsetHeight || window.innerHeight)
  return { svh, lvh }
}

export const isPhoneSize = (w: number, h: number) => w < 700 || (w < 1000 && h > w * 1.15)

export function computeLayout(): Layout {
  const w = document.documentElement.clientWidth || window.innerWidth
  const { svh, lvh } = viewportHeights()
  const phone = isPhoneSize(w, svh)
  const m = store.model
  const aspect = m.radiusM / m.heightM // half width / height
  const exploded = m.explodedM / m.heightM

  if (!phone) {
    const datumY = Math.round(svh * 0.7667) // sketch: 690 of 900
    const axisX = Math.round(w * 0.625) // sketch: 900 of 1440
    const topClear = 70 // below the header: the exploded stack at drawing scale must clear it
    const heroH = Math.min(svh * 0.618, (datumY - topClear) / (exploded * DRAWING_SCALE))
    const halfW = heroH * aspect
    const copyW = Math.max(300, Math.min(580, axisX - halfW - 56 - 64))
    return {
      w, svh, lvh, phone, cols: 24, datumY, axisX, heroH, pxPerM: heroH / m.heightM, halfW,
      peakY: datumY - svh * 0.36, endX: w - 60, copyW,
      labelX: axisX + halfW * DRAWING_SCALE + 96,
    }
  }
  // Phone: text column on the left, bottle standing at the right; 12 two-hour columns.
  const datumY = Math.round(svh * 0.8)
  const topClear = 118 // header (2 rows) + eyebrow; labels clamp below the heading separately
  let heroH = Math.min(svh * 0.51, (datumY - topClear) / (exploded * DRAWING_SCALE))
  heroH = Math.min(heroH, (w * 0.27) / aspect / 2) // never wider than ~27% of the screen
  const halfW = heroH * aspect
  const axisX = Math.round(w - 18 - halfW)
  return {
    w, svh, lvh, phone, cols: 12, datumY, axisX, heroH, pxPerM: heroH / m.heightM, halfW,
    peakY: datumY - svh * 0.17, endX: w - 10, copyW: Math.floor(axisX - halfW - 16 - 14),
    labelX: 16,
  }
}

export function applyLayout() {
  const L = computeLayout()
  store.layout = L
  store.dirty = true
  const s = document.documentElement.style
  s.setProperty('--svh', `${L.svh}px`)
  s.setProperty('--lvh', `${L.lvh}px`)
  s.setProperty('--datum-y', `${L.datumY}px`)
  s.setProperty('--axis-x', `${L.axisX}px`)
  s.setProperty('--copy-w', `${L.copyW}px`)
  document.documentElement.classList.toggle('is-phone', L.phone)
  return L
}

// React side: components that draw from the layout (chart, axis) re-render only on resize.
import { useSyncExternalStore } from 'react'
const listeners = new Set<() => void>()
export function relayout() {
  applyLayout()
  listeners.forEach((fn) => fn())
}
export function useLayout(): Layout {
  return useSyncExternalStore(
    (fn) => (listeners.add(fn), () => void listeners.delete(fn)),
    () => store.layout,
  )
}
