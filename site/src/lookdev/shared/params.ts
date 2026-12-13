// Look-dev route: /lookdev.html?dir=1|2&frame=a|b[&motion=1][&demo=1][&hour=9]
//   frame  a = hero after the entrance, b = the teardown with labels
//   motion 1 = play the entrance and keep the idle life + interactions running (the feel test)
//   demo   1 = after the entrance, script the signature gesture (D1 day drag, D2 three-detent unscrew)
//   hour   D1 only: hold a different hour in the stills (default 9)
const q = new URLSearchParams(location.search)
export const DIR = q.get('dir') === '2' ? 2 : 1
export const FRAME: 'a' | 'b' = q.get('frame') === 'b' ? 'b' : 'a'
export const MOTION = q.get('motion') === '1'
export const DEMO = q.get('demo') === '1'
export const HOUR = q.has('hour') ? Number(q.get('hour')) : 9
export const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const LITE = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768
