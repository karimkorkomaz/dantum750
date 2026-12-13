// D2 "In hand", the whole page as one continuous scene: the terracotta room, the one travertine
// block, the sun and the bottle. Scroll moves along the named poses (S.poseT); nothing is rebuilt
// between sections. Every curve and timing comes from motion/curves.ts.
import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { S, UI, REDUCED, LITE } from '../state/store'
import { readScroll } from '../state/scroll'
import { FINISH_SET } from '../config'
import { CALLOUTS } from '../content/copy'
import {
  CLOSING, ENTRANCE, FINISH, IDLE, KEEPS, LAID, POSE_WINDOWS, SEAL, SET_ROCK_DEG, SPIN, SPRING, TWIST,
  DEG, carry, clamp, cutAt, decay, detentShape, entranceHover, laidHold, glide, lerp, planTurn, seg, smoothstep, springStep, thread,
} from '../motion/curves'
import { project } from '../shared/frameProduct'
import { MODEL_URL, setupDatum, type Datum, type MatTable } from '../shared/model'
import { StudioEnv, envTexture } from '../shared/StudioEnv'
import { LoupeRenderer, leaderTo, loupe, loupeFocus, loupeUI, loupeWarm } from '../shared/Loupe'
import { earthenRender, leafGobo } from './textures'
import { knoll, LAID_ORDER, PLINTH, PLINTH_POS, type Knoll } from './knoll'
import { POSE_YAW, newPose, poseAt } from './poses'
import { FINISH_SPEC, finishU, setFinishes } from './finish'
import { Plinth } from './Plinth'

const MATS: MatTable = {
  Finish: FINISH_SPEC,
  Steel_Raw: { metalness: 1, roughness: 0.18, envMapIntensity: 1.0 },
  // section A-A: bright matte cut stock, and the vacuum as "nothing"
  Cut: { color: new THREE.Color('#ECE7DD'), metalness: 0, roughness: 0.45, emissive: new THREE.Color('#ECE7DD'), emissiveIntensity: 0.18, envMapIntensity: 0.6 },
  Gap: { color: new THREE.Color('#0A0B0D'), metalness: 0, roughness: 1, envMapIntensity: 0, aoStrength: 0 },
  Gasket: { color: new THREE.Color('#2440B8'), metalness: 0, roughness: 0.45, sheen: 0.3, sheenColor: new THREE.Color('#7D93FF') },
  Plug: { color: new THREE.Color('#2A2E33'), metalness: 0, roughness: 0.55 },
  Silicone: { color: new THREE.Color('#4A4E53'), metalness: 0, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#B8B0A8') },
}
// Room albedo: #B5532F lifted in green and blue (Neutral tone mapping's black offset crushed its blue)
const WALL = '#B86B5C'
const WALL_Z = -0.28
const CAP_PARTS = ['Cap_Shell', 'Plug', 'Carry_Loop_Group'] as const

// ---------------------------------------------------------------- the sun, per pose ---
// hero, seal, laid out, keeps, finishes, closing (spec 14, "The light across the page")
const SUN = [
  { c: '#FFD9AE', i: 3.0, az: -110, el: 30, dapple: 4.5, glow: 0.4, hemi: 0.36 },
  { c: '#FFD9AE', i: 3.0, az: -110, el: 30, dapple: 4.5, glow: 0.4, hemi: 0.36 },
  { c: '#FFD9AE', i: 3.0, az: -110, el: 30, dapple: 0, glow: 0, hemi: 0.6 },
  { c: '#FFC898', i: 2.7, az: -125, el: 20, dapple: 3.4, glow: 0.32, hemi: 0.33 },
  { c: '#FFB884', i: 2.5, az: -135, el: 15, dapple: 1.6, glow: 0.26, hemi: 0.3 },
  { c: '#FF9E6E', i: 1.9, az: -148, el: 7, dapple: 0, glow: 0.06, hemi: 0.17 },
].map((k) => ({ ...k, col: new THREE.Color(k.c) }))

/** Blend weight of pose i at the current poseT (1 at the pose, 0 one pose away). */
const near = (i: number) => clamp(1 - Math.abs(S.poseT - i))

// ---------------------------------------------------------------- director ---
const nearest = (a: number) => clamp(Math.round(a / 90) * 90, 0, 270)
const wrapPi = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))
const now = () => performance.now() / 1000

/** Three quarter-turns from `t0`, as in the entrance: 0..270 deg. */
const quarters = (t: number, t0: number) => {
  let a = 0
  for (let i = 0; i < 3; i++) a += 90 * thread(seg(t, t0 + i * (ENTRANCE.turnDur + 0.06), ENTRANCE.turnDur))
  return a
}

function Director() {
  const three = useThree()
  if (import.meta.env.DEV) (window as unknown as { __three: unknown }).__three = three
  const warm = useRef(0)
  const freeP = useRef(0)
  const lastActive = useRef(S.active)
  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 1 / 20)
    S.fps.push(dt0)
    if (S.fps.length > 900) S.fps.shift()
    readScroll(dt)
    if (!S.ready) return
    // warm-up frames after the reveal (first shadow pass with the bottle, compiles) before the clock runs
    if (warm.current++ < ENTRANCE.warmFrames) return
    if (warm.current === ENTRANCE.warmFrames + 1 && (REDUCED || window.scrollY > window.innerHeight * 0.5)) {
      // reduced motion, or opened scrolled down: no entrance, the closed bottle in this section's pose
      S.entrance = false
      S.t = 99
    }

    // ---- the entrance: hover 40 mm, drop, screw on in three quarter-turns; the camera pushes in 4%
    if (S.entrance) {
      S.t += dt
      const t = S.t
      S.hover = entranceHover() * (1 - carry(seg(t, ENTRANCE.hoverDrop[0], ENTRANCE.hoverDrop[1])))
      let a = 270
      ENTRANCE.turns.forEach((t0) => (a -= 90 * thread(seg(t, t0, ENTRANCE.turnDur))))
      S.raw = a
      // the last quarter seats on the detent spring: it gets a target, not a position
      if (t < ENTRANCE.turns[2]) S.cap.x = a
      S.dolly = 1 / (1 - ENTRANCE.pushInAmount) - (1 / (1 - ENTRANCE.pushInAmount) - 1) * seg(t, ENTRANCE.pushIn[0], ENTRANCE.pushIn[1], glide)
      if (t > ENTRANCE.pushIn[0] + ENTRANCE.pushIn[1]) {
        S.entrance = false
        S.dolly = 1
      }
    } else if (!S.cta) S.dolly = 1

    // ---- the cap under the visitor's hand: a target, carried by the detent spring
    let target: number
    if (S.tween) {
      const p = clamp((performance.now() / 1000 - S.tween.t0) / S.tween.dur)
      target = S.tween.from + (S.tween.to - S.tween.from) * thread(p)
      if (p >= 1) {
        S.raw = S.tween.to
        S.tween = null
      }
    } else if (S.twisting) target = detentShape(S.raw) // the thread's resistance under the finger
    else if (S.entrance) target = S.raw
    else target = S.raw = nearest(S.raw)
    // held: the grip spring follows the hand; let go: the detent spring clicks it home
    const sp = S.twisting ? SPRING.grip : SPRING.detent
    if (REDUCED && !S.twisting) {
      S.cap.x = target
      S.cap.v = 0
    } else springStep(S.cap, target, sp.k, sp.zeta, dt)
    const d = Math.round(S.cap.x / 90)
    if (Math.abs(S.cap.x - d * 90) < 2.5 && d !== S.detent && !S.entrance) {
      S.detent = clamp(d, 0, 3)
      // Android only, and only after a real gesture (Chrome blocks and logs it otherwise)
      if ((S.twisting || S.tween) && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(TWIST.vibrateMs)
    }
    // free after the third quarter: it lifts 18 mm; turning back screws it on again
    if (S.cap.x < 262) freeP.current = Math.max(0, freeP.current - dt / TWIST.freeDropDur)
    else if (S.cap.x > 266 && !S.twisting && !S.entrance) freeP.current = Math.min(1, freeP.current + dt / TWIST.freeLiftDur)
    S.free = REDUCED ? (freeP.current > 0 ? 1 : 0) : glide(freeP.current)

    // ---- the spin: heavy inertia, no spring home; a section change blends it home (carry, 0.8 s)
    if (S.active !== lastActive.current) {
      lastActive.current = S.active
      if (!S.spinning && (Math.abs(wrapPi(S.spin.x)) > 0.001 || Math.abs(wrapPi(S.turn)) > 0.001) && !S.swap) {
        S.spin.x = wrapPi(S.spin.x)
        S.turn = wrapPi(S.turn)
        S.repose = { from: S.spin.x, to: S.turn, t0: now() }
        S.spin.v = 0
      }
    }
    if (S.repose) {
      const p = REDUCED ? 1 : clamp((now() - S.repose.t0) / SPIN.reposeDur)
      const k = 1 - carry(p)
      S.spin.x = S.repose.from * k
      S.turn = S.repose.to * k
      if (p >= 1) S.repose = null
    } else if (!S.spinning) {
      S.spin.x += (REDUCED ? 0 : S.spin.v) * dt
      S.spin.v = decay(S.spin.v, SPIN.friction, dt)
    }

    // ---- the finish turn: 180 deg, the new finish coming round from the far side. A pick made
    // mid-turn re-plans the turn (speed carried over) to the next half-turn; the newest pick takes the
    // far side at the moment the old finish is fully hidden. Reduced motion: a 0.2 s fade, queued.
    const W = S.swap
    if (W && REDUCED) {
      const p = clamp((now() - W.t0) / FINISH.reducedFade)
      finishU.uFade.value = p
      if (p >= 1) endSwap()
    } else if (W) {
      const p = clamp((now() - W.t0) / W.plan.dur)
      const th = W.plan.at(p)
      W.v = (th - W.th) / Math.max(dt, 1e-4)
      W.th = th
      S.turn = W.base + th
      // crossing a half-turn: the hidden half becomes the next finish (in the turn's own frame)
      while (W.leg + 2 < W.seq.length && th >= (W.leg + 1) * Math.PI - 1e-4) {
        W.leg++
        setFinishes(W.seq[W.leg], W.seq[W.leg + 1])
        finishU.uFar.value = W.far + W.leg * Math.PI
      }
      finishU.uMask.value = 1
      if (W.leg === 0) finishU.uFar.value = W.far
      if (p >= 1) endSwap()
    }
    if (S.finish !== currentFinish()) {
      if (!S.swap) startSwap(S.finish)
      else if (!REDUCED) retarget(S.finish)
    }

    // ---- the closing CTA: push in, one slow turn, the cap off and back on, then the panel
    if (S.cta) {
      const t = now() - S.cta.t0
      // reduced motion: no push-in (review 19, S10); the cap and the panel still play as cuts
      S.dolly = REDUCED ? 1 : 1 - CLOSING.pushIn * seg(t, 0, CLOSING.pushInDur, glide)
    }
  }, -3)
  return null
}

let shownFinish = FINISH_SET[0].id // the newest finish the bottle is turning to (or showing)
const currentFinish = () => shownFinish
function startSwap(to: string) {
  const from = shownFinish
  shownFinish = to
  setFinishes(from, to)
  const cam = S.camera
  // the far side, in the bottle's own frame: opposite the camera
  const camA = cam ? Math.atan2(cam.position.z, cam.position.x) : Math.PI / 2
  S.swap = { t0: now(), far: camA + finishU.uYaw.value + Math.PI, base: S.turn, seq: [from, to], leg: 0, th: 0, v: 0, plan: planTurn(0, 0, Math.PI) }
  if (REDUCED) {
    finishU.uMask.value = 0
    finishU.uFade.value = 0
  }
}
/** A new pick during a turn: keep turning, from this angle at this speed, to the next half-turn. */
function retarget(to: string) {
  const W = S.swap!
  shownFinish = to
  // the finish after the one coming into view can still change (it is hidden); otherwise add a leg
  if (W.seq.length - 1 > W.leg + 1) W.seq[W.seq.length - 1] = to
  else W.seq.push(to)
  W.plan = planTurn(W.th, Math.max(0, W.v), (W.seq.length - 1) * Math.PI)
  W.t0 = now()
}
function endSwap() {
  const last = S.swap!.seq[S.swap!.seq.length - 1]
  setFinishes(last, last)
  finishU.uMask.value = 0
  finishU.uFade.value = 0
  S.swap = null
}

// ---------------------------------------------------------------- camera ---
function Rig({ layout }: { layout: Knoll | null }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const A = useMemo(newPose, [])
  const B = useMemo(newPose, [])
  useFrame(({ clock }) => {
    const W = size.width
    const H = size.height
    // the framing height: the always-visible viewport (100svh); the canvas is 100lvh
    const svh = Math.min(H, S.svh || H)
    S.camera = camera
    S.W = W
    S.H = H
    const live = !REDUCED
    const time = clock.elapsedTime
    // idle breathing: a handheld held very still
    const ctx = {
      W,
      H: svh,
      footH: S.footH,
      band: S.band,
      phone: S.phone,
      layout,
      dolly: S.dolly,
      breathYaw: live ? IDLE.breathYawDeg * Math.sin((time * 2 * Math.PI) / IDLE.breathYawPeriod) : 0,
      laidHold: REDUCED ? 0 : laidHold(S.sec.laid.sD, S.sec.keeps.sD),
      breathPitch: live ? IDLE.breathPitchDeg * Math.sin((time * 2 * Math.PI) / IDLE.breathPitchPeriod + 1) : 0,
    }
    const t = clamp(S.poseT, 0, 5)
    const i = Math.min(4, Math.floor(t))
    const f = t - i
    poseAt(i, ctx, A)
    if (f > 0.0001) {
      poseAt(i + 1, ctx, B)
      A.pos.lerp(B.pos, f)
      A.quat.slerp(B.quat, f)
      A.ox = lerp(A.ox, B.ox, f)
      A.oy = lerp(A.oy, B.oy, f)
    }
    camera.position.copy(A.pos)
    camera.quaternion.copy(A.quat)
    camera.fov = 26
    camera.near = 0.03
    camera.far = 12
    camera.aspect = W / svh
    camera.setViewOffset(W, svh, A.ox, A.oy, W, H)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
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
  const mat = (
    <meshStandardMaterial color={WALL} map={tex.map} normalMap={tex.normalMap} normalScale={new THREE.Vector2(0.25, 0.25)} roughness={0.95} envMapIntensity={0.45} />
  )
  return (
    <>
      <mesh position={[0, 0.91, WALL_Z]} receiveShadow>
        <planeGeometry args={[4, 2]} />
        {mat}
      </mesh>
      <mesh position={[0, -PLINTH.h, WALL_Z + 1.5]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[4, 3]} />
        {mat}
      </mesh>
    </>
  )
}

// ---------------------------------------------------------------- lights ---
const keyDir = (az: number, el: number, out: THREE.Vector3) =>
  out.set(Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG))

function Lights() {
  const key = useRef<THREE.DirectionalLight>(null!)
  const dapple = useRef<THREE.SpotLight>(null!)
  const glow = useRef<THREE.SpotLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const scene = useThree((s) => s.scene)
  const gobo = useMemo(() => leafGobo(512), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  const centre = useMemo(() => new THREE.Vector3(0, 0.08, 0.04), [])
  useLayoutEffect(() => {
    key.current.target.position.copy(centre)
    scene.add(key.current.target)
    // aimed right of the bottle and clear of the turn control
    dapple.current.target.position.set(0.3, 0.22, -0.28)
    scene.add(dapple.current.target)
    glow.current.target.position.set(0.3, 0.25, -0.28)
    scene.add(glow.current.target)
  }, [scene, centre])
  useFrame(({ clock }) => {
    const t = clamp(S.poseT, 0, 5)
    const i = Math.min(4, Math.floor(t))
    const a = SUN[i], b = SUN[i + 1]
    // smoothstepped between keyframes (the damped scroll already drives poseT)
    const f = smoothstep(0, 1, t - i)
    key.current.color.copy(a.col).lerp(b.col, f)
    key.current.intensity = lerp(a.i, b.i, f)
    keyDir(lerp(a.az, b.az, f), lerp(a.el, b.el, f), v)
    key.current.position.copy(v).multiplyScalar(2).add(centre)
    // the dapple leaves with the window as the camera cranes up (glide), and fades at dusk
    let dk = lerp(a.dapple, b.dapple, i === 1 ? glide(f) : f)
    if (REDUCED) dk = Math.round(t) === 2 ? 0 : dk
    dapple.current.intensity = dk
    // its shadow pass only while it is visible (not castShadow: toggling that changes the light setup
    // and recompiles every material, a 1.5 s stall; skipping the map's update costs nothing)
    dapple.current.shadow.autoUpdate = dk > 0.01
    glow.current.intensity = lerp(a.glow, b.glow, f)
    hemi.current.intensity = lerp(a.hemi, b.hemi, f)
    // the leaves sway: a slow offset on the gobo (1.5% at about 0.15 Hz)
    if (REDUCED) return
    const s = clock.elapsedTime
    gobo.offset.set(
      IDLE.dappleAmp[0] * (Math.sin(s * 0.94) * 0.7 + Math.sin(s * 2.1 + 1.3) * 0.3),
      IDLE.dappleAmp[1] * (Math.sin(s * 0.71 + 2) * 0.7 + Math.sin(s * 1.7) * 0.3),
    )
  })
  const big = LITE ? 1024 : 4096
  const ext = 0.62
  return (
    <>
      <directionalLight
        ref={key}
        castShadow
        shadow-mapSize={[big, big]}
        shadow-radius={2}
        shadow-bias={-0.0001}
        shadow-normalBias={0.002}
        shadow-camera-left={-ext}
        shadow-camera-right={ext}
        shadow-camera-top={ext}
        shadow-camera-bottom={-ext}
        shadow-camera-near={0.5}
        shadow-camera-far={4}
      />
      {/* the leaf dapple: through the unseen window, onto the wall behind and above the bottle */}
      <spotLight ref={dapple} color="#FFE2C2" position={[1.2, 1.5, 0.9]} angle={0.115} penumbra={0.3} decay={0}
        map={gobo} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
      {/* the room's own falloff: brighter behind the bottle, darker toward the type */}
      <spotLight ref={glow} color="#FFE6CF" position={[0.3, 1.4, 1.6]} angle={0.4} penumbra={1} decay={0} />
      <hemisphereLight ref={hemi} args={['#F6F4F2', '#D8BFAE', 0.36]} />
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
      <Former position={[-2.7, 0.15, 1.5]} scale={[0.45, 3.2]} intensity={34} color="#FFEBD6" />
      <Former position={[0, -1.6, 1.6]} scale={[5, 2.4]} intensity={0.7} color="#D6BF9F" />
      <Former position={[0, -2, 0.5]} scale={[5, 5]} intensity={0.3} color="#D9825A" />
      {/* neutral dark cards: the shade edge goes charcoal, not rust (Neutral's black offset needs 4.5) */}
      <Former position={[2.4, 0.4, 0.8]} scale={[2.2, 4]} intensity={4.5} color="#2A2B2D" />
      <Former position={[1.6, 0.3, -1.8]} scale={[2.6, 4]} intensity={4} color="#2E2A28" />
      <Former position={[0.5, 0.8, 3]} scale={[3, 2]} intensity={1.7} color="#FFF4EA" />
    </StudioEnv>
  )
}

// ---------------------------------------------------------------- the bottle ---
type Flight = { k: number; landed: number }
let putAway = false

function Bottle() {
  const gltf = useGLTF(MODEL_URL, false, true)
  const D = useMemo<Datum>(() => {
    const d = setupDatum(gltf, MATS)
    // the etched letters stop mirroring the window (spec 14): colour and roughness unchanged
    const mark = d.materials.Mark as THREE.MeshStandardMaterial | undefined
    if (mark) mark.envMapIntensity = 0.35
    return d
  }, [gltf])
  const size = useThree((s) => s.size)
  const phone = size.width < 768
  const layout = useMemo(() => knoll(D, phone), [D, phone]) // cached per layout class
  const group = useRef<THREE.Group>(null!)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)

  useLayoutEffect(() => {
    setFinishes(S.finish, S.finish)
    shownFinish = S.finish
    let live = true
    // take the environment now, so the compile below is the only one (no hitch after the reveal)
    D.root.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined
      if (m) for (const x of Array.isArray(m) ? m : [m]) if (x.isMeshStandardMaterial) x.envMap = envTexture.current
    })
    // compile with the section body visible too, so the laid-out section never stalls on a shader
    D.parts.Body_Section.node.visible = true
    const done = () => {
      if (!live) return
      D.parts.Body_Section.node.visible = false
      group.current.visible = true
      S.ready = true
    }
    // the main view's programs and the loupe's variants (its target has no tone mapping)
    Promise.all([gl.compileAsync(scene, camera), loupeWarm.fn?.()]).then(done, done)
    group.current.visible = false
    return () => {
      live = false
    }
  }, [gl, scene, camera, D])

  // picking: the cap (and its loop) by raycast on the meshes; the body by a proxy cylinder
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const proxy = useMemo(() => new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.215, 16), new THREE.MeshBasicMaterial()), [])
  useLayoutEffect(() => {
    const capMeshes = [...D.parts.Cap_Shell.meshes, ...D.parts.Carry_Loop_Group.meshes, ...D.parts.Plug.meshes]
    proxy.position.y = 0.2155 / 2
    S.pick = (x, y) => {
      const cam = S.camera
      if (!cam || !S.ready) return null
      const a = S.active
      const capOk = S.capEnabled
      const bodyOk = (a === 'hero' || a === 'keeps' || a === 'finishes' || a === 'closing') && Math.abs(S.poseT - Math.round(S.poseT)) < 0.08
      if (!capOk && !bodyOk) return null
      group.current.updateMatrixWorld(true)
      proxy.matrixWorld.copy(group.current.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(0, 0.2155 / 2, 0))
      ray.setFromCamera(new THREE.Vector2((x / S.W) * 2 - 1, -(y / S.H) * 2 + 1), cam)
      const cap = capOk ? ray.intersectObjects(capMeshes, false)[0] : undefined
      const body = bodyOk ? ray.intersectObject(proxy, false)[0] : undefined
      if (cap && (!body || cap.distance <= body.distance + 0.01)) return 'cap'
      return body ? 'body' : null
    }
  }, [D, ray, proxy])

  const fl = useMemo<Record<string, Flight>>(() => Object.fromEntries(LAID_ORDER.map((n) => [n, { k: 0, landed: -1 }])), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  const w = useMemo(() => new THREE.Vector3(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const qa = useMemo(() => new THREE.Quaternion(), [])
  const pa = useMemo(() => new THREE.Vector3(), [])
  const ys = useMemo(() => new Float64Array(CALLOUTS.length), [])
  const shown = useMemo(() => new Array(CALLOUTS.length).fill(false), [])
  const loupeOpen = useRef(-1)
  const X = useMemo(() => new THREE.Vector3(1, 0, 0), [])

  useFrame(({ clock }) => {
    const cam = S.camera
    if (!cam || !S.ready) return
    const t = clamp(S.poseT, 0, 5)
    // every window is in screens since the section's top entered (motion/curves.ts)
    const sealP = S.sec.seal.sD
    const laidP = S.sec.laid.sD
    const keepsP = S.sec.keeps.sD
    const tnow = clock.elapsedTime

    // ---- the bottle's yaw: the poses' yaw, the visitor's spin, the finish turn, the idle drift
    const i = Math.min(4, Math.floor(t))
    let yaw = lerp(POSE_YAW[i], POSE_YAW[i + 1], t - i) * DEG + S.spin.x + S.turn
    if (!REDUCED) yaw += near(4) * FINISH.idleYawDeg * DEG * Math.sin((tnow * 2 * Math.PI) / FINISH.idlePeriod)
    let ctaT = -1
    if (S.cta) {
      ctaT = performance.now() / 1000 - S.cta.t0
      yaw += 2 * Math.PI * carry(seg(ctaT, 0, CLOSING.turnDur))
    }
    group.current.rotation.y = yaw
    finishU.uYaw.value = yaw

    // ---- the cap as shown: the visitor's, the seal's scripted turns, the keeps' screw-on, the CTA
    let ang: number
    let lift: number // mm above the thread
    const userLift = S.free * TWIST.freeLiftMm + S.hover
    if (keepsP < KEEPS.partsStart) {
      putAway = false
      let script = 0
      for (let k = 0; k < 3; k++) script += 90 * thread(seg(sealP, SEAL.turns[0] + k * (SEAL.turnSlot + SEAL.turnRest), SEAL.turnSlot))
      let sealLift = SEAL.liftMm * seg(sealP, SEAL.lift[0], SEAL.lift[1] - SEAL.lift[0], glide)
      // reduced motion (Whis): from the seal's cut on, the cap is simply off, the gasket showing; no
      // scroll-driven turns or lift. The hero's twist stays: the visitor drives it.
      const reducedOff = REDUCED && S.poseT >= 1
      if (reducedOff) {
        script = 270
        sealLift = SEAL.liftMm
      }
      ang = Math.max(S.cap.x, script)
      lift = Math.max(userLift, sealLift)
      // the control and the grab belong to the visitor only while the scroll isn't turning the cap
      // (the counter would read 0/3 over a cap at 114 deg; review 19, S5)
      S.capEnabled = !reducedOff && (S.active === 'hero' || (S.active === 'seal' && sealP < SEAL.lift[0])) && S.poseT < 1.5 && script <= S.cap.x + 1
    } else if (keepsP < KEEPS.screw[0] + KEEPS.screw[1]) {
      putAway = false
      // reduced motion: the parts come home at the cut already closed, no scrubbed screw
      ang = REDUCED ? 0 : 270 * (1 - seg(keepsP, KEEPS.screw[0], KEEPS.screw[1], thread))
      lift = 0
      S.capEnabled = false
    } else {
      // put away: the visitor's cap state starts closed from here on
      if (!putAway) {
        putAway = true
        S.raw = 0
        S.cap.x = 0
        S.cap.v = 0
        S.tween = null
        S.twisting = false
      }
      ang = S.cap.x
      lift = S.free * TWIST.freeLiftMm
      S.capEnabled = S.active === 'closing' && !S.cta
    }
    if (ctaT >= 0) {
      const off = quarters(ctaT, CLOSING.capOffAt)
      const on = quarters(ctaT, CLOSING.capBackAt + 0.4)
      ang = Math.max(0, off - on)
      lift =
        CLOSING.capLiftMm * seg(ctaT, CLOSING.capOffAt + 1.1, 0.4, glide) * (1 - seg(ctaT, CLOSING.capBackAt, 0.4, carry))
    }
    S.capShown = ang
    S.liftShown = lift
    const rise = ((clamp(ang, 0, 300) / 270) * TWIST.riseMm + lift) / 1000

    // ---- the parts: assembled pose (A) -> knolled slot (K) -> home again, per part
    const n = LAID_ORDER.length
    for (let j = 0; j < n; j++) {
      const name = LAID_ORDER[j]
      const kin = seg(laidP, LAID.partsStart + j * LAID.partsStagger, LAID.partDur)
      const kout = seg(keepsP, KEEPS.partsStart + (n - 1 - j) * KEEPS.partsStagger, KEEPS.partDur)
      let raw = kin * (1 - kout)
      // reduced motion: all the parts are placed at the camera's cut, and home at the next one: no
      // flights, never a cropped half-built layout (review 19, S8)
      if (REDUCED) raw = laidP >= cutAt(POSE_WINDOWS.laid) && keepsP < cutAt(POSE_WINDOWS.keeps) ? 1 : 0
      const k = carry(raw)
      const f = fl[name]
      // the set spring: one rigid rock on landing (laid out only), timed from the landing
      if (kin >= 1 && f.k < 1 && kout === 0) f.landed = tnow
      if (kin < 1 || kout > 0) f.landed = -1
      f.k = REDUCED ? raw : kin
      const P = D.parts[name]
      const isCap = (CAP_PARTS as readonly string[]).includes(name)
      // A: assembled (the cap parts with the thread's turn and lift)
      pa.copy(P.restPos)
      qa.copy(P.restQuat)
      if (isCap) {
        pa.y += rise
        qa.premultiply(q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, ang * DEG))
      }
      const K = layout.pose[name]
      if (k <= 0) {
        P.node.position.copy(pa)
        P.node.quaternion.copy(qa)
      } else {
        P.node.position.lerpVectors(pa, K.p, k)
        // lift, turn and arc: up 30 mm off the start, a 40 mm arc at mid-flight, down onto the slot
        P.node.position.y += (LAID.liftMm / 1000) * smoothstep(0, 0.2, raw) * (1 - smoothstep(0.75, 1, raw)) + (LAID.arcMm / 1000) * Math.sin(Math.PI * k)
        P.node.quaternion.slerpQuaternions(qa, K.q, k)
        if (f.landed >= 0 && !REDUCED) {
          const s = tnow - f.landed
          const om = Math.sqrt(SPRING.set.k)
          const rock = SET_ROCK_DEG * DEG * Math.exp(-SPRING.set.zeta * om * s) * Math.sin(om * Math.sqrt(1 - SPRING.set.zeta ** 2) * s)
          P.node.quaternion.premultiply(q.setFromAxisAngle(X, rock))
        }
      }
      if (name === 'Body_Section') {
        // the body swaps to its section mid-turn, in the air (and back, on the way home)
        const sec = k >= 0.5
        D.parts.Body.node.position.copy(P.node.position)
        D.parts.Body.node.quaternion.copy(P.node.quaternion)
        D.parts.Body.node.visible = !sec
        P.node.visible = sec
      }
    }
    group.current.updateMatrixWorld(true)

    // ---- where the turn control goes: beside the cap, on screen (desktop)
    const cp = D.parts.Cap_Shell
    v.set(0, (cp.yMin + cp.yMax) / 2, 0).applyMatrix4(cp.node.matrixWorld)
    project(v, cam, S.W, S.H, w)
    const cx = w.x, cy = w.y
    // the radius along the camera's right (not the cap's own x, which turns with the cap and made the
    // control slide ~47 px while twisting)
    v.set(0, (cp.yMin + cp.yMax) / 2, 0).applyMatrix4(cp.node.matrixWorld).addScaledVector(camRight.setFromMatrixColumn(cam.matrixWorld, 0), cp.radius)
    project(v, cam, S.W, S.H, w)
    S.capScreen = { x: cx, y: cy, r: Math.abs(w.x - cx) }
    // on the shaded wall left of the cap, right-aligned 24 px from its edge, the ring nearest the cap
    // (cream reads there without a scrim; review 18, M4)
    if (UI.control && !S.phone) UI.control.style.transform = `translate3d(${(cx - S.capScreen.r - 24).toFixed(1)}px, ${(cy - 6).toFixed(1)}px, 0) translateX(-100%)`

    // ---- the seal's gasket label: beside the ring, on the camera's right
    sealLabel(D, cam, v, w, sealP)
    // ---- laid out: labels after each landing, and the loupe
    laidLabels(D, cam, layout, group.current, fl, ys, shown, loupeOpen, laidP)
  })

  return (
    <group ref={group}>
      <primitive object={D.root} />
    </group>
  )
}

function sealLabel(D: Datum, cam: THREE.Camera, v: THREE.Vector3, w: THREE.Vector3, sealP: number) {
  const L = UI.sealLabel
  if (!L) return
  // it leaves as the crane starts
  const on = S.active === 'seal' && (REDUCED || sealP >= SEAL.labelAt) && S.sec.seal.vis && S.sec.laid.sD < POSE_WINDOWS.laid[0]
  L.el.classList.toggle('on', on)
  L.leader.parentElement?.classList.toggle('on', on)
  if (!on && !L.el.classList.contains('was')) return
  L.el.classList.toggle('was', on)
  const g = D.parts.Gasket
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0)
  // on the ring's left, the shade side of the wall, the leader pointing right (no scrim; review 18, M4)
  v.set(0, (g.yMin + g.yMax) / 2, 0).applyMatrix4(g.node.matrixWorld).addScaledVector(right, -g.radius * 0.96)
  project(v, cam, S.W, S.H, w)
  const lw = L.el.offsetWidth, lh = L.el.offsetHeight
  const lx = Math.max(S.phone ? 16 : 64, w.x - (S.phone ? 30 : 56) - lw)
  const ly = w.y - lh / 2 - (S.phone ? 40 : 0)
  L.el.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`
  const yy = ly + 9
  const f = (x: number) => x.toFixed(1)
  const x1 = lx + lw + 8
  if (S.phone) {
    L.leader.setAttribute('d', `M${f(x1)},${f(yy)}H${f(w.x - 14)}L${f(w.x - 6)},${f(w.y - 3)}`)
  } else L.leader.setAttribute('d', `M${f(x1)},${f(w.y)}H${f(w.x - 7)}`)
  L.head.setAttribute('d', `M${f(w.x)},${f(w.y)}l-7,-3.2v6.4z`)
}

const _b = new THREE.Box3()
const camRight = new THREE.Vector3()
function laidLabels(
  D: Datum, cam: THREE.Camera, layout: Knoll, group: THREE.Object3D, fl: Record<string, Flight>,
  ys: Float64Array, shown: boolean[], loupeOpen: { current: number }, laidP: number,
) {
  const W = S.W, H = S.H
  // labels and the loupe leave as soon as the parts start home (keeps)
  const vis = S.sec.laid.vis && S.poseT > 1.6 && S.poseT < 2.6 && S.sec.keeps.sD < KEEPS.partsStart
  const pts = layout.anchors.map((a) => project(a.clone().applyMatrix4(group.matrixWorld), cam, W, H, new THREE.Vector3()))
  const BI = CALLOUTS.findIndex((c) => c.node === 'Body_Section')
  // the labels: each one after its part lands (triggered, not scrubbed)
  // phones split the section in time: the labels, then the loupe (review 18, M1). When the loupe is
  // due, every label but BODY leaves (glide, 0.3 s in CSS)
  const loupeDue = vis && laidP >= LAID.loupeAt && fl.Body_Section.k >= 1
  const allLanded = LAID_ORDER.every((n) => fl[n].k >= 1)
  CALLOUTS.forEach((c, i) => {
    const L = UI.laidLabels[i]
    if (!L) return
    const f = fl[c.node]
    // phones: none until every part has landed, so no label is drawn over a part in flight (review 19, S8)
    const on = vis && f.k >= 1 && !(S.phone && !allLanded) && !(S.phone && loupeDue && i !== BI)
    if (on !== shown[i]) {
      shown[i] = on
      L.el.classList.toggle('on', on)
      L.leader.parentElement?.classList.toggle('on', on)
    }
  })
  // the loupe: opens at 0.75 (triggered), renders only while this section is visible
  const wantLoupe = vis && laidP >= LAID.loupeAt && fl.Body_Section.k >= 1
  const tnow = performance.now() / 1000
  // (phones: after the labels have gone)
  if (wantLoupe && loupeOpen.current < 0) loupeOpen.current = tnow + (S.phone && !REDUCED ? LAID.phoneLoupeDelay : 0)
  if (!wantLoupe) loupeOpen.current = -1
  const lt = loupeOpen.current < 0 ? 0 : REDUCED ? 1 : clamp((tnow - loupeOpen.current) / LAID.loupeOpen)
  loupe.alpha = glide(lt)
  loupe.scale = 0.92 + 0.08 * glide(lt)
  loupe.on = S.sec.laid.vis && lt > 0
  const leaderT = loupeOpen.current < 0 ? 0 : REDUCED ? 1 : clamp((tnow - loupeOpen.current - LAID.loupeOpen) / LAID.loupeLeader)
  UI.root?.classList.toggle('loupe-on', lt > 0)
  if (!S.sec.laid.vis) return

  const phone = S.phone
  const R = phone ? 80 : 100
  const hasLoupe = loupeFocus(D, cam, loupe.focus, loupe.normal)
  const f = project(loupe.focus, cam, W, H, new THREE.Vector3())
  if (hasLoupe) {
    _b.setFromObject(D.parts.Body_Section.node, true)
    const bb = _b
    const end = project(
      phone ? new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y * 0.5, bb.max.z) : new THREE.Vector3(bb.max.x, bb.max.y * 0.5, (bb.min.z + bb.max.z) / 2),
      cam, W, H, new THREE.Vector3(),
    )
    loupe.r = R
    if (phone) {
      // the right-hand column, 160 px, level with the shoulder; the caption under it on the stone
      loupe.cx = W - 20 - R
      loupe.cy = clamp(f.y, 176 + R, S.svh - R - 64)
    } else {
      loupe.cx = Math.min(W - 40 - R, end.x + 44 + R)
      loupe.cy = Math.min(S.svh - 120 - R, Math.max(f.y - 30, 120 + R))
    }
    loupe.bg.setRGB(0.42, 0.35, 0.27)
    const rr = R * loupe.scale
    loupeUI.rim?.setAttribute('cx', loupe.cx.toFixed(1))
    loupeUI.rim?.setAttribute('cy', loupe.cy.toFixed(1))
    loupeUI.rim?.setAttribute('r', (rr + 0.5).toFixed(1))
    // the caption under the loupe; its leader from the rim to the shoulder, drawn after it opens
    const cap = UI.loupeCap
    if (cap) {
      const lw = cap.offsetWidth
      const lx = loupe.cx - lw / 2
      const ly = loupe.cy + R + (phone ? 10 : 30)
      cap.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`
    }
    const ex = loupe.cx - R
    const ey = loupe.cy
    const t = leaderTo(ex, ey, Math.max(f.x + 12, ex - 10), f.x, f.y)
    if (loupeUI.leader) {
      loupeUI.leader.setAttribute('d', t.d)
      loupeUI.leader.style.strokeDasharray = '400'
      loupeUI.leader.style.strokeDashoffset = String(400 * (1 - glide(leaderT)))
    }
    if (loupeUI.head) {
      loupeUI.head.setAttribute('d', t.head)
      loupeUI.head.style.opacity = leaderT >= 1 ? '1' : '0'
    }
  }

  if (phone) {
    // one column: keep each label's top near its part, never overlapping (heights measured); the body's
    // label sits level with a gap between the column's parts, so its leader crosses between them
    pts.forEach((p, i) => (ys[i] = p.y - 9))
    const col = CALLOUTS.map((c, i) => (c.node === 'Body_Section' ? -1 : i)).filter((i) => i >= 0).sort((i, j) => pts[i].y - pts[j].y)
    const gaps: number[] = []
    for (let k = 1; k < col.length; k++) gaps.push((pts[col[k - 1]].y + pts[col[k]].y) / 2)
    let g = gaps[0] ?? pts[BI].y
    for (const y of gaps) if (Math.abs(y - pts[BI].y) < Math.abs(g - pts[BI].y)) g = y
    ys[BI] = g - 9
    const order = [...ys.keys()].sort((i, j) => ys[i] - ys[j])
    const h = (i: number) => (UI.laidLabels[i]?.el.offsetHeight ?? 30) + 8
    for (let it = 0; it < 60; it++)
      for (let k = 1; k < order.length; k++) {
        const a = order[k - 1], b = order[k]
        const need = h(a)
        const d = ys[b] - ys[a]
        if (d < need) {
          const ka = a === BI ? 0 : b === BI ? 1 : 0.5
          ys[a] -= (need - d) * ka
          ys[b] += (need - d) * (1 - ka)
        }
      }
  }
  // knolling: the labels above the small parts share one baseline
  let rowY = Infinity
  CALLOUTS.forEach((c, i) => c.side === 'above' && (rowY = Math.min(rowY, pts[i].y)))
  CALLOUTS.forEach((c, i) => {
    const L = UI.laidLabels[i]
    if (!L) return
    const p = pts[i]
    const lw = L.el.offsetWidth, lh = L.el.offsetHeight
    let lx: number, ly: number, d: string, head: string
    if (phone) {
      lx = W - 142
      ly = ys[i]
      const x0 = lx - 8
      const yy = ly + 9
      const knee = Math.max(p.x + 14, x0 - 18)
      if (i === BI) d = `M${x0},${yy.toFixed(1)}H${(p.x + 22).toFixed(1)}L${(p.x + 6).toFixed(1)},${p.y.toFixed(1)}`
      else d = `M${x0},${yy.toFixed(1)}H${knee.toFixed(1)}L${(p.x + 10).toFixed(1)},${p.y.toFixed(1)}H${(p.x + 6).toFixed(1)}`
      head = `M${p.x.toFixed(1)},${p.y.toFixed(1)}l6,-2.8v5.6z`
    } else if (c.side === 'above') {
      const stagger = i % 2 === 1 ? 46 : 0
      lx = p.x - lw / 2
      ly = rowY - 40 - lh - stagger
      d = `M${p.x.toFixed(1)},${(ly + lh + 8).toFixed(1)}V${(p.y - 6).toFixed(1)}`
      head = `M${p.x.toFixed(1)},${p.y.toFixed(1)}l-2.8,-6h5.6z`
    } else {
      lx = p.x - lw / 2
      // the body's own shadow runs about 75 px below it: its label sits under the shadow (review 19, M3)
      ly = p.y + (i === BI ? 84 * (S.H / 900) : 40)
      d = `M${p.x.toFixed(1)},${(ly - 8).toFixed(1)}V${(p.y + 6).toFixed(1)}`
      head = `M${p.x.toFixed(1)},${p.y.toFixed(1)}l-2.8,6h5.6z`
    }
    if (phone && i === BI && loupeDue && hasLoupe) {
      // with the loupe in the column, BODY sits just above it
      ly = loupe.cy - R - 14 - lh
      lx = W - 20 - lw
      d = `M${(lx - 8).toFixed(1)},${(ly + 9).toFixed(1)}H${(p.x + 22).toFixed(1)}L${(p.x + 6).toFixed(1)},${p.y.toFixed(1)}`
    }
    L.el.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`
    L.leader.setAttribute('d', d)
    L.head.setAttribute('d', head)
  })
}

export function Scene() {
  return (
    <>
      <Director />
      <Env />
      <Room />
      <Lights />
      <Suspense fallback={null}>
        <Plinth position={PLINTH_POS} />
        <Bottle />
        <RigWithLayout />
      </Suspense>
      <LoupeRenderer />
      <ContactShadows position={[0, 0.0005, 0]} opacity={0.55} blur={1.2} far={0.05} resolution={LITE ? 256 : 512} scale={0.3} color="#2A130C" />
    </>
  )
}

/** The camera needs the knolled layout's bounds, which need the model: computed with the same cache. */
function RigWithLayout() {
  const gltf = useGLTF(MODEL_URL, false, true)
  const size = useThree((s) => s.size)
  const phone = size.width < 768
  const layout = useMemo(() => knoll(setupDatum(gltf, MATS), phone), [gltf, phone])
  return <Rig layout={layout} />
}
