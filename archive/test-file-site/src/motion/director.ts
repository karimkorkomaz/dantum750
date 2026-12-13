// THE DIRECTOR (Goku owns this module). Scroll sets a target (scrollMap.ts); the director walks the
// file toward it, one move at a time, on the clock (clock.ts):
//   turn 1->2: blue laid over paper at pen speed -> scale steps to 3:4 -> cap turns x3 -> parts lift x5
//   turn 2->3: parts reseat x5 -> cap unturns x3 -> scale steps back -> paper laid over blue
// Going back up runs the same moves in reverse. Continuous moves (the turns) are linear and can reverse
// mid-way; indexed steps are atomic (move + hold) so the count always reads cleanly.
// Leaving the drawing (target is sheet 1 or 3), the reverse steps run on the REWIND clock: still
// counted, still hard-stop, just faster, because they repeat what the reader has already seen.
// A two-sheet jump runs its turns at TURN_CATCHUP. Fast scrolls never skip a state; they queue.
// Reduced motion: every change is a single cut, and parts jump to place.
import { FINISHES, CALLOUTS } from '../content/copy'
import { store } from '../store'
import { FADE_MS, HOLD_MS, REWIND, STEP_MS, TICK, TURN_CATCHUP, TURN_MS, TURN_QUANTIZE } from './clock'
import { approach, clamp01, stepEase } from './ease'
import { targetFor } from './scrollMap'

const RAW = '#A7AEB4'

type Indexed = { k: 'n' | 'sc'; from: number; to: number; t0: number; move: number; hold: number }
let act: Indexed | null = null

// DOM the director writes directly (registered by the page shell)
const dom: {
  stage?: HTMLElement
  sheets: HTMLElement[]
  carriage?: HTMLElement
} = { sheets: [] }
export const registerDirectorDom = (d: Partial<typeof dom>) => Object.assign(dom, d)

// colour steps run alongside the queue (they never block it)
let finishStep = { from: RAW, to: RAW, t0: -1e9 }
let gasketStep = { from: 0, to: 0, t0: -1e9 }

const written = { clip2: '', clip3: '', carriage: '', active: 0, busy: false, sheetsLen: 0 }

export function setFinish(id: (typeof FINISHES)[number]['id']) {
  store.finish = id
  store.dirty = true
}

/** Jump the whole file to a state with no motion (reduced motion, and the CTA replay). */
export function cutTo(sheet: 1 | 2 | 3, n = 0) {
  act = null
  store.w2 = sheet >= 2 ? 1 : 0
  store.w3 = sheet === 3 ? 1 : 0
  store.sc = sheet === 2 ? 1 : 0
  store.n = store.nTarget = sheet === 2 ? n : 0
  store.dirty = true
}

export function tickDirector(now: number, dt: number) {
  const s = store
  const L = s.layout
  if (!L) return
  const tgt = targetFor(s.scrollY, s.reduced)
  const want = {
    w2: tgt.sheet >= 2 ? 1 : 0,
    w3: tgt.sheet === 3 ? 1 : 0,
    sc: tgt.sheet === 2 ? 1 : 0,
    n: tgt.sheet === 2 ? tgt.n : 0,
  }

  if (s.reduced) {
    if (s.w2 !== want.w2 || s.w3 !== want.w3 || s.sc !== want.sc || s.n !== want.n) cutTo(tgt.sheet, want.n)
  } else {
    // 1. finish an indexed step in progress
    if (act) {
      const t = now - act.t0
      const v = act.from + (act.to - act.from) * stepEase(clamp01(t / act.move))
      if (act.k === 'n') s.n = v
      else s.sc = v
      s.dirty = true
      if (t >= act.move + act.hold) {
        if (act.k === 'n') s.n = act.to
        else s.sc = act.to
        act = null
      }
    }
    // 2. otherwise pick the next move toward the target (order matters: see header)
    if (!act) {
      const catchup = (tgt.sheet === 3 && s.w2 < 1) || (tgt.sheet === 1 && s.w3 > 0) ? TURN_CATCHUP : 1
      const dw = (dt / TURN_MS) * catchup
      // reverse steps on the way out of the drawing are a rewind
      const rate = tgt.sheet !== 2 ? REWIND : 1
      const startStep = (k: 'n' | 'sc', to: number) => {
        const r = (k === 'n' ? to < s.n : to < s.sc) ? rate : 1
        act = { k, from: k === 'n' ? s.n : s.sc, to, t0: now, move: STEP_MS / r, hold: HOLD_MS / r }
        if (k === 'n') s.nTarget = to
      }
      if (s.w3 > want.w3) s.w3 = Math.max(0, s.w3 - dw)
      else if (s.n > want.n) startStep('n', Math.round(s.n) - 1)
      else if (s.sc > want.sc) startStep('sc', 0)
      else if (s.w2 > want.w2) s.w2 = Math.max(0, s.w2 - dw)
      else if (s.w2 < want.w2) s.w2 = Math.min(1, s.w2 + dw)
      else if (s.sc < want.sc) startStep('sc', 1)
      else if (s.n < want.n) startStep('n', Math.round(s.n) + 1)
      else if (s.w3 < want.w3) s.w3 = Math.min(1, s.w3 + dw)
      if (act || dw) s.dirty = true
    }
  }

  // --- derived: where the laid edges are, and is the bottle on the blue? ---
  const q = (w: number) => (TURN_QUANTIZE && w > 0 && w < 1 ? snapColumns(w, L.cols) : w)
  const x2 = q(s.w2) * L.w
  const x3 = q(s.w3) * L.w
  const onBlue = x2 > L.axisX && !(x3 > L.axisX)
  if (onBlue !== s.onBlue) {
    s.onBlue = onBlue
    s.dirty = true
  }

  // finish colour: sheet 2 always draws raw steel; otherwise the chosen finish. One indexed step.
  const wantHex = onBlue ? RAW : FINISHES.find((f) => f.id === s.finish)!.hex
  if (wantHex !== finishStep.to) {
    finishStep = { from: currentFinishHex(now), to: wantHex, t0: s.reduced ? -1e9 : now }
  }
  const fT = stepEase(clamp01((now - finishStep.t0) / STEP_MS))
  if (fT !== s.finishT || s.finishTo !== finishStep.to) {
    s.finishFrom = finishStep.from
    s.finishTo = finishStep.to
    s.finishT = fT
    s.dirty = true
  }
  const wantG = onBlue ? 1 : 0
  if (wantG !== gasketStep.to) gasketStep = { from: s.gasketBlue, to: wantG, t0: s.reduced ? -1e9 : now }
  const g = gasketStep.from + (gasketStep.to - gasketStep.from) * stepEase(clamp01((now - gasketStep.t0) / STEP_MS))
  if (g !== s.gasketBlue) (s.gasketBlue = g), (s.dirty = true)

  // label fades (linear, 4 ticks). A label appears as its part starts to lift, and goes as it reseats.
  // labels leave at the rewind rate too, so they never trail the parts they name
  const fade = s.reduced ? 1 : (dt / FADE_MS) * (tgt.sheet !== 2 ? REWIND : 1)
  const onDrawing = s.w2 >= 1 && s.w3 <= 0
  CALLOUTS.forEach((c, i) => {
    const want = onDrawing && s.n > c.lift - 1 + 1e-3 ? 1 : 0
    const a = approach(s.labelAlpha[i], want, fade)
    if (a !== s.labelAlpha[i]) (s.labelAlpha[i] = a), (s.dirty = true)
  })
  const capWant = onDrawing && !s.reduced && s.n > 1e-3 && s.n <= 4 + 1e-3 ? 1 : 0
  // the cap step label is replaced by the cap shell callout, not crossfaded with it: it leaves in 1 tick
  const ca = approach(s.capAlpha, capWant, capWant ? fade : s.reduced ? 1 : dt / TICK)
  if (ca !== s.capAlpha) (s.capAlpha = ca), (s.dirty = true)

  writeDom(x2, x3)
}

// 'snap' turn: the edge advances column by column. Each column's share of the turn is a miniature
// indexed step: 2/3 moving with the hard-stop ease, 1/3 holding (the same 2 : 1 as STEP : HOLD).
// A function of w only, so a turn that reverses mid-way steps back the same way.
const MOVE_SHARE = STEP_MS / (STEP_MS + HOLD_MS)
function snapColumns(w: number, cols: number) {
  const f = w * cols
  const i = Math.floor(f)
  return (i + stepEase(clamp01((f - i) / MOVE_SHARE))) / cols
}

function currentFinishHex(now: number) {
  const t = stepEase(clamp01((now - finishStep.t0) / STEP_MS))
  return lerpHex(finishStep.from, finishStep.to, t)
}

export function lerpHex(a: string, b: string, t: number) {
  if (t >= 1) return b
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16)
  const ch = (p: number, sh: number) => (p >> sh) & 255
  const mix = (sh: number) => Math.round(ch(pa, sh) + (ch(pb, sh) - ch(pa, sh)) * t)
  return '#' + ((1 << 24) | (mix(16) << 16) | (mix(8) << 8) | mix(0)).toString(16).slice(1)
}

function writeDom(x2: number, x3: number) {
  const L = store.layout
  const [, s2, s3] = dom.sheets
  if (s2) {
    const c = x2 >= L.w ? 'none' : `inset(0 ${Math.max(0, L.w - x2).toFixed(1)}px 0 0)`
    if (c !== written.clip2) (s2.style.clipPath = c), (written.clip2 = c)
  }
  if (s3) {
    const c = x3 >= L.w ? 'none' : `inset(0 ${Math.max(0, L.w - x3).toFixed(1)}px 0 0)`
    if (c !== written.clip3) (s3.style.clipPath = c), (written.clip3 = c)
  }
  // the carriage rides the leading edge of whichever sheet is being laid (or the pen, in the entrance)
  if (dom.carriage) {
    let key = 'off'
    if (store.w3 > 0 && store.w3 < 1) key = `paper:${x3.toFixed(1)}`
    else if (store.w2 > 0 && store.w2 < 1 && store.w3 === 0) key = `blue:${x2.toFixed(1)}`
    else if (store.pen < 1) key = `pen:${(store.pen * L.w).toFixed(1)}`
    if (key !== written.carriage) {
      written.carriage = key
      const [mode, x] = key.split(':')
      dom.carriage.dataset.mode = mode
      if (mode !== 'off') dom.carriage.style.transform = `translate3d(${x}px,0,0)`
    }
  }
  // only the sheet on top is in the accessibility tree and the tab order
  const active = store.w3 > 0.5 ? 3 : store.w2 > 0.5 ? 2 : 1
  if (active !== written.active || dom.sheets.length !== written.sheetsLen) {
    written.active = active
    written.sheetsLen = dom.sheets.length
    dom.sheets.forEach((el, i) => {
      const on = i + 1 === active
      el.toggleAttribute('inert', !on)
      el.setAttribute('aria-hidden', on ? 'false' : 'true')
    })
    dom.stage?.setAttribute('data-sheet', String(active))
  }
  const busy = store.n > 1e-3 || store.nTarget > 0
  if (busy !== written.busy && dom.sheets[1]) {
    written.busy = busy
    dom.sheets[1].classList.toggle('is-busy', busy)
  }
}
