// THE ENTRANCE (Goku owns this module).
//   0. First paint: the words are already there (eyebrow, h1, lede, footnote, title block). The
//      chart is blank paper: no pen line, no outside line; the readings sit at 00:00. Readable first:
//      the headline makes the claim, and the pen then proves it. (It is also the LCP element, so it
//      must not wait for the animation.)
//   1. The pen touches down at 00:00 (ink blot) and draws 24 h at one hour per tick (linear);
//      the readings tick hour by hour with it.
//   2. When the pen reaches the bottle's column (and the model is in), the bottle rises from its base
//      like mercury: a linear reveal of the 3D layer from the red line up. The reveal is a screen-space
//      clip of the canvas, not a 3D clip plane: in this square-on orthographic elevation the two look
//      the same from outside, but a 3D plane cuts the hollow body open and shows its pale inside wall.
//   3. When the pen lifts, the readings settle on the day's contrast.
// "Run the test again" calls replayEntrance(): the pen and the rise run again; the copy stays.
// Reduced motion: none of this; everything is shown settled.
// Fallbacks: the entrance starts on fonts.ready or after 1.2 s (App.tsx). If the model never
// arrives, the pen and readings still complete and the page is fully usable without the bottle.
import { SHEET1 } from '../content/copy'
import { hh, INSIDE_T, outsideT } from '../chart'
import { store } from '../store'
import { clock, ENTRANCE_DELAY_MS, PEN_MS, RISE_MS } from './clock'
import { clamp01 } from './ease'

const dom: {
  penClip?: SVGRectElement // reveals pen + outside line on sheet 1
  blot?: SVGElement
  readings?: HTMLElement[] // [outTime, outValue, inTime, inValue]
  copy?: HTMLElement // sheet 1 text block (kept for the API; it is visible from first paint)
  gl?: HTMLElement // the 3D layer, clipped from the top during the rise
} = {}

let t0 = -1 // pen start (ms, performance.now clock)
let armed = false // the pen is waiting to start (blank chart shown)
let riseAt = -1
let lastHour = -2
let writtenClip = ''
let started = false // startEntrance has run at least once

export const registerEntranceDom = (d: Partial<typeof dom>) => {
  Object.assign(dom, d)
  dom.gl ??= (document.querySelector('#stage .gl') as HTMLElement | null) ?? undefined
  // Before the entrance starts (first paint, waiting for fonts), show a blank chart rather than the
  // finished one: drawing a line that was already there would read as a rewind.
  if (!store.reduced && t0 < 0 && !started) {
    armed = true
    store.pen = 0
    store.rise = 0
    if (dom.penClip) dom.penClip.setAttribute('width', '0')
    if (dom.blot) dom.blot.style.opacity = '0'
    setReadingsHour(0)
    writeRise()
  }
}

export function startEntrance(_now?: number) {
  const now = clock.now // the motion clock (equals performance.now() outside dev slow-motion)
  started = true
  if (store.reduced) {
    armed = false
    store.pen = 1
    store.rise = 1
    if (dom.penClip && store.layout) dom.penClip.setAttribute('width', String(store.layout.w + 2))
    if (dom.blot) dom.blot.style.opacity = '1'
    settleReadings()
    writeRise()
    store.dirty = true
    return
  }
  t0 = now + ENTRANCE_DELAY_MS
  armed = true
  riseAt = -1
  lastHour = -2
  store.pen = 0
  store.rise = 0
  store.dirty = true
  if (dom.penClip) dom.penClip.setAttribute('width', '0')
  if (dom.blot) dom.blot.style.opacity = '0'
  setReadingsHour(0)
  writeRise()
}
export const replayEntrance = (now?: number) => startEntrance(now)

export function tickEntrance(now: number) {
  if (t0 < 0) {
    if (armed) {
      // waiting for fonts: keep the chart blank and the 3D layer hidden, even through relayouts
      if (dom.penClip && dom.penClip.getAttribute('width') !== '0') dom.penClip.setAttribute('width', '0')
      writeRise()
    }
    return
  }
  const L = store.layout
  if (!L) return
  // 1. pen
  const pen = clamp01((now - t0) / PEN_MS)
  if (pen !== store.pen) {
    store.pen = pen
    store.dirty = true
  }
  if (dom.penClip) dom.penClip.setAttribute('width', String(Math.max(0, pen * L.w + 2)))
  if (dom.blot) dom.blot.style.opacity = now >= t0 ? '1' : '0'
  const hour = pen >= 1 ? 99 : Math.floor(pen * 24)
  if (hour !== lastHour) {
    lastHour = hour
    if (hour === 99) settleReadings()
    else setReadingsHour(Math.max(0, hour))
  }
  // 2. rise: when the pen reaches the bottle's column and the model has compiled
  const bottlePen = L.axisX / L.w
  if (riseAt < 0 && pen >= bottlePen && store.modelReady) riseAt = now
  if (riseAt >= 0) store.rise = clamp01((now - riseAt) / RISE_MS)
  writeRise()
  // done; if the model is late, keep ticking after the pen lifts so the rise starts on arrival
  if (pen >= 1 && store.rise >= 1) (t0 = -1), (armed = false)
}

/** The 3D layer is revealed from the red line upward. rise = 1: no clip at all. */
function writeRise() {
  const L = store.layout
  if (!dom.gl || !L) return
  let c = 'none'
  if (store.rise < 1) {
    // top of the visible band, in stage px; 2 px below the line keeps the base hidden at rise 0
    const top = L.datumY + 2 - store.rise * (L.heroH + 4)
    c = `inset(${top.toFixed(1)}px 0 0 0)`
  }
  if (c !== writtenClip) {
    writtenClip = c
    dom.gl.style.clipPath = c === 'none' ? '' : c
  }
}

// refs can be null for a moment (StrictMode re-attaches them in dev); skip that frame
const readingEls = () => (dom.readings && dom.readings.every(Boolean) && dom.readings.length === 4 ? dom.readings : null)

function setReadingsHour(hour: number) {
  const r = readingEls()
  if (!r) return
  const [ot, ov, it, iv] = r
  ot.textContent = it.textContent = hh(hour)
  ov.textContent = outsideT(hour % 24).toFixed(1) + ' °C'
  iv.textContent = INSIDE_T.toFixed(1) + ' °C*'
}

function settleReadings() {
  const r = readingEls()
  if (!r) return
  const [ot, ov, it, iv] = r
  ot.textContent = SHEET1.settled.outside[1]
  ov.textContent = SHEET1.settled.outside[2]
  it.textContent = SHEET1.settled.inside[1]
  iv.textContent = SHEET1.settled.inside[2]
}
