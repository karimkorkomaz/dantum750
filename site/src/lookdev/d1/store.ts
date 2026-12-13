// D1 mutable store: read and written every frame by the scene, the page and the input handlers.
import * as THREE from 'three'
import { D1 } from '../motion/curves'
import { FRAME, HOUR, MOTION } from '../shared/params'

export const s1 = {
  ready: false,
  t: MOTION ? 0 : 99, // entrance clock (s since the model was ready); 99 = finished
  hour: MOTION ? 5 : HOUR,
  hourV: 0, // h/s, released momentum
  dragDay: false,
  railHover: false,
  lastInput: -1e9, // performance.now() of the last day input
  yaw: THREE.MathUtils.degToRad(MOTION ? -40 : FRAME === 'b' ? -38 : D1.heroYaw),
  spin: { x: 0, v: 0 }, // offset from the pose yaw, rad
  spinning: false,
  lastSpin: -1e9,
  lineDraw: MOTION ? 0 : 1,
  // entrance light-up, 0..1 per group: the strips fade up first, the rim finds the silhouette, then the sun
  lit: { strips: MOTION ? 0 : 1, rim: MOTION ? 0 : 1, key: MOTION ? 0 : 1 },
  // written by the scene for the page
  camera: null as THREE.PerspectiveCamera | null,
  lineY: 0, // screen y of Datum A at the axis, px
  lineRightX: 0,
  W: 0,
  H: 0,
  pickBottle: (_x: number, _y: number) => false,
  // fps meter (motion test)
  fps: [] as number[],
}

export type LabelEl = { el: HTMLElement; leader: SVGPathElement; head: SVGPathElement }
export const ui1 = {
  labels: [] as (LabelEl | null)[],
  outside: null as HTMLElement | null,
  hourEl: [] as HTMLElement[],
  thumb: null as HTMLElement | null,
  rail: null as HTMLElement | null,
  marker: null as HTMLElement | null,
  datumA: null as HTMLElement | null,
  root: null as HTMLElement | null,
  h1: null as HTMLElement | null,
}
