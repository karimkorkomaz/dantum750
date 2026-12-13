// The named poses (spec 14, Sections): camera framing and the bottle's yaw, one per section.
// The scene blends the two around S.poseT. All framing is on the always-visible height (svh).
import * as THREE from 'three'
import { fitPoints, frameProduct } from '../shared/frameProduct'
import type { Knoll } from './knoll'
import { LAID_HEADROOM } from '../motion/curves'

export type CamPose = { pos: THREE.Vector3; quat: THREE.Quaternion; fov: number; ox: number; oy: number }
export const newPose = (): CamPose => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), fov: 26, ox: 0, oy: 0 })

const ORIGIN = new THREE.Vector3()
const BOTTLE_TOP = 0.2746 // the loop's top, assembled (m)
const scratch = new THREE.PerspectiveCamera()

/** Bottle yaw per pose (deg). Laid out is 0: the layout is computed in the group's frame. */
// -18, not -25: at -25 the window highlight swallowed the engraving's D (spec 14, review 13)
export const POSE_YAW = [-18, -18, 0, -26, -18, -18]

type Ctx = { W: number; H: number; footH: number; band: { top: number; bottom: number }; phone: boolean; layout: Knoll | null; dolly: number; breathYaw: number; breathPitch: number; laidHold: number }
const held = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), ox: 0, oy: 0 }

function standing(c: Ctx, o: { pitch: number; heightFrac: number; axis: number; baseY: number; target?: number; dolly?: number }) {
  return frameProduct(scratch, c.W, c.H, {
    fov: 26,
    pitch: o.pitch + c.breathPitch,
    yaw: c.breathYaw,
    target: new THREE.Vector3(0, o.target ?? 0.137, 0),
    base: ORIGIN,
    top: new THREE.Vector3(0, BOTTLE_TOP, 0),
    heightFrac: o.heightFrac,
    axisX: c.W * o.axis,
    baseY: o.baseY * c.H,
    dolly: o.dolly ?? 1,
  })
}

/** Writes pose `i` (0..5) for the current viewport into `out`. */
export function poseAt(i: number, c: Ctx, out: CamPose) {
  const p = c.phone
  switch (i) {
    case 0: // hero: Frame A. Phones: the kicker and the lede now sit above the bottle (review 19 M7, S13),
      // so it runs 262-600 of 664 (51%), its foot clear of the turn control at 612
      standing(c, { pitch: -10, heightFrac: p ? 0.51 : 0.8, axis: p ? 0.5 : 0.62, baseY: p ? 600 / 664 : 800 / 900, dolly: c.dolly })
      break
    case 1: {
      // the seal: close on the cap and neck, pitch -12. The framed region runs from the shoulder to the
      // cap lifted 60 mm, so the lifted cap stays in frame (and clear of the h2 on phones)
      frameProduct(scratch, c.W, c.H, {
        fov: 26,
        pitch: -12 + c.breathPitch,
        yaw: c.breathYaw,
        target: new THREE.Vector3(0, 0.23, 0),
        base: new THREE.Vector3(0, 0.175, 0),
        top: new THREE.Vector3(0, 0.335, 0),
        heightFrac: p ? 0.6 : 0.8,
        axisX: c.W * (p ? 0.5 : 0.64),
        baseY: c.H * (p ? 600 / 664 : 0.9),
      })
      break
    }
    case 2: {
      // laid out: overhead, the layout fitted into Frame B's rectangle (room left for the loupe)
      const L = c.layout
      if (!L) return poseAt(0, c, out)
      const pts: THREE.Vector3[] = []
      const b = L.bounds
      for (const x of [b.min.x, b.max.x]) for (const y of [0, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new THREE.Vector3(x, y, z))
      const sx = c.W / 1440, sy = c.H / 900
      const fit = () =>
        fitPoints(scratch, c.W, c.H, {
          fov: 26,
          pitch: -72,
          target: L.centre,
          points: pts,
          rect: p ? [20, 176 * (c.H / 664), c.W - 196, 600 * (c.H / 664)] : [530 * sx, 110 * sy, 1110 * sx, 800 * sy],
        })
      // while parts are still leaving (or coming back to) the standing bottle, the frame also holds the
      // bottle and the flights' arc headroom, so nothing flies out of frame or through the type
      // (review 19 S8, review 18 W3); motion/curves.ts laidHold carries it in once the body has flown
      if (c.laidHold > 0.001) {
        const r = 0.045, top = BOTTLE_TOP + LAID_HEADROOM
        const n = pts.length
        for (const x of [-r, r]) for (const y of [0, top]) for (const z of [-r, r]) pts.push(new THREE.Vector3(x, y, z))
        fit()
        held.pos.copy(scratch.position)
        held.quat.copy(scratch.quaternion)
        held.ox = scratch.view?.offsetX ?? 0
        held.oy = scratch.view?.offsetY ?? 0
        pts.length = n
        fit()
        scratch.position.lerp(held.pos, c.laidHold)
        scratch.quaternion.slerp(held.quat, c.laidHold)
        if (scratch.view) {
          scratch.view.offsetX += (held.ox - scratch.view.offsetX) * c.laidHold
          scratch.view.offsetY += (held.oy - scratch.view.offsetY) * c.laidHold
        }
      } else fit()
      break
    }
    case 3: // keeps: back to a low three-quarter, more wall, longer shadow
      standing(c, { pitch: -6, heightFrac: p ? 0.5 : 0.62, axis: p ? 0.5 : 0.7, baseY: p ? 610 / 664 : 0.84 })
      break
    case 4: // finishes: centred, the selector on the stone below
      // phones: the bottle 196-524, clear of the h2 above and the discs below (review 18, M2)
      standing(c, { pitch: -8, heightFrac: p ? 0.494 : 0.7, axis: 0.5, baseY: p ? 524 / 664 : 0.8 })
      break
    default: {
      // closing: low, at dusk, framed in the part of the screen above the footer (the page ends here);
      // the CTA's push-in multiplies the distance
      // phones: in the band between the closing line and the CTA, read from the DOM every frame, so the
      // footer, the line and the CTA never cover it (review 18, M3)
      if (p && c.band.bottom - c.band.top > 120) {
        standing(c, { pitch: -4, heightFrac: (c.band.bottom - c.band.top) / c.H, axis: 0.5, baseY: c.band.bottom / c.H, dolly: c.dolly })
        break
      }
      const vis = Math.max(0.6, 1 - (p ? 0 : c.footH / c.H))
      // desktop: 70% of the height (review 18, W5)
      standing(c, { pitch: -4, heightFrac: p ? 0.527 : 0.7, axis: p ? 0.5 : 0.62, baseY: p ? 560 / 664 : vis - 0.03, dolly: c.dolly })
    }
  }
  out.pos.copy(scratch.position)
  out.quat.copy(scratch.quaternion)
  out.fov = scratch.fov
  out.ox = scratch.view?.offsetX ?? 0
  out.oy = scratch.view?.offsetY ?? 0
  return out
}
