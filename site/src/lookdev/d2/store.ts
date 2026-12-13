// D2 mutable store: the cap's thread state, the body spin, the entrance clock.
import * as THREE from 'three'
import { MOTION } from '../shared/params'

export const s2 = {
  ready: false,
  t: MOTION ? 0 : 99,
  // the cap, in degrees of unscrewing (0 = seated, 270 = free)
  raw: 0, // where the hand (or the button / entrance) wants it
  cap: { x: MOTION ? 270 : 0, v: 0 }, // the displayed angle, on the detent spring
  twisting: false,
  free: 0, // 0..1 lift after the third quarter-turn
  hover: MOTION ? 40 : 0, // mm above the seat (entrance)
  tween: null as null | { from: number; to: number; t0: number; dur: number },
  detent: 0, // last detent reached (0..3)
  // the body spin: heavy inertia, stays where you leave it
  spin: { x: 0, v: 0 },
  spinning: false,
  dolly: 1,
  // written by the scene for the page
  camera: null as THREE.PerspectiveCamera | null,
  W: 0,
  H: 0,
  capScreen: { x: 0, y: 0, r: 0 },
  pick: (_x: number, _y: number): 'cap' | 'body' | null => null,
  fps: [] as number[],
}

export type Label2 = { el: HTMLElement; leader: SVGPathElement; head: SVGPathElement }
export const ui2 = {
  root: null as HTMLElement | null,
  control: null as HTMLElement | null,
  ring: null as SVGCircleElement | null,
  counter: null as HTMLElement | null,
  turnBtn: null as HTMLButtonElement | null,
  turnLabel: null as HTMLElement | null,
  turnHint: null as HTMLElement | null,
  labels: [] as (Label2 | null)[],
}
