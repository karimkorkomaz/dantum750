// Framing helper (spec, "Common to both directions"): place the product by its on-screen height
// fraction, the base point's pixel position and the axis x, using a lens shift (setViewOffset) so the
// camera itself never has to aim off the product. Works for level and pitched cameras.
import * as THREE from 'three'

export type FrameSpec = {
  fov: number // vertical, degrees
  pitch: number // degrees, negative looks down
  yaw?: number // degrees of camera orbit around the target (idle breathing)
  target: THREE.Vector3 // the point the camera looks along its axis at (before the lens shift)
  base: THREE.Vector3 // world point that lands on (axisX, baseY)
  top: THREE.Vector3 // world point whose height above base defines heightFrac
  heightFrac: number
  axisX: number // px
  baseY: number // px
  dolly?: number // multiplies the solved distance (entrance push-in, breathing)
  /** Canvas height when it is taller than H (mobile: the canvas is 100lvh, the framing uses 100svh). */
  viewH?: number
}

const fwd = new THREE.Vector3()
const a = new THREE.Vector3()
const b = new THREE.Vector3()

function place(cam: THREE.PerspectiveCamera, s: { pitch: number; yaw?: number; target: THREE.Vector3 }, d: number) {
  const p = THREE.MathUtils.degToRad(s.pitch)
  const y = THREE.MathUtils.degToRad(s.yaw ?? 0)
  fwd.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p))
  cam.position.copy(s.target).addScaledVector(fwd, -d)
  cam.up.set(0, 1, 0)
  cam.lookAt(s.target)
  cam.updateMatrixWorld(true)
}
const toPx = (v: THREE.Vector3, cam: THREE.Camera, W: number, H: number, out: THREE.Vector3) => {
  out.copy(v).project(cam)
  out.set((out.x * 0.5 + 0.5) * W, (-out.y * 0.5 + 0.5) * H, out.z)
  return out
}

/** Returns the solved distance. */
export function frameProduct(cam: THREE.PerspectiveCamera, W: number, H: number, s: FrameSpec) {
  cam.fov = s.fov
  cam.aspect = W / H
  cam.clearViewOffset()
  cam.updateProjectionMatrix()
  const h = s.top.distanceTo(s.base)
  let d = h / (2 * Math.tan(THREE.MathUtils.degToRad(s.fov / 2)) * s.heightFrac)
  for (let i = 0; i < 5; i++) {
    place(cam, s, d)
    const ph = Math.abs(toPx(s.top, cam, W, H, a).y - toPx(s.base, cam, W, H, b).y)
    d *= ph / (s.heightFrac * H)
  }
  d *= s.dolly ?? 1
  place(cam, s, d)
  toPx(s.base, cam, W, H, b)
  cam.setViewOffset(W, H, b.x - s.axisX, b.y - s.baseY, W, s.viewH ?? H)
  cam.updateProjectionMatrix()
  return d
}

/** Fit a set of world points into a pixel rectangle (Frame B layouts). */
export function fitPoints(
  cam: THREE.PerspectiveCamera,
  W: number,
  H: number,
  s: { fov: number; pitch: number; target: THREE.Vector3; points: THREE.Vector3[]; rect: [number, number, number, number]; viewH?: number },
) {
  cam.fov = s.fov
  cam.aspect = W / H
  cam.clearViewOffset()
  cam.updateProjectionMatrix()
  const [x0, y0, x1, y1] = s.rect
  let d = 1
  const box = () => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const p of s.points) {
      toPx(p, cam, W, H, a)
      minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x)
      minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y)
    }
    return { minX, minY, maxX, maxY }
  }
  for (let i = 0; i < 6; i++) {
    place(cam, s, d)
    const r = box()
    const k = Math.max((r.maxX - r.minX) / (x1 - x0), (r.maxY - r.minY) / (y1 - y0))
    d *= k
  }
  place(cam, s, d)
  const r = box()
  const cx = (r.minX + r.maxX) / 2, cy = (r.minY + r.maxY) / 2
  cam.setViewOffset(W, H, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2, W, s.viewH ?? H)
  cam.updateProjectionMatrix()
  return d
}

/** World point to CSS px for the current camera (labels). */
export const project = (v: THREE.Vector3, cam: THREE.Camera, W: number, H: number, out = new THREE.Vector3()) =>
  toPx(v, cam, W, H, out)
