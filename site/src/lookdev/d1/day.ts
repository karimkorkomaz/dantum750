// D1: one parameter, `hour` (0-24), drives the light, the room and the readings (spec, "The day").
// Rows are interpolated in linear colour space with a smoothstep between rows.
import * as THREE from 'three'

type Row = { h: number; key: string; int: number; az: number; el: number; bg: string; room: string; pool: string }
const ROWS: Row[] = [
  // bg: the page and fog colour, which is what sits behind the type (Piccolo's per-hour targets, review 12)
  { h: 0, key: '#AFC2E0', int: 0.35, az: 60, el: 35, bg: '#0B0E13', room: '#0F131A', pool: '#10141B' },
  { h: 6, key: '#FFB07A', int: 1.4, az: -80, el: 6, bg: '#16110F', room: '#2E1F18', pool: '#4A2C1E' },
  { h: 9, key: '#FFE2C4', int: 2.2, az: -50, el: 28, bg: '#1A1816', room: '#2E2924', pool: '#3E3128' },
  { h: 14, key: '#FFF6EC', int: 2.6, az: -5, el: 62, bg: '#2C2F34', room: '#3E4249', pool: '#464A50' },
  { h: 18, key: '#FF9A5C', int: 1.6, az: 78, el: 8, bg: '#1E1513', room: '#3A2620', pool: '#56301F' },
  { h: 21, key: '#7F9BD0', int: 0.5, az: 95, el: -4, bg: '#0E1220', room: '#141B2E', pool: '#18203A' },
  { h: 24, key: '#AFC2E0', int: 0.35, az: 60, el: 35, bg: '#0B0E13', room: '#0F131A', pool: '#10141B' },
]
const C = ROWS.map((r) => ({ key: new THREE.Color(r.key), bg: new THREE.Color(r.bg), room: new THREE.Color(r.room), pool: new THREE.Color(r.pool) }))

/**
 * The colour to feed the renderer so it *renders* as `c` after Neutral tone mapping. Neutral
 * subtracts a black offset (6.25 x^2 law under 0.08) that crushes these dark targets.
 */
export function untone(c: THREE.Color, out = new THREE.Color()) {
  const m = Math.min(c.r, c.g, c.b)
  const xm = m < 0.04 ? Math.sqrt(Math.max(m, 0) / 6.25) : m + 0.04
  const off = xm - m
  return out.setRGB(c.r + off, c.g + off, c.b + off)
}

export type Day = {
  key: THREE.Color
  keyInt: number // the directional light (0 when the sun is under the horizon)
  windowInt: number // the sun window in the environment
  az: number // deg, 0 = toward the camera, negative = left
  el: number // deg
  dir: THREE.Vector3 // unit vector from the bottle toward the sun
  bg: THREE.Color
  /** Rendered targets for the room behind the bottle and the low-right pool (review 12). */
  room: THREE.Color
  pool: THREE.Color
  /** The two white env strips: 1 at night, 0.75 once the sun is up past ~20 deg (the sun window leads by day). */
  strips: number
}

export const wrapHour = (h: number) => ((h % 24) + 24) % 24

export function dayAt(hour: number, out?: Day): Day {
  const h = wrapHour(hour)
  let i = 0
  while (i < ROWS.length - 2 && h >= ROWS[i + 1].h) i++
  const a = ROWS[i], b = ROWS[i + 1]
  const t0 = (h - a.h) / (b.h - a.h)
  const t = t0 * t0 * (3 - 2 * t0)
  const o = out ?? { key: new THREE.Color(), keyInt: 0, windowInt: 0, az: 0, el: 0, dir: new THREE.Vector3(), bg: new THREE.Color(), room: new THREE.Color(), pool: new THREE.Color(), strips: 1 }
  o.key.copy(C[i].key).lerp(C[i + 1].key, t)
  o.bg.copy(C[i].bg).lerp(C[i + 1].bg, t)
  o.room.copy(C[i].room).lerp(C[i + 1].room, t)
  o.pool.copy(C[i].pool).lerp(C[i + 1].pool, t)
  const int = a.int + (b.int - a.int) * t
  o.az = a.az + (b.az - a.az) * t
  o.el = a.el + (b.el - a.el) * t
  // under the horizon the key casts no shadow: only the sky window lights the steel (21:00 row)
  const above = THREE.MathUtils.smoothstep(o.el, -3, 4)
  o.keyInt = int * above
  o.strips = 1 - 0.25 * THREE.MathUtils.smoothstep(o.el, 12, 22)
  o.windowInt = int * 2.2
  const az = THREE.MathUtils.degToRad(o.az)
  const el = THREE.MathUtils.degToRad(Math.max(o.el, 3))
  o.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize()
  return o
}

// Concept day (handoffs/05-gohan-copy.md): 14 degC at 05:00, peak 31 degC at 14:00.
export function outsideT(h0: number) {
  const h = wrapHour(h0)
  if (h >= 5 && h <= 14) return 14 + (17 * (1 - Math.cos((Math.PI * (h - 5)) / 9))) / 2
  const t = ((h < 5 ? h + 24 : h) - 14) / 15
  return 31 - (17 * (1 - Math.cos(Math.PI * t))) / 2
}
export const INSIDE_T = 4

export const clock = (h0: number) => {
  const h = wrapHour(h0)
  const H = Math.floor(h), M = Math.floor((h - H) * 60)
  return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0')
}
