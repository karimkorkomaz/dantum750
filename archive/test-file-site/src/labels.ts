// Part callouts on sheet 2 (Karim: "the names next to the arrow pointing at the part, like in Mallo").
// Desktop: one column to the right of the stack; each label is a drafting leader (ruled shoulder +
//   angled leg) ending in a filled arrowhead on the part's edge.
// Phones: Mallo's edge labels, restyled: labels stacked on the left screen edge (the bottle stands at
//   the right), long leaders ending in a drafting DOT inside the part (dot = pointing at a surface).
// Positions are recomputed every rendered frame from part-anchored points (scene/Bottle.tsx).
import { CALLOUTS, SHEET2 } from './content/copy'
import { store } from './store'

export type Pt = { x: number; y: number }
export type LabelFrame = {
  anchors: Pt[] // per callout, screen px (desktop or phone anchor, chosen by the scene)
  cap: { x: number; y: number; r: number } // cap centre + radius (screen px) for the step label
  body: { cx: number; r: number } // body centre x and radius (screen px) for the Ø dimension
}

type Refs = {
  root: SVGSVGElement
  groups: SVGGElement[]
  leaders: SVGPathElement[]
  heads: SVGPathElement[]
  dots: SVGCircleElement[]
  line1: SVGTextElement[]
  line2: SVGTextElement[]
  line3: SVGTextElement[]
  cap: SVGTextElement
  dims: SVGGElement
  dimPath: SVGPathElement
  dimHeads: SVGPathElement
  dimText: SVGTextElement
  sectionText: SVGTextElement
  heading?: HTMLElement // sheet 2 h2, phones clamp labels below it
}
let refs: Refs | null = null
export const registerLabelDom = (r: Refs | null) => void (refs = r)

const MONO_ADV = 0.66 // IBM Plex Mono advance (0.6 em) + 0.06 em tracking
const set = (el: Element, k: string, v: string) => {
  if (el.getAttribute(k) !== v) el.setAttribute(k, v)
}
const txt = (el: Element, v: string) => {
  if (el.textContent !== v) el.textContent = v
}

let headingBottom = 0
export const invalidateLabelMetrics = () => void (headingBottom = 0)

export function drawLabels(f: LabelFrame) {
  if (!refs) return
  const s = store
  const L = s.layout
  const phone = L.phone
  const anyOn = s.labelAlpha.some((a) => a > 0) || s.capAlpha > 0
  set(refs.root, 'visibility', anyOn ? 'visible' : 'hidden')
  if (!anyOn) return

  // --- vertical placement: anchors top-to-bottom, pushed apart to a minimum gap ---
  const gap = phone ? 36 : 42
  if (phone && !headingBottom && refs.heading) {
    const r = refs.heading.getBoundingClientRect()
    const stageTop = refs.root.getBoundingClientRect().top
    headingBottom = r.bottom - stageTop
  }
  const minY = phone ? Math.max(headingBottom + 22, 120) : 84
  const maxY = phone ? L.datumY + 2 : L.svh - 140
  const vis = CALLOUTS.map((_, i) => i).filter((i) => s.labelAlpha[i] > 0)
  const ys: number[] = []
  let prev = -1e9
  for (const i of vis) {
    // the foot pad sits on Datum A: keep its label off the red line (below it on desktop)
    const floor = CALLOUTS[i].node === 'Foot_Pad' ? (phone ? L.datumY - 30 : L.datumY + 22) : -1e9
    const y = Math.max(phone && floor > -1e9 ? Math.min(f.anchors[i].y, floor) : Math.max(f.anchors[i].y, floor), minY, prev + gap)
    ys[i] = y
    prev = y
  }
  // if the stack overflows the bottom, push it back up
  let over = vis.length ? ys[vis[vis.length - 1]] - maxY : 0
  for (let k = vis.length - 1; k >= 0 && over > 0; k--) {
    const i = vis[k]
    ys[i] -= over
    const next = k > 0 ? ys[vis[k - 1]] : -1e9
    over = next + gap - ys[i]
  }

  CALLOUTS.forEach((c, i) => {
    const a = s.labelAlpha[i]
    const g = refs!.groups[i]
    set(g, 'opacity', a > 0 ? a.toFixed(3) : '0')
    if (a <= 0) return
    const tip = f.anchors[i]
    const y = ys[i]
    const l1 = refs!.line1[i], l2 = refs!.line2[i], l3 = refs!.line3[i]
    const third = s.reduced && c.node === 'Cap_Shell' ? SHEET2.capReduced : ''
    txt(l3, third)
    if (!phone) {
      const x = L.labelX
      set(l1, 'x', String(x)), set(l1, 'y', (y + 4).toFixed(1))
      set(l2, 'x', String(x)), set(l2, 'y', (y + 19).toFixed(1))
      set(l3, 'x', String(x)), set(l3, 'y', (y + 34).toFixed(1))
      const ex = x - 18 // elbow: the leader leaves the label as a short ruled shoulder
      set(refs!.leaders[i], 'd', `M${(x - 6).toFixed(1)},${y.toFixed(1)}H${ex.toFixed(1)}L${tip.x.toFixed(1)},${tip.y.toFixed(1)}`)
      // arrowhead on the part, along the leg
      const dx = tip.x - ex, dy = tip.y - y
      const len = Math.hypot(dx, dy) || 1
      const ux = dx / len, uy = dy / len
      const bx = tip.x - ux * 9, by = tip.y - uy * 9
      set(refs!.heads[i], 'd', `M${tip.x.toFixed(1)},${tip.y.toFixed(1)}L${(bx - uy * 2.6).toFixed(1)},${(by + ux * 2.6).toFixed(1)}L${(bx + uy * 2.6).toFixed(1)},${(by - ux * 2.6).toFixed(1)}Z`)
      set(refs!.dots[i], 'r', '0')
    } else {
      const x = L.labelX
      set(l1, 'x', String(x)), set(l1, 'y', (y + 3.5).toFixed(1))
      set(l2, 'x', String(x)), set(l2, 'y', (y + 16).toFixed(1))
      set(l3, 'x', String(x)), set(l3, 'y', (y + 28.5).toFixed(1))
      const chars = Math.max(c.name.length, c.material.length, third.length)
      const sx = x + chars * 10 * MONO_ADV + 6
      const ex = Math.max(sx + 8, Math.min(tip.x - 14, sx + 18))
      set(refs!.leaders[i], 'd', `M${sx.toFixed(1)},${y.toFixed(1)}H${ex.toFixed(1)}L${tip.x.toFixed(1)},${tip.y.toFixed(1)}`)
      set(refs!.heads[i], 'd', '')
      set(refs!.dots[i], 'cx', tip.x.toFixed(1)), set(refs!.dots[i], 'cy', tip.y.toFixed(1)), set(refs!.dots[i], 'r', '2.6')
    }
  })

  // --- cap step label (one per indexed quarter-turn; "CAP · FREE" once the cap is free) ---
  set(refs.cap, 'opacity', s.capAlpha.toFixed(3))
  if (s.capAlpha > 0) {
    const n = s.nTarget
    txt(refs.cap, n >= 4 ? SHEET2.capFree : SHEET2.capSteps[Math.max(0, Math.min(2, n - 1))])
    if (!phone) {
      set(refs.cap, 'x', (f.cap.x + f.cap.r + 22).toFixed(1))
      set(refs.cap, 'text-anchor', 'start')
    } else {
      set(refs.cap, 'x', String(L.labelX))
      set(refs.cap, 'text-anchor', 'start')
    }
    set(refs.cap, 'y', (f.cap.y + 4).toFixed(1))
  }

  // --- Ø 75 dimension under the body, and the section title (shown with the section) ---
  const bodyA = s.labelAlpha[4]
  set(refs.dims, 'opacity', bodyA.toFixed(3))
  if (bodyA > 0) {
    const y = L.datumY + (phone ? 18 : 26)
    const x0 = f.body.cx - f.body.r, x1 = f.body.cx + f.body.r
    set(refs.dimPath, 'd', `M${x0.toFixed(1)},${(L.datumY + 6).toFixed(1)}V${(y + 6).toFixed(1)}M${x1.toFixed(1)},${(L.datumY + 6).toFixed(1)}V${(y + 6).toFixed(1)}M${x0.toFixed(1)},${y}H${x1.toFixed(1)}`)
    set(refs.dimHeads, 'd', `M${x0.toFixed(1)},${y}l8,-2.6v5.2zM${x1.toFixed(1)},${y}l-8,-2.6v5.2z`)
    txt(refs.dimText, SHEET2.diameter(Math.round(s.model.radiusM * 2000)))
    set(refs.dimText, 'x', f.body.cx.toFixed(1)), set(refs.dimText, 'y', String(y + (phone ? 14 : 18)))
    set(refs.sectionText, 'x', f.body.cx.toFixed(1)), set(refs.sectionText, 'y', String(y + 34))
    set(refs.sectionText, 'visibility', phone ? 'hidden' : 'visible')
  }
}
