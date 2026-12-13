// The section loupe: a live macro inset of the shoulder, where the vacuum gap closes into the neck.
// A second camera renders the same scene (same light, same hour) at ~7x into a small target, which is
// drawn as a circle over the frame. It is the only honest way to show 1 mm walls and a 3 mm gap.
//
// The scene's label code decides where the circle goes and writes `loupe` (screen centre, radius, the
// focus point and the face normal in world space); this component only renders it.
// Taking over the render loop (priority 1): the main frame first, then the loupe, then the circle.
import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Datum } from './model'

import { loupeUI } from './loupeUI'
export { loupeUI }

/** Objects on this layer (the reflector floor) are left out of the loupe's render. */
export const MAIN_ONLY_LAYER = 1

const qp = new URLSearchParams(location.search)
const LR = +(qp.get('lr') ?? 1.8) / 1000, LY = +(qp.get('ly') ?? -3.5) / 1000
export const loupe = {
  on: false,
  cx: 0,
  cy: 0,
  r: 100,
  mag: +(qp.get('lmag') ?? 7),
  focus: new THREE.Vector3(),
  normal: new THREE.Vector3(0, 0, 1),
  bg: new THREE.Color('#000000'),
  /** Opening: 0..1 opacity and the circle's scale (the site opens it from 0.92). */
  alpha: 1,
  scale: 1,
  /** Dev: switch the loupe's render off to measure its cost (window.__loupe.off = true). */
  off: false,
  /** For the debug hook: the last loupe camera distance, m. */
  dist: 0,
}

if (typeof window !== 'undefined') (window as unknown as { __loupe: unknown }).__loupe = loupe
const _p = new THREE.Vector3()
const _n = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _toCam = new THREE.Vector3()

/**
 * Where the loupe looks: the top of the gap on whichever cut face turns most toward the camera,
 * moved a little down and out so both walls, the gap and the neck junction sit in the circle.
 */
export function loupeFocus(D: Datum, cam: THREE.Camera, outPoint: THREE.Vector3, outNormal: THREE.Vector3) {
  const node = D.parts.Body_Section.node
  node.updateWorldMatrix(true, false)
  node.getWorldQuaternion(_q)
  let best = -Infinity
  for (const g of D.gapTop) {
    _n.copy(g.normal).applyQuaternion(_q)
    // radial direction in the face plane: the face is x = 0 (radial +z) or z = 0 (radial +x)
    const radial = g.normal.x > 0.5 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)
    _p.copy(g.point).addScaledVector(radial, LR).add(new THREE.Vector3(0, LY, 0)).applyMatrix4(node.matrixWorld)
    _toCam.copy(cam.position).sub(_p).normalize()
    const d = _n.dot(_toCam)
    if (d > best) {
      best = d
      outPoint.copy(_p)
      outNormal.copy(_n)
    }
  }
  return best > -Infinity
}

/** A leader from (x0, y0) left to a knee at kx, then straight to the tip; the arrowhead points along the last leg. */
export function leaderTo(x0: number, y0: number, kx: number, tx: number, ty: number) {
  const dx = tx - kx, dy = ty - y0
  const l = Math.hypot(dx, dy) || 1
  const ux = dx / l, uy = dy / l
  const bx = tx - ux * 7, by = ty - uy * 7
  const f = (n: number) => n.toFixed(1)
  return {
    d: `M${f(x0)},${f(y0)}H${f(kx)}L${f(bx)},${f(by)}`,
    head: `M${f(tx)},${f(ty)}L${f(bx - uy * 3.2)},${f(by + ux * 3.2)}L${f(bx + uy * 3.2)},${f(by - ux * 3.2)}z`,
  }
}

/** Compiles the scene's programs for the loupe's target (no tone mapping, linear output: different
 *  shader variants), so the first loupe frame doesn't stall. Set by LoupeRenderer, called by the model. */
export const loupeWarm = { fn: null as null | (() => Promise<unknown>) }

export function LoupeRenderer() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const rt = useMemo(
    () => new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4, colorSpace: THREE.LinearSRGBColorSpace }),
    [],
  )
  const lcam = useMemo(() => {
    const c = new THREE.PerspectiveCamera(20, 1, 0.002, 2)
    c.layers.set(0)
    return c
  }, [])
  const hud = useMemo(() => {
    const s = new THREE.Scene()
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ map: rt.texture, depthTest: false, depthWrite: false, transparent: true }))
    s.add(m)
    return { scene: s, mesh: m, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1) }
  }, [rt])
  useEffect(() => {
    loupeWarm.fn = () => {
      const prev = gl.getRenderTarget()
      gl.setRenderTarget(rt)
      const p = gl.compileAsync(scene, lcam)
      gl.setRenderTarget(prev)
      return p
    }
    camera.layers.enable(MAIN_ONLY_LAYER)
    return () => rt.dispose()
  }, [camera, rt])
  const clear = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    gl.render(scene, camera)
    if (!loupe.on || loupe.off || loupe.alpha <= 0.001) return
    const dpr = gl.getPixelRatio()
    const px = Math.max(16, Math.round(2 * loupe.r * dpr))
    if (rt.width !== px) rt.setSize(px, px)

    // magnification relative to the main view at the focus distance
    const d0 = camera.position.distanceTo(loupe.focus)
    const pxPerM = (camera.view?.fullHeight ?? size.height) / (2 * d0 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
    const field = (2 * loupe.r) / (pxPerM * loupe.mag)
    const dist = field / 2 / Math.tan(THREE.MathUtils.degToRad(lcam.fov) / 2)
    loupe.dist = dist
    // look mostly square onto the cut face, a little toward the main camera so it reads as the same object
    _toCam.copy(camera.position).sub(loupe.focus).normalize()
    _p.copy(loupe.normal).multiplyScalar(0.7).addScaledVector(_toCam, 0.3).normalize()
    lcam.position.copy(loupe.focus).addScaledVector(_p, dist)
    lcam.up.set(0, 1, 0)
    lcam.lookAt(loupe.focus)
    lcam.near = dist * 0.2
    lcam.far = dist * 20
    lcam.aspect = 1
    lcam.updateProjectionMatrix()

    const autoShadow = gl.shadowMap.autoUpdate
    const fog = scene.fog
    gl.getClearColor(clear)
    const alpha = gl.getClearAlpha()
    gl.shadowMap.autoUpdate = false
    scene.fog = null
    gl.setRenderTarget(rt)
    gl.setClearColor(loupe.bg, 1)
    gl.clear()
    gl.render(scene, lcam)
    gl.setRenderTarget(null)
    gl.setClearColor(clear, alpha)
    scene.fog = fog
    gl.shadowMap.autoUpdate = autoShadow

    const W = size.width, H = size.height
    hud.cam.left = -W / 2
    hud.cam.right = W / 2
    hud.cam.top = H / 2
    hud.cam.bottom = -H / 2
    hud.cam.updateProjectionMatrix()
    hud.mesh.position.set(loupe.cx - W / 2, H / 2 - loupe.cy, 0)
    hud.mesh.scale.setScalar(loupe.r * loupe.scale)
    ;(hud.mesh.material as THREE.MeshBasicMaterial).opacity = loupe.alpha
    const ac = gl.autoClear
    gl.autoClear = false
    gl.render(hud.scene, hud.cam)
    gl.autoClear = ac
  }, 1)
  return null
}
