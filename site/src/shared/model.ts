// Datum 750 model for the look-dev: Dende's final GLB (handoffs/06). Part and material names are the
// contract. Materials are rebuilt as MeshPhysicalMaterial from a per-direction spec; `Mark` is never
// touched; normals are never recomputed (the GLB carries custom normals around the engraving).
import * as THREE from 'three'

export const MODEL_URL = '/models/datum-750.glb'
export const PART_NAMES = ['Carry_Loop_Group', 'Cap_Shell', 'Plug', 'Gasket', 'Body', 'Foot_Pad'] as const
export type PartName = (typeof PART_NAMES)[number] | 'Body_Section'

export type MatSpec = Partial<THREE.MeshPhysicalMaterialParameters> & {
  aoStrength?: number
  /** Extra shader edits after the AO multiply (e.g. D1's reflection of Datum A at the foot). */
  patch?: (sh: THREE.WebGLProgramParametersWithUniforms) => void
  patchKey?: string
}
export type MatTable = Partial<Record<'Finish' | 'Steel_Raw' | 'Cut' | 'Gap' | 'Silicone' | 'Gasket' | 'Plug', MatSpec>>

export type Part = {
  name: PartName
  node: THREE.Object3D
  meshes: THREE.Mesh[]
  restPos: THREE.Vector3
  restQuat: THREE.Quaternion
  explodedPos: THREE.Vector3 // from the end of Dende's Explode clip
  explodedQuat: THREE.Quaternion
  /** In the node's local frame at rest: y range and max radius from the bottle axis. */
  yMin: number
  yMax: number
  radius: number
  /** Silhouette samples: for 32 angles around the axis, the outermost local point (mid band). */
  rim: THREE.Vector3[]
}

export type Datum = {
  root: THREE.Object3D
  parts: Record<PartName, Part>
  materials: Record<string, THREE.Material>
  height: number // assembled, m
  /** Section A-A: where the vacuum gap closes under the shoulder, on each cut plane (Body_Section local). */
  gapTop: { point: THREE.Vector3; normal: THREE.Vector3 }[]
}

// The vacuum gap's faces. Dende's GLB may carry them as their own `Gap` material; until then they are
// Steel_Raw, and are found here: in the section's Steel_Raw mesh the gap shell and the bore are two
// separate connected surfaces, and only the gap's faces see another surface within ~4 mm along their
// normal (the gap is 3 mm; the bore is 39 mm across). That surface is moved to its own mesh.
function splitGap(sec: THREE.Object3D, gapMat: THREE.Material) {
  const src = sec.children.find((o) => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).material as THREE.Material).name === 'Steel_Raw') as THREE.Mesh | undefined
  if (!src || !src.geometry.index) return null
  const geo = src.geometry, P = geo.getAttribute('position'), N = geo.getAttribute('normal'), I = geo.index!.array
  const T = I.length / 3
  const v = new THREE.Vector3()
  const keys = new Map<string, number>(), rep = new Int32Array(P.count)
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i)
    const k = `${Math.round(v.x * 4096)},${Math.round(v.y * 4096)},${Math.round(v.z * 4096)}`
    if (!keys.has(k)) keys.set(k, i)
    rep[i] = keys.get(k)!
  }
  const par = new Int32Array(P.count).map((_, i) => i)
  const f = (a: number) => {
    while (par[a] !== a) a = par[a] = par[par[a]]
    return a
  }
  for (let t = 0; t < T; t++) {
    const a = f(rep[I[3 * t]])
    par[f(rep[I[3 * t + 1]])] = a
    par[f(rep[I[3 * t + 2]])] = a
  }
  const comps = new Map<number, number[]>()
  for (let t = 0; t < T; t++) {
    const r = f(rep[I[3 * t]])
    if (!comps.has(r)) comps.set(r, [])
    comps.get(r)!.push(t)
  }
  src.updateMatrixWorld(true)
  const ray = new THREE.Raycaster()
  const side = (src.material as THREE.Material).side
  ;(src.material as THREE.Material).side = THREE.DoubleSide
  const o = new THREE.Vector3(), n = new THREE.Vector3(), u = new THREE.Vector3()
  let gapComp: number[] | null = null
  for (const tris of comps.values()) {
    if (tris.length < 8) continue
    let near = 0
    const S = Math.min(48, tris.length)
    for (let s = 0; s < S; s++) {
      const t = tris[Math.floor((s / S) * tris.length)]
      o.set(0, 0, 0)
      for (let j = 0; j < 3; j++) o.add(u.fromBufferAttribute(P, I[3 * t + j]))
      o.divideScalar(3).applyMatrix4(src.matrixWorld)
      n.fromBufferAttribute(N, I[3 * t]).transformDirection(src.matrixWorld)
      ray.set(o.clone().addScaledVector(n, 1e-5), n)
      ray.far = 0.0045
      if (ray.intersectObject(src, false).length) near++
    }
    if (near / S > 0.4 && (!gapComp || tris.length > gapComp.length)) gapComp = tris
  }
  ;(src.material as THREE.Material).side = side
  if (!gapComp) return null
  const isGap = new Uint8Array(T)
  gapComp.forEach((t) => (isGap[t] = 1))
  const keep: number[] = [], gap: number[] = []
  for (let t = 0; t < T; t++) (isGap[t] ? gap : keep).push(I[3 * t], I[3 * t + 1], I[3 * t + 2])
  const g2 = geo.clone()
  geo.setIndex(keep)
  g2.setIndex(gap)
  const m = new THREE.Mesh(g2, gapMat)
  m.name = sec.name + '_Gap'
  m.position.copy(src.position); m.quaternion.copy(src.quaternion); m.scale.copy(src.scale)
  m.castShadow = false
  m.receiveShadow = false
  m.frustumCulled = false
  sec.add(m)
  return m
}

/** The top of the gap on each cut plane (x = 0 with z > 0, z = 0 with x > 0), in the section's frame. */
function gapTops(sec: THREE.Object3D, gapMesh: THREE.Mesh | null) {
  const out: { point: THREE.Vector3; normal: THREE.Vector3 }[] = []
  if (!gapMesh) return out
  sec.updateMatrixWorld(true)
  const inv = new THREE.Matrix4().copy(sec.matrixWorld).invert()
  const toSec = new THREE.Matrix4().multiplyMatrices(inv, gapMesh.matrixWorld)
  const P = gapMesh.geometry.getAttribute('position'), I = gapMesh.geometry.index!.array
  const v = new THREE.Vector3()
  const best = [new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, -1, 0)]
  for (let k = 0; k < I.length; k++) {
    v.fromBufferAttribute(P, I[k]).applyMatrix4(toSec)
    if (Math.abs(v.x) < 3e-4 && v.z > 0.01 && v.y > best[0].y) best[0].copy(v)
    if (Math.abs(v.z) < 3e-4 && v.x > 0.01 && v.y > best[1].y) best[1].copy(v)
  }
  // the face planes' outward normals (toward the removed quarter)
  if (best[0].y > 0) out.push({ point: best[0], normal: new THREE.Vector3(1, 0, 0) })
  if (best[1].y > 0) out.push({ point: best[1], normal: new THREE.Vector3(0, 0, 1) })
  return out
}

/** Multiply the baked AO (COLOR_0) into diffuse at a given strength instead of 1.0. */
function aoStrength(m: THREE.Material, k: number, patch?: MatSpec['patch'], key = '') {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <color_fragment>',
      `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
        diffuseColor.rgb *= mix( vec3( 1.0 ), vColor.rgb, ${k.toFixed(3)} );
      #endif`,
    )
    patch?.(sh)
  }
  m.customProgramCacheKey = () => 'ao' + k + key
}

export function setupDatum(gltf: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, table: MatTable): Datum {
  const root = gltf.scene
  if (root.userData.ld) return root.userData.ld as Datum
  root.position.set(0, 0, 0)
  const get = (n: string) => root.getObjectByName(n)!

  // --- materials: one physical replacement per source material name ---------------------------
  const materials: Record<string, THREE.Material> = {}
  const swap = (src: THREE.MeshStandardMaterial) => {
    if (materials[src.name]) return materials[src.name]
    const spec = table[src.name as keyof MatTable]
    if (!spec || src.name === 'Mark') {
      // Mark (and anything not in the table) keeps Dende's values; AO still at the spec strength
      aoStrength(src, 0.85)
      return (materials[src.name] = src)
    }
    const { aoStrength: k = 0.85, patch, patchKey, ...params } = spec
    const m = new THREE.MeshPhysicalMaterial({
      name: src.name,
      color: src.color.clone(),
      roughness: src.roughness,
      metalness: src.metalness,
      vertexColors: src.vertexColors,
      side: THREE.DoubleSide,
      ...params,
    })
    aoStrength(m, k, patch, patchKey)
    return (materials[src.name] = m)
  }
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map((m) => swap(m as THREE.MeshStandardMaterial))
      : swap(mesh.material as THREE.MeshStandardMaterial)
  })

  // --- exploded pose: sample the end of Dende's Explode clip once, then drive transforms ourselves --
  const names: PartName[] = [...PART_NAMES, 'Body_Section']
  const rest = new Map<PartName, { p: THREE.Vector3; q: THREE.Quaternion }>()
  names.forEach((n) => rest.set(n, { p: get(n).position.clone(), q: get(n).quaternion.clone() }))
  const exploded = new Map<PartName, { p: THREE.Vector3; q: THREE.Quaternion }>()
  const clip = gltf.animations.find((a) => a.name === 'Explode') ?? gltf.animations[0]
  if (clip) {
    const mixer = new THREE.AnimationMixer(root)
    const act = mixer.clipAction(clip)
    act.setLoop(THREE.LoopOnce, 1)
    act.clampWhenFinished = true
    act.play()
    act.time = clip.duration - 1e-4
    mixer.update(0)
    names.forEach((n) => exploded.set(n, { p: get(n).position.clone(), q: get(n).quaternion.clone() }))
    act.stop()
    mixer.uncacheRoot(root)
  }
  names.forEach((n) => {
    const r = rest.get(n)!
    get(n).position.copy(r.p)
    get(n).quaternion.copy(r.q)
  })
  root.updateMatrixWorld(true)

  // --- measurements in each node's local frame ---------------------------------------------------
  const v = new THREE.Vector3()
  const parts = {} as Record<PartName, Part>
  for (const n of names) {
    const node = get(n)
    const meshes: THREE.Mesh[] = []
    node.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh))
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert()
    let yMin = Infinity, yMax = -Infinity, radius = 0
    const pts: THREE.Vector3[] = []
    for (const m of meshes) {
      const pos = m.geometry.getAttribute('position')
      const toNode = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)
      const step = Math.max(1, Math.floor(pos.count / 6000))
      for (let i = 0; i < pos.count; i += step) {
        v.fromBufferAttribute(pos, i).applyMatrix4(toNode)
        pts.push(v.clone())
        yMin = Math.min(yMin, v.y); yMax = Math.max(yMax, v.y)
        radius = Math.max(radius, Math.hypot(v.x, v.z))
      }
    }
    // silhouette samples: per angle bin, the outermost point (middle 80% of the height)
    const bins = 32
    const rim: THREE.Vector3[] = Array.from({ length: bins }, () => new THREE.Vector3(0, (yMin + yMax) / 2, 0))
    const best = new Array(bins).fill(-1)
    const lo = yMin + (yMax - yMin) * 0.1, hi = yMax - (yMax - yMin) * 0.1
    for (const p of pts) {
      if (p.y < lo || p.y > hi) continue
      const r = Math.hypot(p.x, p.z)
      const b = Math.floor(((Math.atan2(p.z, p.x) + Math.PI) / (2 * Math.PI)) * bins) % bins
      if (r > best[b]) {
        best[b] = r
        rim[b].copy(p)
      }
    }
    const r0 = rest.get(n)!, e = exploded.get(n) ?? r0
    parts[n] = {
      name: n, node, meshes, yMin, yMax, radius, rim: rim.filter((_, i) => best[i] >= 0),
      restPos: r0.p, restQuat: r0.q, explodedPos: e.p.clone(), explodedQuat: e.q.clone(),
    }
  }
  // the vacuum gap: Dende's own `Gap` material when the GLB has one, otherwise split out of Steel_Raw
  const gapSpec = table.Gap
  let gapMesh: THREE.Mesh | null = null
  parts.Body_Section.node.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh && (m.material as THREE.Material).name === 'Gap') gapMesh = m
  })
  if (!gapMesh && gapSpec) {
    const { aoStrength: _k, patch: _p, patchKey: _pk, ...params } = gapSpec
    const gm = new THREE.MeshPhysicalMaterial({ name: 'Gap', side: THREE.DoubleSide, ...params })
    materials.Gap = gm
    gapMesh = splitGap(parts.Body_Section.node, gm)
    if (gapMesh) parts.Body_Section.meshes.push(gapMesh)
  }
  const gapTop = gapTops(parts.Body_Section.node, gapMesh)
  parts.Body_Section.node.visible = false
  const box = new THREE.Box3()
  PART_NAMES.forEach((n) => box.expandByObject(parts[n].node))
  const datum: Datum = { root, parts, materials, gapTop, height: box.max.y - Math.min(0, box.min.y) }
  root.userData.ld = datum
  return datum
}
