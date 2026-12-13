// The one continuous scene. Camera: ORTHOGRAPHIC, square-on (front elevation), in CSS-pixel units.
// Why orthographic: an engineering elevation has no perspective (sheet 2 is a drawing, and the "3 : 4"
// scale step must read as a scale change, not a dolly), and with 1 world unit = 1 CSS px from the
// stage's top-left, the bottle's base point is literally the same number as the SVG red line's y,
// so it sits on the line at every viewport size without projection maths. Labels project for free.
import { Suspense, useEffect, useLayoutEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { coarsePointer, store } from '../store'
import { setFrameRequester } from '../motion/scroll'
import { loadModel } from './modelLoader'
import { Bottle } from './Bottle'
import { useState } from 'react'

function PixelCamera() {
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    camera.left = 0
    camera.right = size.width
    camera.top = 0
    camera.bottom = -size.height
    camera.near = 1
    camera.far = 6000
    camera.zoom = 1
    camera.position.set(0, 0, 3000)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, invalidate])
  return null
}

function Studio() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.6
    gl.localClippingEnabled = true
    setFrameRequester(invalidate)
    invalidate()
    return () => {
      setFrameRequester(null)
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene, invalidate])
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-1.2, 1.6, 2]} intensity={1.1} />
      <directionalLight position={[1.5, 0.4, 1]} intensity={0.45} />
    </>
  )
}

export default function Scene() {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => void loadModel().then(setUrl), [])
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={[1, coarsePointer ? 1.5 : 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
      camera={{ manual: true, position: [0, 0, 3000], near: 1, far: 6000 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      onCreated={() => void (store.dirty = true)}
    >
      <PixelCamera />
      <Studio />
      <Suspense fallback={null}>{url && <Bottle url={url} />}</Suspense>
    </Canvas>
  )
}
