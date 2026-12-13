// D2 "In hand": a warm still life. Terracotta room, a travertine block, hard late sun and a leaf
// dapple on the wall. The bottle doesn't move unless touched; the cap unscrews under your finger.
import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, RoundedBox, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { CALLOUTS_D2 } from './copy'
import { s2, ui2 } from './store'
import { earthenRender, leafGobo, travertine } from './textures'
import { D2, DEG, clamp, decay, seg, springStep } from '../motion/curves'
import { DEMO, FRAME, LITE, MOTION, REDUCED } from '../shared/params'
import { fitPoints, frameProduct, project } from '../../shared/frameProduct'
import { MODEL_URL, setupDatum, type Datum, type MatTable, type PartName } from '../../shared/model'
import { StudioEnv, envTexture } from '../../shared/StudioEnv'
import { LoupeRenderer, leaderTo, loupe, loupeFocus, loupeUI } from '../../shared/Loupe'

const MATS: MatTable = {
  Finish: { color: new THREE.Color('#BFC3C6'), metalness: 1, roughness: 0.3, envMapIntensity: 1.15 },
  Steel_Raw: { metalness: 1, roughness: 0.18, envMapIntensity: 1.0 },
  // section A-A (review 12): bright matte cut stock, and the vacuum as "nothing"
  Cut: { color: new THREE.Color('#ECE7DD'), metalness: 0, roughness: 0.45, emissive: new THREE.Color('#ECE7DD'), emissiveIntensity: 0.18, envMapIntensity: 0.6 },
  Gap: { color: new THREE.Color('#0A0B0D'), metalness: 0, roughness: 1, envMapIntensity: 0, aoStrength: 0 },
  Gasket: { color: new THREE.Color('#2440B8'), metalness: 0, roughness: 0.45, sheen: 0.3, sheenColor: new THREE.Color('#7D93FF') },
  Plug: { color: new THREE.Color('#2A2E33'), metalness: 0, roughness: 0.55 },
  // a grey part lying on the stone, not a hole in it (review 12, N3)
  Silicone: { color: new THREE.Color('#4A4E53'), metalness: 0, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#B8B0A8') },
}

const B = FRAME === 'b'
const KEY_DIR = (() => {
  const az = -110 * DEG, el = 30 * DEG
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
})()
const ORIGIN = new THREE.Vector3()
// Room albedo: the spec's #B5532F, lifted in green and blue. Neutral tone mapping subtracts a small
// black offset from every channel, which crushed #B5532F's blue to zero and rendered the wall a hot
// orange; this albedo renders the shade at about the spec's #8A3C22 instead.
const WALL = '#B86B5C'
// 0.90 m long instead of 0.60 so the block runs out of frame on both sides at this framing
const PLINTH = { w: 0.9, h: 0.09, d: 0.35 }

// ---------------------------------------------------------------- knolling layout (Frame B) ---
type Knoll = {
  plinthPos: THREE.Vector3
  plinthRotY: number
  bounds: THREE.Box3
  anchors: THREE.Vector3[] // world, one per CALLOUTS_D2 entry
}

function knoll(D: Datum, phone: boolean): Knoll {
  const P = D.parts
  const box = new THREE.Box3()
  const camDir = new THREE.Vector3(0, Math.sin(72 * DEG), Math.cos(72 * DEG))
  const orient = (name: PartName): THREE.Quaternion => {
    const q = new THREE.Quaternion()
    if (name === 'Body_Section') {
      // lie the body down along its run (desktop: neck to +x; phone: neck toward the viewer, +z, so the
      // shoulder sits just above the loupe under it)
      const run = phone ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), run)
      // roll about the run so the removed quarter (local +x/+z bisector) faces the camera
      const bis = new THREE.Vector3(1, 0, 1).normalize().applyQuaternion(q)
      const want = camDir.clone().projectOnPlane(run).normalize()
      const have = bis.projectOnPlane(run).normalize()
      const roll = new THREE.Quaternion().setFromUnitVectors(have, want)
      return roll.multiply(q)
    }
    if (name === 'Carry_Loop_Group') return q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
    if (name === 'Cap_Shell' || name === 'Plug') return q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)
    // the pad tilted 6 deg, one edge on the stone: the key catches its 2.5 mm rim
    if (name === 'Foot_Pad') return q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -6 * DEG)
    return q
  }
  const sizes = new Map<PartName, { q: THREE.Quaternion; b: THREE.Box3 }>()
  const names: PartName[] = ['Carry_Loop_Group', 'Cap_Shell', 'Plug', 'Gasket', 'Body_Section', 'Foot_Pad']
  for (const n of names) {
    const node = P[n].node
    node.position.set(0, 0, 0)
    node.quaternion.copy(orient(n))
    node.updateMatrixWorld(true)
    sizes.set(n, { q: node.quaternion.clone(), b: new THREE.Box3().setFromObject(node, true) })
  }
  const place = (n: PartName, cx: number, cz: number) => {
    const { q, b } = sizes.get(n)!
    const c = b.getCenter(new THREE.Vector3())
    P[n].node.quaternion.copy(q)
    P[n].node.position.set(cx - c.x, -b.min.y, cz - c.z)
  }
  const W = (n: PartName) => sizes.get(n)!.b.max.x - sizes.get(n)!.b.min.x
  const Dz = (n: PartName) => sizes.get(n)!.b.max.z - sizes.get(n)!.b.min.z
  const GAP = 0.024
  const small: PartName[] = ['Carry_Loop_Group', 'Cap_Shell', 'Plug', 'Gasket']
  if (!phone) {
    // front row: foot pad, then the body lying along the front edge; back row: the small parts
    const rowW = W('Foot_Pad') + GAP + W('Body_Section')
    let x = -rowW / 2
    const bodyZ = 0.045
    place('Foot_Pad', x + W('Foot_Pad') / 2, bodyZ)
    x += W('Foot_Pad') + GAP
    place('Body_Section', x + W('Body_Section') / 2, bodyZ)
    const smallW = small.reduce((s, n) => s + W(n), 0) + GAP * (small.length - 1)
    const rowZ = bodyZ - Dz('Body_Section') / 2 - GAP - Math.max(...small.map(Dz)) / 2
    let sx = -rowW / 2 + (rowW - smallW) / 2 + 0.03
    for (const n of small) {
      place(n, sx + W(n) / 2, rowZ)
      sx += W(n) + GAP
    }
  } else {
    // rotated: the body runs up the left; the small parts and the foot pad form a column to its right
    const colX = 0.04
    const bodyX = colX - GAP - Math.max(...[...small, 'Foot_Pad' as PartName].map(W)) / 2 - W('Body_Section') / 2 + 0.004
    const list: PartName[] = [...small, 'Foot_Pad']
    const colH = list.reduce((s, n) => s + Dz(n), 0) + GAP * (list.length - 1)
    let z = -colH / 2
    for (const n of list) {
      place(n, colX, z + Dz(n) / 2)
      z += Dz(n) + GAP
    }
    place('Body_Section', bodyX, -colH / 2 + Dz('Body_Section') / 2)
  }
  D.root.updateMatrixWorld(true)
  const bounds = new THREE.Box3()
  for (const n of names) bounds.union(box.setFromObject(P[n].node, true))

  // anchors on each part's edge, in world space
  const anchors = CALLOUTS_D2.map((c) => {
    const b = new THREE.Box3().setFromObject(P[c.node as PartName].node, true)
    const ctr = b.getCenter(new THREE.Vector3())
    if (c.anchor === 'gap') {
      // the vacuum gap on whichever cut face is nearer the viewer (lower on screen)
      const p = P.Body_Section
      const y = p.yMin + (p.yMax - p.yMin) * 0.42
      const r = p.radius - 0.0025
      const a = new THREE.Vector3(0, y, r).applyMatrix4(p.node.matrixWorld)
      const b2 = new THREE.Vector3(r, y, 0).applyMatrix4(p.node.matrixWorld)
      return phone ? (a.x > b2.x ? a : b2) : a.z > b2.z ? a : b2
    }
    if (phone && c.node === 'Body_Section') return new THREE.Vector3(b.max.x, b.max.y * 0.7, b.min.z + (b.max.z - b.min.z) * 0.4)
    if (phone) return new THREE.Vector3(b.max.x, b.max.y * 0.7, ctr.z)
    if (c.side === 'above') return new THREE.Vector3(ctr.x, b.max.y * 0.8, b.min.z)
    if (c.side === 'right') return new THREE.Vector3(b.max.x, b.max.y * 0.6, ctr.z)
    return new THREE.Vector3(ctr.x, b.max.y * 0.8, b.max.z)
  })

  // the stone under it: desktop, the layout sits near the block's left end (the h2 stays on the
  // terracotta); phone, near its far end (the h2 stays above the block)
  const plinthPos = new THREE.Vector3()
  let plinthRotY = 0
  if (!phone) {
    // more stone behind the small parts than in front, so their labels stay on the stone
    plinthPos.set(bounds.min.x - 0.016 + PLINTH.w / 2, -PLINTH.h / 2, bounds.min.z - 0.135 + PLINTH.d / 2)
  } else {
    plinthRotY = Math.PI / 2
    plinthPos.set((bounds.min.x + bounds.max.x) / 2 + 0.02, -PLINTH.h / 2, bounds.min.z - 0.014 + PLINTH.w / 2)
  }
  return { plinthPos, plinthRotY, bounds, anchors }
}

// ---------------------------------------------------------------- director ---
const nearest = (a: number) => clamp(Math.round(a / 90) * 90, 0, 270)
function magnet(a: number) {
  const d = nearest(a)
  return Math.abs(a - d) <= D2.detentWindow ? d : a
}

function Director() {
  const freeP = useRef(0)
  const warm = useRef(0)
  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 1 / 20)
    s2.fps.push(dt0)
    if (s2.fps.length > 600) s2.fps.shift()
    if (!s2.ready || B) return
    // warm-up frames after the reveal (first shadow pass with the bottle) before the clock runs
    if (warm.current++ < 8) return
    if (MOTION) s2.t += dt
    const t = s2.t

    // entrance: the cap hovers 40 mm up, descends, and screws itself on in three quarter-turns
    if (MOTION && t < 2.0) {
      if (REDUCED) {
        s2.hover = 0
        s2.raw = 0
        s2.cap.x = 0
      } else {
        s2.hover = 40 * (1 - D2.carry(seg(t, 0.4, 0.35)))
        const turns = [0.75, 1.13, 1.51]
        let a = 270
        turns.forEach((t0, i) => (a -= 90 * D2.thread(seg(t, t0, 0.32))))
        // the last quarter seats on the detent spring: hand the spring a target, not a position
        s2.raw = a
        if (t < 1.51) s2.cap.x = a
      }
    }

    // demo: a scripted hand unscrews it, one detent at a time
    if (DEMO && t > 3.8) {
      const d = t - 3.8
      const k = Math.floor(d / 1.15)
      const p = d - k * 1.15
      if (k < 3) {
        s2.twisting = p < 0.75
        s2.raw = Math.min(270, k * 90 + 90 * D2.carry(Math.min(1, p / 0.75)) + (p < 0.75 ? 0 : 0))
        if (!s2.twisting) s2.raw = (k + 1) * 90
      } else s2.twisting = false
    }

    // the cap: the hand (or the button) sets a target, the detent spring carries it
    let target: number
    if (s2.tween) {
      const p = clamp((performance.now() - s2.tween.t0) / 1000 / s2.tween.dur)
      target = s2.tween.from + (s2.tween.to - s2.tween.from) * D2.thread(p)
      if (p >= 1) {
        s2.raw = s2.tween.to
        s2.tween = null
      }
    } else if (s2.twisting) target = magnet(s2.raw)
    else if (MOTION && t < 2.0) target = s2.raw
    else target = s2.raw = nearest(s2.raw)
    if (REDUCED && !s2.twisting) s2.cap.x = target
    else springStep(s2.cap, target, D2.detent.k, D2.detent.zeta, dt)

    // detents: count them, buzz on Android
    const d = Math.round(s2.cap.x / 90)
    if (Math.abs(s2.cap.x - d * 90) < 2.5 && d !== s2.detent && t > 2) {
      s2.detent = clamp(d, 0, 3)
      // Android only, and only after a real gesture (Chrome blocks and logs it otherwise)
      if ((s2.twisting || s2.tween) && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8)
    }
    // free after the third quarter: it lifts 18 mm (glide 0.6 s); turning back screws it on again
    const wantFree = s2.cap.x > 266 && !s2.twisting ? 1 : 0
    if (s2.cap.x < 262) freeP.current = Math.max(0, freeP.current - dt / 0.4)
    else if (wantFree) freeP.current = Math.min(1, freeP.current + dt / 0.6)
    s2.free = REDUCED ? (freeP.current > 0 ? 1 : 0) : D2.glide(freeP.current)

    // the body spin: heavy inertia, no spring home
    if (!s2.spinning) {
      s2.spin.x += (REDUCED ? 0 : s2.spin.v) * dt
      s2.spin.v = decay(s2.spin.v, D2.spinFriction, dt)
    }
    // entrance push-in: 4% over 2.4 s from 1.8 s
    s2.dolly = MOTION && !REDUCED ? 1 / 0.96 - (1 / 0.96 - 1) * seg(t, 1.8, 2.4, D2.glide) : 1
  }, -3)
  return null
}

// ---------------------------------------------------------------- camera ---
function Rig({ layout }: { layout: Knoll | null }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const tmp = useMemo(() => ({ target: new THREE.Vector3(0, 0.137, 0), top: new THREE.Vector3(0, 0.2746, 0) }), [])
  useFrame(({ clock }) => {
    const { width: W, height: H } = size
    const phone = W < 768
    s2.camera = camera
    s2.W = W
    s2.H = H
    const live = MOTION && !REDUCED
    const time = clock.elapsedTime
    // idle breathing: a handheld held very still (+-0.4 deg yaw over 11 s, +-0.25 deg pitch over 7 s)
    const by = live ? 0.4 * Math.sin((time * 2 * Math.PI) / 11) : 0
    const bp = live ? 0.25 * Math.sin((time * 2 * Math.PI) / 7 + 1) : 0
    if (B && layout) {
      const pts: THREE.Vector3[] = []
      const b = layout.bounds
      for (const x of [b.min.x, b.max.x]) for (const y of [0, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new THREE.Vector3(x, y, z))
      fitPoints(camera, W, H, {
        fov: 26,
        pitch: -72,
        target: b.getCenter(new THREE.Vector3()).setY(0),
        points: pts,
        // desktop: the spec's x 520-1376, less room on the right for the body's label beyond its neck
        // room left for the loupe: right of the neck on desktop, under the body on phones
        rect: phone ? [20, 150, 250, 590] : [530, 110, 1110 * (W / 1440), 800 * (H / 900)],
      })
    } else {
      frameProduct(camera, W, H, {
        fov: 26,
        pitch: -10 + bp,
        yaw: by,
        target: tmp.target,
        base: ORIGIN,
        top: tmp.top,
        heightFrac: phone ? 0.63 : 0.8,
        axisX: W * (phone ? 0.5 : 0.62),
        baseY: phone ? (610 / 664) * H : (800 / 900) * H,
        dolly: s2.dolly,
      })
    }
    camera.near = 0.03
    camera.far = 12
    camera.updateProjectionMatrix()
  }, -2)
  return null
}

// ---------------------------------------------------------------- the room ---
function Room() {
  const tex = useMemo(() => earthenRender(512), [])
  useLayoutEffect(() => {
    tex.map.repeat.set(4, 8 / 3)
    tex.normalMap.repeat.set(4, 8 / 3)
  }, [tex])
  const wallZ = B ? -0.8 : -0.28
  return (
    <>
      <mesh position={[0, 0.91, wallZ]} receiveShadow>
        <planeGeometry args={[3, 2]} />
        <meshStandardMaterial color={WALL} map={tex.map} normalMap={tex.normalMap} normalScale={new THREE.Vector2(0.25, 0.25)} roughness={0.95} envMapIntensity={0.45} />
      </mesh>
      <mesh position={[0, -PLINTH.h, wallZ + 1]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[3, 2]} />
        <meshStandardMaterial color={WALL} map={tex.map} normalMap={tex.normalMap} normalScale={new THREE.Vector2(0.25, 0.25)} roughness={0.95} envMapIntensity={0.45} />
      </mesh>
    </>
  )
}

function Plinth({ layout }: { layout: Knoll | null }) {
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#D8C7AE', roughness: 0.6, metalness: 0, envMapIntensity: 1.1 })
    travertine(m)
    return m
  }, [])
  // hero: the bottle stands near the back edge, so the block's top edge meets the wall low in frame
  const pos = layout ? layout.plinthPos : new THREE.Vector3(-0.08, -PLINTH.h / 2, PLINTH.d / 2 - 0.075)
  return (
    <RoundedBox args={[PLINTH.w, PLINTH.h, PLINTH.d]} radius={0.002} smoothness={3} bevelSegments={2} creaseAngle={0.5}
      position={pos} rotation-y={layout ? layout.plinthRotY : 0} material={mat} castShadow receiveShadow />
  )
}

// ---------------------------------------------------------------- lights ---
function Lights({ layout }: { layout: Knoll | null }) {
  const key = useRef<THREE.DirectionalLight>(null!)
  const dapple = useRef<THREE.SpotLight>(null!)
  const glow = useRef<THREE.SpotLight>(null!)
  const scene = useThree((s) => s.scene)
  const gobo = useMemo(() => leafGobo(512), [])
  const centre = layout ? layout.bounds.getCenter(new THREE.Vector3()).setY(0) : new THREE.Vector3(0, 0.1, 0)
  useLayoutEffect(() => {
    key.current.position.copy(KEY_DIR).multiplyScalar(2).add(centre)
    key.current.target.position.copy(centre)
    scene.add(key.current.target)
    // aimed a little right of the first pass, so the leaves sway clear of the turn control (review 12, N4)
    dapple.current.target.position.set(0.3, 0.22, -0.28)
    scene.add(dapple.current.target)
    glow.current.target.position.set(0.3, 0.25, -0.28)
    scene.add(glow.current.target)
  }, [scene, centre])
  useFrame(({ clock }) => {
    // the leaves sway: a slow noise offset on the gobo (1.5% at about 0.15 Hz)
    if (!MOTION || REDUCED) return
    const t = clock.elapsedTime
    gobo.offset.set(
      0.015 * (Math.sin(t * 0.94) * 0.7 + Math.sin(t * 2.1 + 1.3) * 0.3),
      0.01 * (Math.sin(t * 0.71 + 2) * 0.7 + Math.sin(t * 1.7) * 0.3),
    )
  })
  const big = LITE ? 1024 : 4096
  return (
    <>
      <directionalLight
        ref={key}
        color="#FFD9AE"
        intensity={3.0}
        castShadow
        shadow-mapSize={[big, big]}
        shadow-radius={2}
        shadow-bias={-0.0001}
        shadow-normalBias={0.002}
        shadow-camera-left={-0.42}
        shadow-camera-right={0.42}
        shadow-camera-top={0.42}
        shadow-camera-bottom={-0.42}
        shadow-camera-near={0.5}
        shadow-camera-far={4}
      />
      {/* the leaf dapple: through the unseen window, onto the wall behind and above the bottle */}
      <spotLight ref={dapple} color="#FFE2C2" intensity={B ? 0 : 4.5} position={[1.2, 1.5, 0.9]} angle={0.115} penumbra={0.3} decay={0}
        map={gobo} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
      {/* the room's own falloff: brighter behind the bottle, darker toward the type */}
      <spotLight ref={glow} color="#FFE6CF" intensity={B ? 0 : 0.4} position={[0.3, 1.4, 1.6]} angle={0.4} penumbra={1} decay={0} />
      <hemisphereLight args={['#F6F4F2', '#D8BFAE', B ? 0.6 : 0.36]} />
    </>
  )
}

function Former({ position, scale, intensity, color = '#ffffff' }: { position: [number, number, number]; scale: [number, number]; intensity: number; color?: string }) {
  const ref = useRef<THREE.Mesh>(null!)
  useLayoutEffect(() => ref.current.lookAt(0, 0, 0), [position])
  const c = useMemo(() => new THREE.Color(color).multiplyScalar(intensity), [color, intensity])
  return (
    <mesh ref={ref} position={position} scale={[scale[0], scale[1], 1]}>
      <planeGeometry />
      <meshBasicMaterial color={c} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Env() {
  return (
    <StudioEnv resolution={LITE ? 256 : 512} background="#3A2C26">
      {/* the window: a tall slot straddling the horizon, because a camera looking down 10 deg sees the
          lower half of the room in the bottle's vertical wall */}
      <Former position={[-2.7, 0.15, 1.5]} scale={[0.45, 3.2]} intensity={34} color="#FFEBD6" />
      {/* the floor bounce, coloured like the travertine in front of the bottle */}
      <Former position={[0, -1.6, 1.6]} scale={[5, 2.4]} intensity={0.7} color="#D6BF9F" />
      <Former position={[0, -2, 0.5]} scale={[5, 5]} intensity={0.3} color="#D9825A" />
      {/* a neutral dark card on the right: the shade edge goes charcoal, not rust (review 12, N1) */}
      {/* (intensity 4.5, not 1: Neutral tone mapping's black offset turns a dimmer reflection rust-brown) */}
      <Former position={[2.4, 0.4, 0.8]} scale={[2.2, 4]} intensity={4.5} color="#2A2B2D" />
      {/* and its continuation behind, which the grazing silhouette sees */}
      <Former position={[1.6, 0.3, -1.8]} scale={[2.6, 4]} intensity={4} color="#2E2A28" />
      <Former position={[0.5, 0.8, 3]} scale={[3, 2]} intensity={1.7} color="#FFF4EA" />
    </StudioEnv>
  )
}

// ---------------------------------------------------------------- the bottle ---
function Bottle() {
  const gltf = useGLTF(MODEL_URL, false, true)
  const D = useMemo<Datum>(() => setupDatum(gltf, MATS), [gltf])
  const size = useThree((s) => s.size)
  const phone = size.width < 768
  const layout = useMemo(() => (B ? knoll(D, phone) : null), [D, phone])
  const group = useRef<THREE.Group>(null!)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)

  useLayoutEffect(() => {
    let live = true
    // take the environment now, so the compile below is the only one (no hitch after the reveal)
    D.root.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined
      if (m) for (const x of Array.isArray(m) ? m : [m]) if (x.isMeshStandardMaterial) x.envMap = envTexture.current
    })
    const done = () => {
      if (!live) return
      group.current.visible = true
      s2.ready = true
    }
    gl.compileAsync(scene, camera).then(done, done)
    group.current.visible = false
    return () => {
      live = false
    }
  }, [gl, scene, camera, D])

  useLayoutEffect(() => {
    D.parts.Body.node.visible = !B
    D.parts.Body_Section.node.visible = B
  }, [D])

  // picking: the cap (and its loop) by raycast on the meshes; the body by a proxy cylinder
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const proxy = useMemo(() => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.215, 16), new THREE.MeshBasicMaterial())
    m.position.y = 0.2155 / 2
    m.updateMatrixWorld()
    return m
  }, [])
  useLayoutEffect(() => {
    const capMeshes = [...D.parts.Cap_Shell.meshes, ...D.parts.Carry_Loop_Group.meshes, ...D.parts.Plug.meshes]
    s2.pick = (x, y) => {
      if (!s2.camera || B) return null
      ray.setFromCamera(new THREE.Vector2((x / s2.W) * 2 - 1, -(y / s2.H) * 2 + 1), s2.camera)
      const cap = ray.intersectObjects(capMeshes, false)[0]
      const body = ray.intersectObject(proxy)[0]
      if (cap && (!body || cap.distance <= body.distance + 0.01)) return 'cap'
      return body ? 'body' : null
    }
  }, [D, ray, proxy])

  const v = useMemo(() => new THREE.Vector3(), [])
  const w = useMemo(() => new THREE.Vector3(), [])
  const ys = useMemo(() => new Float64Array(CALLOUTS_D2.length), [])
  useFrame(() => {
    const cam = s2.camera
    if (!cam) return
    if (!B) {
      group.current.rotation.y = D2.heroYaw * DEG + s2.spin.x
      // the cap assembly: rotates with the thread and climbs it (2.4 mm over 270 deg), then lifts free
      const a = s2.cap.x * DEG
      const rise = ((clamp(s2.cap.x, 0, 300) / 270) * D2.riseMm + s2.free * D2.freeLiftMm + s2.hover) / 1000
      for (const n of ['Cap_Shell', 'Plug', 'Carry_Loop_Group'] as const) {
        const p = D.parts[n]
        p.node.position.set(p.restPos.x, p.restPos.y + rise, p.restPos.z)
        p.node.quaternion.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, a).multiply(p.restQuat)
      }
      // where the turn control goes: beside the cap, on screen
      group.current.updateMatrixWorld(true)
      const cp = D.parts.Cap_Shell
      v.set(0, (cp.yMin + cp.yMax) / 2, 0).applyMatrix4(cp.node.matrixWorld)
      project(v, cam, s2.W, s2.H, w)
      const cx = w.x, cy = w.y
      v.set(cp.radius, (cp.yMin + cp.yMax) / 2, 0).applyMatrix4(cp.node.matrixWorld)
      project(v, cam, s2.W, s2.H, w)
      s2.capScreen = { x: cx, y: cy, r: Math.abs(w.x - cx) }
      // 40 px lower than level with the cap: out of the dapple's sway
      if (ui2.control && s2.W >= 768) ui2.control.style.transform = `translate3d(${(cx + s2.capScreen.r + 36).toFixed(1)}px, ${(cy + 18).toFixed(1)}px, 0)`
      return
    }
    // Frame B labels: beside each part on the stone, leaders with arrowheads on the part's edge
    if (!layout) return
    const W = s2.W
    const pts = layout.anchors.map((a) => project(a, cam, W, s2.H, new THREE.Vector3()))
    const GI = CALLOUTS_D2.findIndex((c) => c.anchor === 'gap')
    const BI = CALLOUTS_D2.findIndex((c) => c.node === 'Body_Section' && !c.anchor)
    // the loupe: on desktop right of the neck, on phones under the body's neck end
    const R = phone ? 66 : 100
    const hasLoupe = loupeFocus(D, cam, loupe.focus, loupe.normal)
    const f = project(loupe.focus, cam, W, s2.H, new THREE.Vector3())
    loupe.on = hasLoupe
    if (hasLoupe) {
      const bb = new THREE.Box3().setFromObject(D.parts.Body_Section.node, true)
      const end = project(phone ? new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y * 0.5, bb.max.z) : new THREE.Vector3(bb.max.x, bb.max.y * 0.5, (bb.min.z + bb.max.z) / 2), cam, W, s2.H, new THREE.Vector3())
      loupe.r = R
      if (phone) {
        loupe.cx = Math.max(20 + R, Math.min(f.x, 200 - R))
        loupe.cy = end.y + 22 + R
      } else {
        loupe.cx = Math.min(W - 40 - R, end.x + 44 + R)
        loupe.cy = Math.min(s2.H - 120 - R, Math.max(f.y - 30, 120 + R))
      }
      loupe.bg.setRGB(0.42, 0.35, 0.27)
      loupeUI.rim?.setAttribute('cx', loupe.cx.toFixed(1))
      loupeUI.rim?.setAttribute('cy', loupe.cy.toFixed(1))
      loupeUI.rim?.setAttribute('r', (R + 0.5).toFixed(1))
    }
    if (phone) {
      // one column: keep each label's top near its part, never overlapping (heights measured)
      pts.forEach((p, i) => (ys[i] = p.y - 9))
      // the body's label sits level with a gap between the column's parts, so its leader crosses
      // between them, never over one; the others relax around it
      const col = CALLOUTS_D2.map((c, i) => (c.node === 'Body_Section' ? -1 : i)).filter((i) => i >= 0).sort((i, j) => pts[i].y - pts[j].y)
      const gaps: number[] = []
      for (let k = 1; k < col.length; k++) gaps.push((pts[col[k - 1]].y + pts[col[k]].y) / 2)
      let g = gaps[0] ?? pts[BI].y
      for (const y of gaps) if (Math.abs(y - pts[BI].y) < Math.abs(g - pts[BI].y)) g = y
      ys[BI] = g - 9
      const pinned = new Set<number>([BI, GI])
      const order = [...ys.keys()].filter((i) => i !== GI).sort((i, j) => ys[i] - ys[j])
      const h = (i: number) => (ui2.labels[i]?.el.offsetHeight ?? 30) + 8
      for (let it = 0; it < 60; it++)
        for (let k = 1; k < order.length; k++) {
          const a = order[k - 1], b = order[k]
          const need = h(a)
          const d = ys[b] - ys[a]
          if (d < need) {
            const pa = pinned.has(a), pb = pinned.has(b)
            const ka = pa ? 0 : pb ? 1 : 0.5
            ys[a] -= (need - d) * ka
            ys[b] += (need - d) * (1 - ka)
          }
        }
    }
    // knolling: the labels above the small parts share one baseline
    let rowY = Infinity
    CALLOUTS_D2.forEach((c, i) => c.side === 'above' && (rowY = Math.min(rowY, pts[i].y)))
    CALLOUTS_D2.forEach((c, i) => {
      const L = ui2.labels[i]
      if (!L) return
      const p = pts[i]
      const lw = L.el.offsetWidth, lh = L.el.offsetHeight
      let lx: number, ly: number, d: string, head: string
      if (i === GI) {
        // the loupe's caption, under it; the leader runs from the loupe's rim to the shoulder
        if (!hasLoupe) return
        if (phone) L.el.style.width = 'auto'
        lx = phone ? 20 : loupe.cx - lw / 2
        ly = loupe.cy + R + 10
        const ex = phone ? loupe.cx + R * 0.71 : loupe.cx - R
        const ey = phone ? loupe.cy - R * 0.71 : loupe.cy
        const t = phone
          ? { d: `M${ex.toFixed(1)},${ey.toFixed(1)}L${f.x.toFixed(1)},${(f.y + 7).toFixed(1)}`, head: `M${f.x.toFixed(1)},${f.y.toFixed(1)}l-3.2,7h6.4z` }
          : leaderTo(ex, ey, Math.max(f.x + 20, ex - 14), f.x, f.y)
        d = t.d
        head = t.head
      } else if (phone) {
        lx = 248
        ly = ys[i]
        const x0 = lx - 8
        const yy = ly + 9
        const knee = Math.max(p.x + 14, x0 - 18)
        if (i === BI) {
          // straight across the gap in the parts column, then down to the body's edge
          d = `M${x0},${yy.toFixed(1)}H${(p.x + 22).toFixed(1)}L${(p.x + 6).toFixed(1)},${p.y.toFixed(1)}`
        } else d = `M${x0},${yy.toFixed(1)}H${knee.toFixed(1)}L${(p.x + 10).toFixed(1)},${p.y.toFixed(1)}H${(p.x + 6).toFixed(1)}`
        head = `M${p.x.toFixed(1)},${p.y.toFixed(1)}l6,-2.8v5.6z`
      } else if (c.side === 'above') {
        const stagger = i % 2 === 1 ? 46 : 0
        lx = p.x - lw / 2
        ly = rowY - 40 - lh - stagger
        d = `M${p.x.toFixed(1)},${(ly + lh + 8).toFixed(1)}V${(p.y - 6).toFixed(1)}`
        head = `M${p.x.toFixed(1)},${p.y.toFixed(1)}l-2.8,-6h5.6z`
      } else if (c.side === 'right') {
        lx = p.x + 46
        ly = p.y - 10
        d = `M${(lx - 8).toFixed(1)},${p.y.toFixed(1)}H${(p.x + 6).toFixed(1)}`
        head = `M${p.x.toFixed(1)},${p.y.toFixed(1)}l6,-2.8v5.6z`
      } else {
        lx = p.x - lw / 2
        ly = p.y + 40
        d = `M${p.x.toFixed(1)},${(ly - 8).toFixed(1)}V${(p.y + 6).toFixed(1)}`
        head = `M${p.x.toFixed(1)},${p.y.toFixed(1)}l-2.8,6h5.6z`
      }
      L.el.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`
      L.leader.setAttribute('d', d)
      L.head.setAttribute('d', head)
    })
  })

  return (
    <>
      <group ref={group}>
        <primitive object={D.root} />
      </group>
      <Plinth layout={layout} />
      <Lights layout={layout} />
      <Rig layout={layout} />
    </>
  )
}

export function D2Scene() {
  return (
    <>
      <Director />
      <Env />
      <Room />
      <Suspense fallback={null}>
        <Bottle />
      </Suspense>
      {B && <LoupeRenderer />}
      {!B && <ContactShadows position={[0, 0.0005, 0]} opacity={0.55} blur={1.2} far={0.05} resolution={512} scale={0.3} color="#2A130C" />}
    </>
  )
}
