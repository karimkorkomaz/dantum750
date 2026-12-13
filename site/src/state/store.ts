// One mutable store, read and written every frame by the scene, the scroll reader and the input
// handlers (no React re-renders per frame). The HTML reads it in its own rAF and writes the DOM directly.
import type * as THREE from 'three'
import { FINISH_SET } from '../config'

export const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const COARSE = window.matchMedia('(pointer: coarse)').matches
/** Phone-class rendering budget (shadows, env, DPR). Read once at load. */
export const LITE = COARSE || window.innerWidth < 768

export const SECTION_IDS = ['hero', 'seal', 'laid', 'keeps', 'finishes', 'closing'] as const
export type SectionId = (typeof SECTION_IDS)[number]
/** Per section: `enter` 0..1 while its top travels from the viewport's bottom to its top; `p` 0..1
 *  through its pinned length; `vis` while any of it is on screen. Raw and damped copies. */
export type SecState = { enter: number; p: number; vis: boolean; enterD: number; pD: number; s: number; sD: number }
/** `s`: screens travelled since the section's top entered the viewport (0 .. 1 + pinned length);
 *  every scroll window in motion/curves.ts is measured on its damped copy `sD`. */
const sec = () => ({ enter: 0, p: 0, vis: false, enterD: 0, pD: 0, s: 0, sD: 0 })

export const S = {
  ready: false,
  progress: 0, // model and texture loading, %
  // the closing band on phones (px, svh frame): the bottle is framed between the closing line and the CTA
  band: { top: 0, bottom: 0 },
  lastInput: 0, // performance.now() of the visitor's last twist, drag or button press
  // the entrance clock (s since the model was ready); 99 = skipped or finished
  t: 0,
  entrance: true,
  // viewport
  W: 0,
  H: 0, // canvas height (100lvh)
  svh: 0, // the always-visible height: everything is framed on this
  phone: false,
  footH: 0, // the footer's height: the closing pose frames the bottle above it
  // scroll
  sec: Object.fromEntries(SECTION_IDS.map((id) => [id, sec()])) as Record<SectionId, SecState>,
  poseT: 0, // 0 hero, 1 seal, 2 laid out, 3 keeps, 4 finishes, 5 closing (continuous)
  active: 'hero' as SectionId,
  scrollDir: 0,
  // the cap, in degrees of unscrewing (0 = seated, 270 = free), as the visitor left it
  raw: 0,
  cap: { x: 0, v: 0 },
  twisting: false,
  tween: null as null | { from: number; to: number; t0: number; dur: number },
  detent: 0,
  free: 0, // 0..1 lift after the third quarter
  hover: 0, // mm (entrance)
  // the cap as shown (after the scroll script and the CTA have had their say)
  capShown: 0,
  liftShown: 0, // mm
  capEnabled: true, // the cap can be grabbed (hero, the seal while it is on the neck, closing)
  // the body spin, plus the finish turn; both blend home on a section change
  spin: { x: 0, v: 0 },
  spinning: false,
  repose: null as null | { from: number; to: number; t0: number },
  // finishes
  finish: FINISH_SET[0].id,
  // the finish turn: seq = finishes in turn order (one per half-turn), plan = the current turn curve
  swap: null as null | {
    t0: number; far: number; base: number; seq: string[]; leg: number; th: number; v: number
    plan: { from: number; to: number; dur: number; at: (p: number) => number }
  },
  turn: 0, // rad: the finish turn's yaw offset
  // the closing CTA
  cta: null as null | { t0: number },
  dolly: 1,
  // written by the scene for the page
  camera: null as THREE.PerspectiveCamera | null,
  capScreen: { x: 0, y: 0, r: 0 },
  pick: (_x: number, _y: number): 'cap' | 'body' | null => null,
  fps: [] as number[],
}

export type LabelEl = { el: HTMLElement; leader: SVGPathElement; head: SVGPathElement }
/** DOM nodes the scene writes to directly (labels, the turn control's position). */
export const UI = {
  root: null as HTMLElement | null,
  control: null as HTMLElement | null,
  laidLabels: [] as (LabelEl | null)[],
  loupeCap: null as HTMLElement | null,
  sealLabel: null as LabelEl | null,
}
