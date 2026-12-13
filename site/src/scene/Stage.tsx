// The 3D, as its own chunk: App loads it after first paint and fonts (S1, performance.md #1/#3), so
// the page shell (type, nav, the turn button) paints and becomes interactive before three.js parses.
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { Scene } from './Scene'
import { S, LITE } from '../state/store'

// loading progress for the kicker's LOADING NN% (the page reads S.progress)
THREE.DefaultLoadingManager.onProgress = (_url, loaded, total) => {
  S.progress = total ? Math.round((loaded / total) * 100) : 0
}

export default function Stage() {
  return (
    <Canvas
      dpr={LITE ? [1, 1.5] : [1, 2]}
      shadows={{ type: THREE.PCFShadowMap }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 26, near: 0.03, far: 12, position: [0, 0.27, 0.75] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping
        gl.outputColorSpace = THREE.SRGBColorSpace
        // (a transparent clear: ContactShadows renders its depth pass with the renderer's clear colour)
      }}
    >
      <Scene />
    </Canvas>
  )
}
