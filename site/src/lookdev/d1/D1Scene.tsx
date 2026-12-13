// D1 "Datum, premium": the bottle stands still on a dark, lit stage while the day passes around it.
// One parameter (s1.hour) drives the key, the sun window in the environment, the room and the fog.
import { Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Line, MeshReflectorMaterial, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { CALLOUTS_D1 } from './copy'
import { dayAt, wrapHour, outsideT, clock, untone } from './day'
import { s1, ui1 } from './store'
import { D1, DEG, clamp, criticalStep, decay, seg } from '../motion/curves'
import { FRAME, LITE, MOTION, DEMO, REDUCED } from '../shared/params'
import { frameProduct, project } from '../../shared/frameProduct'
import { MODEL_URL, setupDatum, type Datum, type MatTable, type PartName } from '../../shared/model'
import { StudioEnv, envDirty, envTexture } from '../../shared/StudioEnv'
import { LoupeRenderer, MAIN_ONLY_LAYER, leaderTo, loupe, loupeFocus, loupeUI } from '../../shared/Loupe'

// Datum A reflected in the steel: the line meets the body at its left and right, so its reflection is
// a short red glint in the lowest few millimetres of the wall, strongest where the wall turns sideways.
// (An environment light can't do this: the line is too close to the bottle to sit "at infinity".)
const glint = { value: MOTION ? 0 : 1 }
const footGlint = (sh: THREE.WebGLProgramParametersWithUniforms) => {
  sh.uniforms.uGlint = glint
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vWorldY;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;')
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vWorldY;\nuniform float uGlint;')
    .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      float foot = 1.0 - smoothstep(0.0028, 0.0085, vWorldY);
      float side = pow(clamp(abs(normal.x), 0.0, 1.0), 3.0);
      totalEmissiveRadiance += vec3(0.92, 0.18, 0.11) * foot * side * 0.6 * uGlint;`,
    )
}

const MATS: MatTable = {
  Finish: { color: new THREE.Color('#B9BEC2'), metalness: 1, roughness: 0.3, envMapIntensity: 1.5, patch: footGlint, patchKey: 'foot' },
  Steel_Raw: { metalness: 1, roughness: 0.16, envMapIntensity: 1.3 },
  // section A-A (review 12): the cut wall is bright, matte, freshly cut stock; the vacuum is "nothing"
  Cut: { color: new THREE.Color('#ECE7DD'), metalness: 0, roughness: 0.45, emissive: new THREE.Color('#ECE7DD'), emissiveIntensity: 0.18, envMapIntensity: 0.6 },
  Gap: { color: new THREE.Color('#0A0B0D'), metalness: 0, roughness: 1, envMapIntensity: 0, aoStrength: 0 },
  Gasket: { color: new THREE.Color('#C2301F'), metalness: 0, roughness: 0.45, sheen: 0.3, sheenColor: new THREE.Color('#FF8F84') },
  Plug: { color: new THREE.Color('#2A2E33'), metalness: 0, roughness: 0.55 },
  Silicone: { color: new THREE.Color('#2B2F34'), metalness: 0, roughness: 0.62, sheen: 0.2, sheenColor: new THREE.Color('#6A7078') },
}

const day = dayAt(9)
const ORIGIN = new THREE.Vector3()

// ---------------------------------------------------------------- director: time, input physics ---
function Director() {
  const last = useRef(s1.hour)
  const warm = useRef(0)
  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 1 / 20)
    if (!s1.ready) return
    // a few warm-up frames after the reveal (first shadow pass with the bottle) before the clock runs
    if (warm.current++ < 8) return
    const now = performance.now()
    if (MOTION) s1.t += dt
    const t = s1.t
    const inEntrance = MOTION && t < 3.6

    // entrance: line draws, the sun rises 05:00 -> 09:00, the bottle turns -40 -> -28 deg
    if (MOTION && !REDUCED) {
      s1.lit.strips = seg(t, 0.6, 1.3, D1.light)
      s1.lit.rim = seg(t, 1.1, 1.2, D1.light)
      s1.lit.key = seg(t, 1.6, 1.8, D1.light)
      if (t < 3.8) envDirty.current = true
      s1.lineDraw = seg(t, 0, 1.4, D1.settle)
      if (t < 3.4) s1.hour = 5 + 4 * seg(t, 0.6, 2.8, D1.light)
      s1.yaw = (-40 + 12 * seg(t, 1.2, 2.4, D1.settle)) * DEG
    } else if (MOTION) {
      s1.lit.strips = s1.lit.rim = s1.lit.key = 1
      s1.lineDraw = 1
      if (t < 0.1) s1.hour = 9
      s1.yaw = D1.heroYaw * DEG
    }

    // demo: a scripted hand drags the day from 09:00 back to dawn, then on to midnight, and lets go
    if (DEMO && !inEntrance) {
      const d = t - 4.2
      if (d >= 0 && d < 5.2) {
        s1.dragDay = true
        const prev = s1.hour
        if (d < 1.2) s1.hour = 9 - 3 * D1.carry(d / 1.2)
        else s1.hour = 6 + 17 * D1.carry((d - 1.2) / 4)
        s1.hourV = (s1.hour - prev) / dt
        s1.lastInput = now
      } else if (d >= 5.2 && s1.dragDay) {
        s1.dragDay = false
        s1.hourV = Math.min(s1.hourV, 2.2)
      }
    }

    // the day: momentum after a drag, otherwise the idle pass (1 h every 2.5 s)
    if (!inEntrance && !s1.dragDay) {
      if (Math.abs(s1.hourV) > 0.01 && !REDUCED) {
        s1.hour += s1.hourV * dt
        s1.hourV = decay(s1.hourV, D1.hourFriction, dt)
      } else {
        s1.hourV = 0
        const paused = s1.railHover || now - s1.lastInput < 1200
        if (MOTION && !REDUCED && !paused && FRAME === 'a') s1.hour += dt / D1.idleHourSeconds
      }
    }
    if (s1.hour > 48 || s1.hour < -24) s1.hour = wrapHour(s1.hour)

    // the bottle spin: inertia, capped, then the hold spring home after 4 s
    if (!s1.spinning) {
      if (REDUCED) s1.spin.v = 0
      s1.spin.v = clamp(s1.spin.v, -D1.spinMax, D1.spinMax)
      if (now - s1.lastSpin > D1.spinRestAfter * 1000) {
        // return the short way round
        const k = Math.round(s1.spin.x / (2 * Math.PI))
        if (k) s1.spin.x -= k * 2 * Math.PI
        criticalStep(s1.spin, 0, D1.holdOmega, dt)
      } else {
        s1.spin.x += s1.spin.v * dt
        s1.spin.v = decay(s1.spin.v, D1.spinFriction, dt)
      }
    }

    // the line reaches the foot about halfway through its draw; only then can the steel reflect it
    glint.value = THREE.MathUtils.smoothstep(s1.lineDraw, 0.5, 0.7)
    if (Math.abs(s1.hour - last.current) > 0.004) {
      envDirty.current = true
      last.current = s1.hour
    }
    dayAt(s1.hour, day)

    // fps meter
    s1.fps.push(dt0)
    if (s1.fps.length > 600) s1.fps.shift()
  }, -3)
  return null
}

// ---------------------------------------------------------------- camera ---
function Rig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const datumH = useRef(0.2746)
  useFrame(() => {
    const { width: W, height: H } = size
    const phone = W < 768
    s1.camera = camera
    camera.layers.enable(MAIN_ONLY_LAYER)
    s1.W = W
    s1.H = H
    const B = FRAME === 'b'
    const d = frameProduct(camera, W, H, {
      fov: 22,
      pitch: 0,
      target: new THREE.Vector3(0, B ? 0.2 : 0.137, 0),
      base: ORIGIN,
      top: new THREE.Vector3(0, B ? 0.4001 : datumH.current, 0),
      heightFrac: B ? (phone ? 0.62 : 0.8) : phone ? 0.57 : 0.74,
      axisX: W * (B ? (phone ? 0.3 : 0.6) : phone ? 0.5 : 0.62),
      baseY: B ? (phone ? (620 / 664) * H : (810 / 900) * H) : phone ? (440 / 664) * H : (780 / 900) * H,
    })
    camera.near = 0.05
    camera.far = 30
    camera.updateProjectionMatrix()
    s1.lineY = project(ORIGIN, camera, W, H).y
    // fog measured from the product, not the lens, so every framing gets the same depth falloff
    rigFog.near = d + 0.65
    rigFog.far = d + 3.55
  }, -2)
  return null
}
const rigFog = { near: 1.6, far: 4.5 }

const fogBg = new THREE.Color('#0B0E13')
function Fog() {
  const scene = useThree((s) => s.scene)
  const fog = useMemo(() => new THREE.Fog('#0D1014', 1.6, 4.5), [])
  useLayoutEffect(() => {
    scene.fog = fog
    return () => void (scene.fog = null)
  }, [scene, fog])
  const night = useMemo(() => new THREE.Color('#07090D'), [])
  const bg = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    bg.copy(night).lerp(day.bg, s1.lit.key)
    // fog is mixed after tone mapping (three's fragment order), so it takes the page colour as is
    fog.color.copy(bg)
    fogBg.copy(bg)
    // the room: lit-space targets for the cove (review 12, M1), fed the same way
    untone(bg, room.uBg.value)
    untone(day.room, room.uRoom.value).sub(room.uBg.value).multiplyScalar(TUNE.room).add(room.uBg.value)
    untone(day.pool, room.uPool.value).sub(room.uBg.value).multiplyScalar(TUNE.pool).add(room.uBg.value)
    room.uK.value = s1.lit.key
    fog.near = rigFog.near
    fog.far = rigFog.far
    if (ui1.root) ui1.root.style.backgroundColor = '#' + bg.getHexString()
  })
  return null
}

// ---------------------------------------------------------------- lights ---
function Lights() {
  const key = useRef<THREE.DirectionalLight>(null!)
  const wash = useRef<THREE.SpotLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const scene = useThree((s) => s.scene)
  useLayoutEffect(() => {
    key.current.target.position.set(0, 0.12, 0)
    scene.add(key.current.target)
    wash.current.target.position.set(0.5, 0.35, -2.1)
    scene.add(wash.current.target)
  }, [scene])
  useFrame(() => {
    key.current.position.copy(day.dir).multiplyScalar(3)
    key.current.color.copy(day.key)
    key.current.intensity = day.keyInt * s1.lit.key
    hemi.current.intensity = 0.15 * s1.lit.strips
    // the cove wash: the day's light pooling low on the cove behind the bottle (warm at 09:00)
    wash.current.color.copy(day.key)
    wash.current.intensity = 0.55 * day.windowInt * s1.lit.key
    wash.current.position.set(day.dir.x * 0.6 + 0.15, 0.5, -0.5)
  })
  const map = LITE ? 1024 : 2048
  return (
    <>
      <directionalLight
        ref={key}
        castShadow
        shadow-mapSize={[map, map]}
        shadow-radius={8}
        shadow-bias={-0.0002}
        shadow-normalBias={0.0015}
        shadow-camera-left={-0.5}
        shadow-camera-right={0.5}
        shadow-camera-top={0.5}
        shadow-camera-bottom={-0.5}
        shadow-camera-near={0.5}
        shadow-camera-far={6}
      />
      <spotLight ref={wash} angle={0.75} penumbra={1} decay={0} distance={0} />
      <hemisphereLight ref={hemi} args={['#9FB0C8', '#1A1C20', 0.15]} />
    </>
  )
}

// A rect light-former in the environment scene (a plain unlit plane facing the origin).
function Former({ position, scale, intensity, color = '#ffffff', group, dim = false }: { position: [number, number, number]; scale: [number, number]; intensity: number; color?: string; group: keyof typeof s1.lit; dim?: boolean }) {
  const ref = useRef<THREE.Mesh>(null!)
  const mat = useRef<THREE.MeshBasicMaterial>(null!)
  useLayoutEffect(() => ref.current.lookAt(0, 0, 0), [position])
  const c = useMemo(() => new THREE.Color(color).multiplyScalar(intensity), [color, intensity])
  useFrame(() => void mat.current.color.copy(c).multiplyScalar(s1.lit[group] * (dim ? day.strips : 1)))
  return (
    <mesh ref={ref} position={position} scale={[scale[0], scale[1], 1]}>
      <planeGeometry />
      <meshBasicMaterial ref={mat} color={c} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

function SunWindow() {
  const ref = useRef<THREE.Mesh>(null!)
  const mat = useRef<THREE.MeshBasicMaterial>(null!)
  useFrame(() => {
    ref.current.position.copy(day.dir).multiplyScalar(4)
    ref.current.lookAt(0, 0, 0)
    mat.current.color.copy(day.key).multiplyScalar(day.windowInt * s1.lit.key)
  })
  return (
    <mesh ref={ref} scale={[2.2, 1.4, 1]}>
      <planeGeometry />
      <meshBasicMaterial ref={mat} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Env() {
  return (
    <StudioEnv resolution={LITE ? 256 : 512} background="#050608">
      <Former group="strips" dim position={[-2.4, 0.6, 1.2]} scale={[0.25, 4]} intensity={11} />
      <Former group="strips" dim position={[2.2, 0.4, 0.6]} scale={[0.18, 4]} intensity={6} />
      <Former group="strips" position={[0, 3, 0.5]} scale={[3, 1.2]} intensity={2.2} />
      <Former group="rim" position={[0, 1, -3]} scale={[3, 0.4]} intensity={2} />
      {/* a dim camera-side card so the front of the steel is never a black hole */}
      <Former group="key" position={[0.4, 0.3, 3]} scale={[2.4, 1.6]} intensity={0.35} />
      <SunWindow />
    </StudioEnv>
  )
}

// ---------------------------------------------------------------- set ---
function coveGeometry() {
  // profile in (z, y): floor edge at z = -1.4, a 0.6 m radius, then up to 2.5 m
  const prof: [number, number][] = []

  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * (Math.PI / 2)
    prof.push([-1.4 - 0.6 * Math.sin(a), 0.6 - 0.6 * Math.cos(a)])
  }
  prof.push([-2.0, 2.5])
  const xs = [-5, 5]
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  // albedo: the floor's at the foot (so the key and the environment light the junction exactly as they
  // light the floor: no seam), fading to black up the cove, where the room term alone lights it
  const floor = new THREE.Color(FLOOR), wall = new THREE.Color('#000000'), c = new THREE.Color()
  prof.forEach(([z, y]) =>
    xs.forEach((x) => {
      pos.push(x, y, z)
      c.copy(floor).lerp(wall, THREE.MathUtils.smoothstep(y, 0, 0.12))
      col.push(c.r, c.g, c.b)
    }),
  )
  for (let i = 0; i < prof.length - 1; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3
    idx.push(a, b, c, b, d, c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// Dev tuning (look-dev only): &room=, &pool= gains on the room light
const qp = new URLSearchParams(location.search)
const TUNE = { room: +(qp.get('room') ?? 1.0), pool: +(qp.get('pool') ?? 1.6), floor: +(qp.get('floor') ?? 0.55) }

// The cove's lit response. The space behind the bottle is lit by the day: a broad room level that grows
// from the type side (as dark as the page) to the bottle side, and a low pool to the right where the light
// lands on the cove's foot. Driven per hour by the day table's rendered targets.
const room = {
  uBg: { value: new THREE.Color() },
  uRoom: { value: new THREE.Color() },
  uPool: { value: new THREE.Color() },
  uK: { value: 1 },
}
const roomPatch = (sh: THREE.WebGLProgramParametersWithUniforms) => {
  Object.assign(sh.uniforms, room)
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRoomW;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvRoomW = (modelMatrix * vec4(transformed, 1.0)).xyz;')
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vRoomW;\nuniform vec3 uBg; uniform vec3 uRoom; uniform vec3 uPool; uniform float uK;')
    .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      float roomM = smoothstep(-0.9, 0.25, vRoomW.x);
      float poolM = exp(-pow((vRoomW.x - 0.5) / 0.4, 2.0)) * (1.0 - smoothstep(0.08, 0.45, vRoomW.y));
      vec3 lit = mix(mix(uBg, uRoom, roomM), uPool, poolM);
      // at the foot the cove is lit like the floor it grows out of (its albedo), so the two meet without a line
      float foot = smoothstep(0.0, 0.1, vRoomW.y);
      totalEmissiveRadiance += lit * uK * mix(0.55, 1.0, foot);`,
    )
}

const FLOOR = qp.get('floorc') ? '#' + qp.get('floorc') : '#2A2D33'

function Set() {
  const cove = useMemo(coveGeometry, [])
  const coveMat = useMemo(() => {
    // above its foot the cove's albedo is black: the room term alone lights it, so it hits the targets
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide })
    m.onBeforeCompile = roomPatch
    m.customProgramCacheKey = () => 'room'
    return m
  }, [])
  return (
    <>
      <mesh geometry={cove} material={coveMat} receiveShadow />
      <mesh rotation-x={-Math.PI / 2} receiveShadow layers={MAIN_ONLY_LAYER}>
        <planeGeometry args={[8, 8]} />
        {LITE ? (
          <meshStandardMaterial color={FLOOR} roughness={1} metalness={0} />
        ) : (
          <MeshReflectorMaterial
            color={FLOOR}
            roughness={0.9}
            metalness={0.2}
            blur={[400, 120]}
            mixBlur={6}
            mixStrength={3}
            mirror={0.6}
            resolution={1024}
            depthScale={1.2}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
          />
        )}
      </mesh>
      <LightPool />
      <DatumLine />
      <ContactShadows position={[0, 0.0006, 0]} opacity={0.6} blur={2} far={0.3} resolution={512} scale={0.5} color="#000000" />
    </>
  )
}

// The low-right pool: the day's light landing on the floor at the cove's foot, right of the bottle.
// An additive soft ellipse over the floor (it fogs with the room), coloured per hour.
function LightPool() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let i = 0; i <= 8; i++) {
      const t = i / 8
      r.addColorStop(t, `rgba(255,255,255,${Math.pow(1 - t, 2) * (3 - 2 * (1 - t)) * (1 - t) ** 0.2})`)
    }
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.NoColorSpace
    return t
  }, [])
  const mat = useRef<THREE.MeshBasicMaterial>(null!)
  useFrame(() => {
    mat.current.color.copy(room.uPool.value).sub(room.uBg.value).multiplyScalar(TUNE.floor * s1.lit.key)
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0.6, 0.0004, -1.2]} scale={[1.4, 0.9, 1]} renderOrder={1}>
      <planeGeometry />
      <meshBasicMaterial ref={mat} alphaMap={tex} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  )
}

// Datum A: a thin red strip on the floor through the base point, wider than the frame.
// 1.2 mm wide as specified would project to under half a pixel at this grazing angle, so it is a
// 0.7 mm high, 3 mm deep bar: about 2 px on screen at 1440.
function DatumLine() {
  const ref = useRef<THREE.Mesh>(null!)
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const cam = s1.camera
    if (!cam) return
    // the visible floor span at z = 0, from the camera's left edge to its right edge
    const xAt = (ndcX: number) => {
      v.set(ndcX, -0.0, 0.5).unproject(cam).sub(cam.position).normalize()
      const k = (0 - cam.position.z) / v.z
      return cam.position.x + v.x * k
    }
    const x0 = xAt(-1) - 0.05
    const x1 = xAt(1) + 0.05
    const end = s1.lineDraw >= 1 ? 4 : x0 + (x1 - x0) * s1.lineDraw
    const start = -4
    // never invisible (it would compile on first show): an undrawn line is just zero-length
    ref.current.scale.x = s1.lineDraw > 0.001 ? Math.max(1e-4, end - start) : 1e-6
    ref.current.position.x = s1.lineDraw > 0.001 ? (start + end) / 2 : -3
  })
  return (
    <mesh ref={ref} position={[0, 0.00035, 0]}>
      <boxGeometry args={[1, 0.0007, 0.003]} />
      <meshBasicMaterial color="#E8452F" toneMapped={false} fog={false} />
    </mesh>
  )
}

// The day curve: a faint dotted line on the cove tracing the outside temperature, and the sun marker.
function DayCurve() {
  const size = useThree((s) => s.size)
  const [pts, setPts] = useState<THREE.Vector3[] | null>(null)
  const key = useRef('')
  const marker = useRef<THREE.Group>(null!)
  const disc = useRef<THREE.Mesh>(null!)
  const ring = useRef<THREE.Mesh>(null!)
  const v = useMemo(() => new THREE.Vector3(), [])
  const Z = -1.3
  const toWorld = (sx: number, sy: number, cam: THREE.Camera, out: THREE.Vector3) => {
    v.set((sx / size.width) * 2 - 1, -(sy / size.height) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize()
    const k = (Z - cam.position.z) / v.z
    return out.copy(cam.position).addScaledVector(v, k)
  }
  const phone = size.width < 768
  const yOf = (T: number) => {
    const top = phone ? 0.13 : 0.16, bot = phone ? 0.36 : 0.42
    return (bot - ((T - 14) / 17) * (bot - top)) * size.height
  }
  useFrame(() => {
    const cam = s1.camera
    if (!cam) return
    const k = `${size.width}x${size.height}`
    if (k !== key.current) {
      key.current = k
      const list: THREE.Vector3[] = []
      for (let i = 0; i <= 96; i++) {
        const h = (i / 96) * 24
        list.push(toWorld((0.03 + 0.94 * (h / 24)) * size.width, yOf(outsideT(h)), cam, new THREE.Vector3()))
      }
      setPts(list)
    }
    const h = wrapHour(s1.hour)
    toWorld((0.03 + 0.94 * (h / 24)) * size.width, yOf(outsideT(h)), cam, marker.current.position)
    // the sun marker: a 10 px disc with a 1 px ring 4 px out
    const dist = marker.current.position.distanceTo(cam.position)
    const pxW = (2 * dist * Math.tan(((cam as THREE.PerspectiveCamera).fov * DEG) / 2)) / size.height
    marker.current.scale.setScalar(pxW)
    marker.current.quaternion.copy(cam.quaternion)
    const op = s1.lineDraw > 0.5 ? 1 : 0
    ;(disc.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * op
    ;(ring.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * op
  })
  return (
    <>
      {pts && (
        <Line points={pts} color="#EDEAE3" lineWidth={1.5} dashed dashSize={0.0025} gapSize={0.007} transparent opacity={0.22} fog={false} depthWrite={false} />
      )}
      <group ref={marker}>
        <mesh ref={disc} renderOrder={2}>
          <circleGeometry args={[5, 40]} />
          <meshBasicMaterial color="#EDEAE3" transparent opacity={0.85} toneMapped={false} fog={false} depthWrite={false} />
        </mesh>
        <mesh ref={ring} renderOrder={2}>
          <ringGeometry args={[8.5, 9.5, 64]} />
          <meshBasicMaterial color="#EDEAE3" transparent opacity={0.5} toneMapped={false} fog={false} depthWrite={false} />
        </mesh>
      </group>
    </>
  )
}

// ---------------------------------------------------------------- the bottle ---
const LABEL_FY: Record<string, number> = { Carry_Loop_Group: 0.4, Cap_Shell: 0.5, Plug: 0.42, Gasket: 0.5, Body_Section: 0.55, Foot_Pad: 0.5 }

function Bottle() {
  const gltf = useGLTF(MODEL_URL, false, true)
  const D = useMemo<Datum>(() => setupDatum(gltf, MATS), [gltf])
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
      s1.ready = true
    }
    gl.compileAsync(scene, camera).then(done, done)
    group.current.visible = false
    return () => {
      live = false
    }
  }, [gl, scene, camera, D])

  // Frame B: the exploded stack, body as section A-A
  useLayoutEffect(() => {
    const B = FRAME === 'b'
    D.parts.Body.node.visible = !B
    D.parts.Body_Section.node.visible = B
    for (const p of Object.values(D.parts)) {
      p.node.position.copy(B ? p.explodedPos : p.restPos)
      p.node.quaternion.copy(B ? p.explodedQuat : p.restQuat)
    }
  }, [D])

  // the hit proxy for the spin drag
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const proxy = useMemo(() => {
    const h = FRAME === 'b' ? 0.41 : 0.28
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 16), new THREE.MeshBasicMaterial())
    m.position.y = h / 2
    m.updateMatrixWorld()
    return m
  }, [])
  useLayoutEffect(() => {
    s1.pickBottle = (x, y) => {
      if (!s1.camera) return false
      ray.setFromCamera(new THREE.Vector2((x / s1.W) * 2 - 1, -(y / s1.H) * 2 + 1), s1.camera)
      return ray.intersectObject(proxy).length > 0
    }
  }, [ray, proxy])

  const v = useMemo(() => new THREE.Vector3(), [])
  const w = useMemo(() => new THREE.Vector3(), [])
  const order = useMemo(() => CALLOUTS_D1.map((c) => D.parts[c.node as PartName]), [D])
  const ys = useMemo(() => new Float64Array(order.length), [order])
  const anchors = useMemo(() => order.map(() => new THREE.Vector3()), [order])

  useFrame(() => {
    group.current.rotation.y = s1.yaw + s1.spin.x
    if (FRAME !== 'b' || !s1.camera) return
    group.current.updateMatrixWorld(true)
    const cam = s1.camera, W = s1.W, H = s1.H
    const phone = W < 768
    // anchors: the outermost silhouette point on each part's right-hand side, at its label height
    order.forEach((p, i) => {
      let best = -Infinity
      const y = p.yMin + (p.yMax - p.yMin) * (LABEL_FY[p.name] ?? 0.5)
      for (const r of p.rim) {
        v.set(r.x, y, r.z).applyMatrix4(p.node.matrixWorld)
        project(v, cam, W, H, w)
        if (w.x > best) {
          best = w.x
          anchors[i].copy(w)
        }
      }
      ys[i] = anchors[i].y
    })
    // the foot pad's label sits under Datum A, not on it
    const last = ys.length - 1
    ys[last] = Math.max(ys[last], s1.lineY + (phone ? 18 : 22))
    const axisX = project(ORIGIN, cam, W, H, w).x
    const colX = phone ? 190 : axisX + 170

    // the loupe joins the label column after the gasket, centred (if it can be) on the shoulder it shows
    const R = phone ? 66 : 100
    const capH = phone ? 46 : 54
    const hasLoupe = loupeFocus(D, cam, loupe.focus, loupe.normal)
    project(loupe.focus, cam, W, H, w)
    const fx = w.x, fy = w.y
    const LI = 4 // slot in the column: after the gasket ring
    const col: number[] = []
    for (let i = 0; i < ys.length; i++) {
      if (i === LI && hasLoupe) col.push(fy - R + 10)
      col.push(ys[i])
    }
    const isL = (k: number) => hasLoupe && k === LI
    const gap = phone ? 40 : 44
    const h = (k: number) => (isL(k) ? 2 * R + capH + 16 : gap)
    for (let it = 0; it < 40; it++) {
      for (let k = 1; k < col.length; k++) {
        const d = col[k] - col[k - 1]
        const need = h(k - 1)
        if (d < need) {
          // the foot pad stays under the line; everything else gives way upward
          const lastK = col.length - 1
          const ka = k === lastK ? 1 : 0.5
          col[k - 1] -= (need - d) * ka
          col[k] += (need - d) * (1 - ka)
        }
      }
    }
    let k = 0
    for (let i = 0; i < ys.length; i++) {
      if (i === LI && hasLoupe) k++
      ys[i] = col[k++]
    }
    loupe.on = hasLoupe
    if (hasLoupe) {
      const top = col[LI] - 10
      loupe.r = R
      loupe.cx = colX + R
      loupe.cy = top + R
      // the space around the section reads as the lit room, so the black of the gap stays the only black
      loupe.bg.copy(room.uRoom.value).multiplyScalar(1.6)
      const ex = loupe.cx - R
      const knee = Math.max(fx + 24, Math.min(ex - 10, fx + 36))
      loupeUI.rim?.setAttribute('cx', loupe.cx.toFixed(1))
      loupeUI.rim?.setAttribute('cy', loupe.cy.toFixed(1))
      loupeUI.rim?.setAttribute('r', (R + 0.5).toFixed(1))
      const tip = leaderTo(ex, loupe.cy, knee, fx, fy)
      loupeUI.leader?.setAttribute('d', tip.d)
      loupeUI.head?.setAttribute('d', tip.head)
      if (loupeUI.cap) loupeUI.cap.style.transform = `translate3d(${colX.toFixed(1)}px, ${(top + 2 * R + 12).toFixed(1)}px, 0)`
    }

    order.forEach((_, i) => {
      const L = ui1.labels[i]
      if (!L) return
      const a = anchors[i]
      const ly = ys[i]
      L.el.style.transform = `translate3d(${colX.toFixed(1)}px, ${(ly - 10).toFixed(1)}px, 0)`
      const x0 = colX - 10
      const ax = a.x + 3
      const knee = Math.min(x0 - 6, ax + 28)
      L.leader.setAttribute(
        'd',
        Math.abs(ly - a.y) < 0.5
          ? `M${x0},${ly.toFixed(1)}H${(ax + 7).toFixed(1)}`
          : `M${x0},${ly.toFixed(1)}H${knee.toFixed(1)}L${(ax + 14).toFixed(1)},${a.y.toFixed(1)}H${(ax + 7).toFixed(1)}`,
      )
      L.head.setAttribute('d', `M${ax.toFixed(1)},${a.y.toFixed(1)}l7,-3.2v6.4z`)
    })
  })

  return (
    <group ref={group}>
      <primitive object={D.root} />
      {FRAME === 'b' && <CentreLine from={D.parts.Body_Section.explodedPos.y + D.parts.Body_Section.yMax + 0.003} />}
    </group>
  )
}

// Frame B: a dash-dot centre line drawn up through the stack from Datum A (white, 25%).
function CentreLine({ from }: { from: number }) {
  const geo = useMemo(() => {
    const pts: number[] = []
    let y = from
    const top = 0.418
    while (y < top) {
      const y1 = Math.min(top, y + 0.012)
      pts.push(0, y, 0, 0, y1, 0)
      y = y1 + 0.003
      if (y < top) pts.push(0, y, 0, 0, Math.min(top, y + 0.0012), 0)
      y += 0.0042
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [from])
  return (
    <lineSegments geometry={geo} renderOrder={3}>
      <lineBasicMaterial color="#ffffff" transparent opacity={0.25} toneMapped={false} fog={false} />
    </lineSegments>
  )
}

// readings and rail: written straight to the DOM every frame
function Readouts() {
  useFrame(() => {
    const h = s1.hour
    if (ui1.outside) ui1.outside.textContent = outsideT(h).toFixed(1) + ' °C'
    const c = clock(h)
    for (const el of ui1.hourEl) if (el.textContent !== c) el.textContent = c
    if (ui1.thumb && ui1.rail) {
      const f = wrapHour(h) / 24
      ui1.thumb.style.transform = `translate3d(${(f * ui1.rail.clientWidth).toFixed(1)}px,0,0)`
      ui1.rail.setAttribute('aria-valuenow', wrapHour(h).toFixed(1))
      ui1.rail.setAttribute('aria-valuetext', c)
    }
    if (ui1.datumA) ui1.datumA.style.transform = `translate3d(0, ${(s1.lineY - 19).toFixed(1)}px, 0)`
    if (ui1.root) ui1.root.style.setProperty('--line-y', s1.lineY.toFixed(1) + 'px')
  })
  return null
}

export function D1Scene() {
  return (
    <>
      <Director />
      <Rig />
      <Fog />
      <Lights />
      <Env />
      <Set />
      {FRAME === 'a' && <DayCurve />}
      <Readouts />
      <Suspense fallback={null}>
        <Bottle />
      </Suspense>
      {FRAME === 'b' && <LoupeRenderer />}
    </>
  )
}
