// The knolled layout of section 3 ("laid out on the stone"): where each part lies, in the bottle
// group's frame (yaw 0), on the one fixed plinth. Computed once per layout class (desktop / phone),
// then the parts fly between their assembled pose and these slots. Nodes are restored afterwards.
import * as THREE from 'three'
import type { Datum, PartName } from '../shared/model'
import { CALLOUTS } from '../content/copy'
import { LAID, DEG } from '../motion/curves'

export const PLINTH = { w: 0.9, h: 0.09, d: 0.35 }
/** The plinth never moves: the bottle stands near its back edge, right of centre. */
export const PLINTH_POS = new THREE.Vector3(-0.08, -PLINTH.h / 2, PLINTH.d / 2 - 0.075)
const TOP = {
  minX: PLINTH_POS.x - PLINTH.w / 2,
  maxX: PLINTH_POS.x + PLINTH.w / 2,
  minZ: PLINTH_POS.z - PLINTH.d / 2,
  maxZ: PLINTH_POS.z + PLINTH.d / 2,
}

export const LAID_ORDER: PartName[] = ['Carry_Loop_Group', 'Cap_Shell', 'Plug', 'Gasket', 'Body_Section', 'Foot_Pad']

export type Knoll = {
  pose: Record<PartName, { p: THREE.Vector3; q: THREE.Quaternion }>
  bounds: THREE.Box3
  anchors: THREE.Vector3[] // one per CALLOUTS entry, group frame
  centre: THREE.Vector3
}

const cache = new WeakMap<Datum, Partial<Record<'d' | 'p', Knoll>>>()
export function knoll(D: Datum, phone: boolean): Knoll {
  const c = cache.get(D) ?? {}
  cache.set(D, c)
  return (c[phone ? 'p' : 'd'] ??= build(D, phone))
}

function build(D: Datum, phone: boolean): Knoll {
  const P = D.parts
  const saved = new Map<PartName, { p: THREE.Vector3; q: THREE.Quaternion; v: boolean }>()
  for (const n of [...LAID_ORDER, 'Body' as PartName]) saved.set(n, { p: P[n].node.position.clone(), q: P[n].node.quaternion.clone(), v: P[n].node.visible })
  const rootQ = D.root.quaternion.clone()
  D.root.quaternion.identity()

  const camDir = new THREE.Vector3(0, Math.sin(72 * DEG), Math.cos(72 * DEG))
  const orient = (name: PartName): THREE.Quaternion => {
    const q = new THREE.Quaternion()
    if (name === 'Body_Section') {
      // lie the body down along its run (desktop: neck to +x; phone: neck toward the viewer, +z,
      // so the shoulder sits just above the loupe under it)
      const run = phone ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), run)
      // roll about the run so the removed quarter (local +x/+z bisector) faces the camera
      const bis = new THREE.Vector3(1, 0, 1).normalize().applyQuaternion(q)
      const want = camDir.clone().projectOnPlane(run).normalize()
      const have = bis.projectOnPlane(run).normalize()
      return new THREE.Quaternion().setFromUnitVectors(have, want).multiply(q)
    }
    if (name === 'Carry_Loop_Group') return q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
    if (name === 'Cap_Shell' || name === 'Plug') return q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)
    // the pad tilted, one edge on the stone: the key catches its 2.5 mm rim
    if (name === 'Foot_Pad') return q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -LAID.padTiltDeg * DEG)
    return q
  }
  const sizes = new Map<PartName, { q: THREE.Quaternion; b: THREE.Box3 }>()
  for (const n of LAID_ORDER) {
    const node = P[n].node
    node.visible = true
    node.position.set(0, 0, 0)
    node.quaternion.copy(orient(n))
    node.updateMatrixWorld(true)
    sizes.set(n, { q: node.quaternion.clone(), b: new THREE.Box3().setFromObject(node, true) })
  }
  const pose = {} as Knoll['pose']
  const place = (n: PartName, cx: number, cz: number) => {
    const { q, b } = sizes.get(n)!
    const c = b.getCenter(new THREE.Vector3())
    pose[n] = { p: new THREE.Vector3(cx - c.x, -b.min.y, cz - c.z), q: q.clone() }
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
    // the body runs down the left; the small parts and the foot pad form a column to its right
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

  // bounds in the layout, then move the whole layout onto the fixed plinth
  const apply = () => {
    for (const n of LAID_ORDER) {
      P[n].node.position.copy(pose[n].p)
      P[n].node.quaternion.copy(pose[n].q)
    }
    D.root.updateMatrixWorld(true)
  }
  apply()
  const bounds = new THREE.Box3()
  const box = new THREE.Box3()
  for (const n of LAID_ORDER) bounds.union(box.setFromObject(P[n].node, true))
  const shift = phone
    ? new THREE.Vector3(PLINTH_POS.x - 0.02 - (bounds.min.x + bounds.max.x) / 2, 0, TOP.minZ + 0.012 - bounds.min.z)
    : // more stone behind the small parts than in front, so their labels stay on the stone
      new THREE.Vector3(TOP.minX + 0.016 - bounds.min.x, 0, TOP.minZ + 0.135 - bounds.min.z)
  for (const n of LAID_ORDER) pose[n].p.add(shift)
  bounds.translate(shift)
  apply()

  // anchors on each part's edge, in the group frame
  const anchors = CALLOUTS.map((c) => {
    const b = new THREE.Box3().setFromObject(P[c.node as PartName].node, true)
    const ctr = b.getCenter(new THREE.Vector3())
    if (phone && c.node === 'Body_Section') return new THREE.Vector3(b.max.x, b.max.y * 0.7, b.min.z + (b.max.z - b.min.z) * 0.4)
    if (phone) return new THREE.Vector3(b.max.x, b.max.y * 0.7, ctr.z)
    // the body's label goes under its neck end: the body's shadow falls under its middle and foot, where
    // the label sat in shade at 2:1 (review 19, M3)
    if (c.node === 'Body_Section') return new THREE.Vector3(b.min.x + (b.max.x - b.min.x) * 0.74, b.max.y * 0.8, b.max.z)
    if (c.side === 'above') return new THREE.Vector3(ctr.x, b.max.y * 0.8, b.min.z)
    if (c.side === 'right') return new THREE.Vector3(b.max.x, b.max.y * 0.6, ctr.z)
    return new THREE.Vector3(ctr.x, b.max.y * 0.8, b.max.z)
  })

  // restore
  for (const [n, s] of saved) {
    P[n].node.position.copy(s.p)
    P[n].node.quaternion.copy(s.q)
    P[n].node.visible = s.v
  }
  D.root.quaternion.copy(rootQ)
  D.root.updateMatrixWorld(true)
  return { pose, bounds, anchors, centre: bounds.getCenter(new THREE.Vector3()).setY(0) }
}
