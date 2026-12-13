// The bottle: one object above all three sheets, standing on Datum A. Reads the store every frame.
// Robust to Dende's model updates: heights, radii and label anchors come from bounding boxes at load,
// part/material names are the contract (handoffs/04-dende-model.md).
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { CALLOUTS } from '../content/copy'
import { DRAWING_SCALE, store } from '../store'
import { relayout } from '../layout'
import { lerpHex } from '../motion/director'
import { drawLabels, type LabelFrame, type Pt } from '../labels'

const RED = new THREE.Color('#B4281F')
const RED_LIFT = new THREE.Color('#FF8F84')
const CUT_INK = '#F2EEE4'

// Where each leader lands, as fractions of the part's own bounding box at rest.
// fx: +1 = right edge (desktop arrowheads land on the edge), negative = into the left half (phone dots
// land on the surface). fy: 0 = bottom, 1 = top.
const ANCHOR: Record<string, { d: [number, number]; p: [number, number] }> = {
  Carry_Loop_Group: { d: [0.92, 0.3], p: [-0.85, 0.3] },
  Cap_Shell: { d: [0.98, 0.5], p: [-0.5, 0.5] },
  Plug: { d: [0.98, 0.45], p: [-0.5, 0.45] },
  Gasket: { d: [0.99, 0.5], p: [-0.8, 0.5] },
  Body: { d: [0.99, 0.55], p: [-0.55, 0.55] },
  Foot_Pad: { d: [0.97, 0.5], p: [-0.6, 0.5] },
}

type Setup = {
  root: THREE.Object3D
  mixer: THREE.AnimationMixer
  action: THREE.AnimationAction | null
  duration: number
  body: THREE.Object3D
  section: THREE.Object3D | null
  cap: THREE.Object3D
  parts: THREE.Object3D[]
  anchors: { d: THREE.Vector3; p: THREE.Vector3 }[] // offsets from the part's origin, metres
  capOffset: THREE.Vector3
  finish: THREE.MeshStandardMaterial[]
  gasket: THREE.MeshStandardMaterial[]
  plane: THREE.Plane
  heightM: number
}

export function Bottle({ url }: { url: string }) {
  const gltf = useGLTF(url, false, true)
  const group = useRef<THREE.Group>(null!)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)

  const S = useMemo<Setup>(() => {
    const root = gltf.scene
    // idempotent: StrictMode (dev) runs this memo twice, and useGLTF caches the scene across mounts
    if (root.userData.datumSetup) return root.userData.datumSetup as Setup
    root.parent?.remove(root)
    root.position.set(0, 0, 0)
    root.scale.setScalar(1)
    const get = (n: string) => root.getObjectByName(n)
    const section = get('Body_Section') ?? null
    if (section) section.visible = false // glTF extra hidden_by_default
    const body = get('Body')!
    const cap = get('Cap_Shell')!

    // materials: clip plane for the mercury rise; restyle Cut for the blue sheet
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6)
    const finish: THREE.MeshStandardMaterial[] = []
    const gasket: THREE.MeshStandardMaterial[] = []
    const cut = new THREE.MeshBasicMaterial({ color: CUT_INK, toneMapped: false, clippingPlanes: [plane] })
    const seen = new Set<THREE.Material>()
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.frustumCulled = false
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const next = mats.map((m) => {
        if (m.name === 'Cut') return cut
        if (!seen.has(m)) {
          seen.add(m)
          m.clippingPlanes = [plane]
          const sm = m as THREE.MeshStandardMaterial
          if (m.name === 'Finish') finish.push(sm)
          if (m.name === 'Gasket') gasket.push(sm)
        }
        return m
      })
      mesh.material = Array.isArray(mesh.material) ? next : next[0]
    })

    // the Explode action, scrubbed by the director's step count
    const mixer = new THREE.AnimationMixer(root)
    const clip = gltf.animations.find((a) => a.name === 'Explode') ?? gltf.animations[0]
    let action: THREE.AnimationAction | null = null
    if (clip) {
      action = mixer.clipAction(clip)
      action.setLoop(THREE.LoopOnce, 1)
      action.clampWhenFinished = true
      action.play()
    }
    const duration = clip?.duration ?? 4
    const pose = (t: number) => {
      if (!action) return
      action.time = Math.min(t, duration - 1e-4)
      mixer.update(0)
      root.updateMatrixWorld(true)
    }

    const names = ['Foot_Pad', 'Body', 'Gasket', 'Plug', 'Cap_Shell', 'Carry_Loop_Group']
    const visibleParts = names.map(get).filter(Boolean) as THREE.Object3D[]
    const boxOf = (objs: THREE.Object3D[]) => {
      const b = new THREE.Box3()
      objs.forEach((o) => b.expandByObject(o, true))
      return b
    }
    // measurements at rest
    pose(0)
    const rest = boxOf(visibleParts)
    const bodyBox = boxOf([body])
    const capBox = boxOf([cap])
    const anchors = CALLOUTS.map((c) => {
      const part = get(c.node)!
      const b = boxOf([part])
      const o = part.getWorldPosition(new THREE.Vector3())
      const a = ANCHOR[c.node]
      const at = (fx: number, fy: number) =>
        new THREE.Vector3(
          (fx >= 0 ? b.max.x * fx : -b.min.x * fx) - o.x,
          THREE.MathUtils.lerp(b.min.y, b.max.y, fy) - o.y,
          0,
        )
      return { d: at(...a.d), p: at(...a.p) }
    })
    const capO = cap.getWorldPosition(new THREE.Vector3())
    const capOffset = new THREE.Vector3(0, (capBox.min.y + capBox.max.y) / 2 - capO.y, 0)
    // exploded stack height
    pose(duration)
    const exploded = boxOf(visibleParts)
    pose(0)

    const heightM = rest.max.y - Math.min(0, rest.min.y)
    store.model = {
      heightM,
      explodedM: exploded.max.y - Math.min(0, exploded.min.y),
      radiusM: Math.max(bodyBox.max.x, -bodyBox.min.x),
      capRadiusM: Math.max(capBox.max.x, -capBox.min.x),
      capCenterM: (capBox.min.y + capBox.max.y) / 2,
    }
    return (root.userData.datumSetup = {
      root, mixer, action, duration, body, section, cap,
      parts: CALLOUTS.map((c) => get(c.node)!), anchors, capOffset, finish, gasket, plane, heightM,
    })
  }, [gltf])

  // relayout now that the real proportions are known (chart, hero size, label column)
  useLayoutEffect(() => {
    relayout()
  }, [S])

  // compile shaders off the main thread, then reveal (snippets/deferred-3d.md)
  useLayoutEffect(() => {
    let live = true
    const done = () => {
      if (!live) return
      group.current.visible = true
      store.modelReady = true
      store.dirty = true
      invalidate()
    }
    // the clip plane would hide everything from compileAsync's visibility walk; open it for the compile
    S.plane.constant = 1e6
    gl.compileAsync(scene, camera).then(done, done)
    group.current.visible = false
    return () => {
      live = false
    }
  }, [S, gl, scene, camera, invalidate])

  const v = useMemo(() => new THREE.Vector3(), [])
  const frame = useMemo<LabelFrame>(
    () => ({ anchors: CALLOUTS.map(() => ({ x: 0, y: 0 })), cap: { x: 0, y: 0, r: 0 }, body: { cx: 0, r: 0 } }),
    [],
  )
  const tmpColor = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    const s = store
    const L = s.layout
    if (!L || !group.current) return
    const k = THREE.MathUtils.lerp(1, DRAWING_SCALE, s.sc)
    const scale = L.pxPerM * k
    // base point: on the red line, never moves
    group.current.position.set(L.axisX, -(L.datumY - 0.5), 0)
    group.current.scale.setScalar(scale)

    // explode: step k (0..7) moves during [0.5k, 0.5k + 1/3] s of the clip (Dende's table)
    const whole = Math.floor(s.n + 1e-6)
    const t = Math.min(S.duration, 0.5 * whole + (1 / 3) * (s.n - whole))
    if (S.action) {
      S.action.time = Math.min(t, S.duration - 1e-4)
      S.mixer.update(0)
    }
    // section A–A replaces the body as the body lifts off (drawing sheet only)
    const sectioned = s.onBlue && s.n > 7 + 1e-3 && !!S.section
    S.body.visible = !sectioned
    if (S.section) S.section.visible = sectioned

    // colours: finish (indexed step), gasket red -> lifted red on the blue
    const hex = lerpHex(s.finishFrom, s.finishTo, s.finishT)
    S.finish.forEach((m) => m.color.set(hex))
    tmpColor.copy(RED).lerp(RED_LIFT, s.gasketBlue)
    S.gasket.forEach((m) => m.color.copy(tmpColor))

    // mercury rise: done in screen space by motion/entrance.ts (a clip on the .gl layer), so the
    // hollow body is never cut open. The 3D plane stays open.
    S.plane.constant = 1e6

    // labels: re-project part-anchored points (orthographic px camera: screen = (x, -y))
    group.current.updateMatrixWorld(true)
    S.parts.forEach((p, i) => {
      p.getWorldPosition(v)
      const o = L.phone ? S.anchors[i].p : S.anchors[i].d
      const pt: Pt = frame.anchors[i]
      pt.x = v.x + o.x * scale
      pt.y = -(v.y + o.y * scale)
    })
    S.cap.getWorldPosition(v)
    frame.cap.x = v.x
    frame.cap.y = -(v.y + S.capOffset.y * scale)
    frame.cap.r = s.model.capRadiusM * scale
    frame.body.cx = L.axisX
    frame.body.r = s.model.radiusM * scale
    drawLabels(frame)
  })

  return (
    <group ref={group} visible={false}>
      <primitive object={S.root} />
    </group>
  )
}
