// Environment built from Lightformers in a virtual scene, rendered into a cube map that the
// renderer pre-filters (PMREM). Unlike drei's <Environment frames>, it re-renders only when asked
// (`envDirty.current = true`), at most every second frame: the D1 sun window moves with the hour.
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export const envDirty = { current: true }
/** The live environment cube map, so a model can take it before its shaders are compiled. */
export const envTexture = { current: null as THREE.Texture | null }

export function StudioEnv({ resolution = 512, background, children }: { resolution?: number; background: string; children: ReactNode }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const vscene = useMemo(() => {
    const s = new THREE.Scene()
    s.background = new THREE.Color(background)
    return s
  }, [background])
  const fbo = useMemo(() => new THREE.WebGLCubeRenderTarget(resolution, { type: THREE.HalfFloatType }), [resolution])
  const cam = useMemo(() => new THREE.CubeCamera(0.1, 100, fbo), [fbo])
  envTexture.current = fbo.texture
  useEffect(() => {
    scene.environment = fbo.texture
    envDirty.current = true
    return () => {
      scene.environment = null
      fbo.dispose()
    }
  }, [scene, fbo])
  const n = useRef(0)
  useFrame(() => {
    n.current++
    // three r187 only honours material.envMapIntensity when the map is on the material itself
    // (scene.environment uses scene.environmentIntensity), so hand the map to every PBR material
    if (n.current % 30 === 1)
      scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined
        if (!m) return
        for (const x of Array.isArray(m) ? m : [m])
          if (x.isMeshStandardMaterial && x.envMap !== fbo.texture) {
            x.envMap = fbo.texture
            x.needsUpdate = true
          }
      })
    if (!envDirty.current || n.current % 2) return
    envDirty.current = false
    cam.update(gl, vscene)
  }, -1)
  return createPortal(<>{children}</>, vscene)
}
