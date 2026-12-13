// The chart: one seeded pen path shared by all three sheets ("literally the same pen line"), and the
// concept outside-temperature day. All in layout px.
import type { Layout } from './store'

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647 - 0.5
  }
}

// Concept day: 14 °C at 05:00, peak 31 °C at 14:00 (handoffs/05-gohan-copy.md)
export function outsideT(h: number) {
  if (h >= 5 && h <= 14) return 14 + (17 * (1 - Math.cos((Math.PI * (h - 5)) / 9))) / 2
  const t = ((h < 5 ? h + 24 : h) - 14) / 15
  return 31 - (17 * (1 - Math.cos(Math.PI * t))) / 2
}
export const INSIDE_T = 4

const yOfT = (L: Layout, T: number) => L.datumY - ((T - INSIDE_T) * (L.datumY - L.peakY)) / (31 - INSIDE_T)

// Pen: seeded tremor, calmer under the bottle's foot so the base visibly stands on the line.
export function penPath(L: Layout, x1 = L.w) {
  const r = seeded(3)
  const foot = L.halfW * 1.1
  let d = ''
  for (let x = 2; x <= x1 + 4; x += 4) {
    const xx = Math.min(x, x1)
    const near = Math.abs(xx - L.axisX) < foot ? 0.15 : 1
    const y = L.datumY + near * (r() * 1.6 + Math.sin(xx / 37) * 0.6)
    d += (d ? 'L' : 'M') + xx.toFixed(1) + ',' + y.toFixed(2)
    if (xx >= x1) break
  }
  return d
}

export function outsidePath(L: Layout) {
  const r = seeded(7)
  let d = ''
  for (let x = -10; x <= L.w + 10; x += 6) {
    const h = (Math.max(0, x) / L.w) * 24
    const y = yOfT(L, outsideT(h % 24)) + r() * 2.2
    d += (d ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1)
  }
  return d
}

export const hh = (h: number) => String(h).padStart(2, '0') + ':00'
