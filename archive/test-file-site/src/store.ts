// One mutable store. GSAP's ticker (director + entrance) writes it; the R3F frame loop and the DOM
// overlay read it. No React re-render per frame.
import type { FinishId } from './content/copy'

export type Layout = {
  w: number // stage width, CSS px
  svh: number // always-visible height (toolbars shown)
  lvh: number // stage/canvas height (largest viewport), never changes with the toolbar
  phone: boolean
  cols: number // chart columns: 24 hourly (desktop), 12 two-hourly (phone)
  datumY: number // the red line / Datum A, px from the stage top
  axisX: number // the bottle's centre line, px
  heroH: number // assembled bottle height on sheets 1 and 3, px
  pxPerM: number // hero scale, px per model metre
  halfW: number // hero half width, px
  peakY: number // y of 31 °C on the chart
  endX: number // x of 24:00 on sheet 3 (end tick)
  copyW: number // left text column width
  labelX: number // desktop callout text x (at drawing scale)
}

export type ModelInfo = {
  heightM: number // assembled height, metres (bbox, without Body_Section)
  explodedM: number // exploded stack height, metres
  radiusM: number // body radius
  capRadiusM: number
  capCenterM: number // cap centre height, assembled
}

export const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const coarsePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

export const DRAWING_SCALE = 0.75 // sheet 2: "Scale 3 : 4 of sheet 1"

export const store = {
  reduced: reducedMotion,
  layout: null as unknown as Layout,
  // Fallback proportions from Dende's handoff; replaced by real bounding boxes when the GLB loads.
  model: { heightM: 0.2746, explodedM: 0.4001, radiusM: 0.04, capRadiusM: 0.0265, capCenterM: 0.23 } as ModelInfo,
  modelReady: false,

  scrollY: 0, // in screens

  // Director state (see motion/director.ts)
  w2: 0, // fraction of the width covered by sheet 2 (blue)
  w3: 0, // fraction covered by sheet 3 (paper)
  sc: 0, // 0..1 progress of the scale step (1 = drawing scale)
  n: 0, // 0..8 explode position (float while stepping)
  nTarget: 0, // integer the current step is heading to
  onBlue: false, // the laid edge has passed the bottle: draw it as the drawing (raw steel, lifted red)

  // Colours, as 0..1 progress of an indexed step between two hexes (written by director)
  finish: 'raw' as FinishId,
  finishFrom: '#A7AEB4',
  finishTo: '#A7AEB4',
  finishT: 1,
  gasketBlue: 0, // 0 = recorder red, 1 = lifted red (eased step)

  // Entrance
  pen: 1, // 0..1 how much of the day the pen has drawn
  rise: 1, // 0..1 how much of the bottle has risen (clip reveal from the base)

  // Labels: per-callout alpha (linear fade), cap step label alpha
  labelAlpha: [0, 0, 0, 0, 0, 0],
  capAlpha: 0,

  dirty: true, // something visible changed: render a frame
}

export const markDirty = () => void (store.dirty = true)
