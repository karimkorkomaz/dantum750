// The travertine block: Poly Haven marble_01 (CC0), cut per face from one tile with no joint showing,
// extended and warmed by scripts/plinth-textures.py. Each face has its own map at its own size, so the
// box's per-face 0..1 UVs land on the stone at the real scale (537 px per metre before the 2x upscale).
import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { PLINTH } from './knoll'

const FACES = ['top', 'front', 'side'] as const
export const STONE_LIFT = [2.1, 2.8, 4.6]
const url = (f: string, m: string) => `/textures/plinth/${f}_${m}.jpg`

export function Plinth({ position }: { position: THREE.Vector3 }) {
  const tex = useTexture(FACES.flatMap((f) => [url(f, 'diff'), url(f, 'nor'), url(f, 'rough')]))
  const mats = useMemo(() => {
    const m: Record<string, THREE.MeshStandardMaterial> = {}
    FACES.forEach((f, i) => {
      const [map, nor, rough] = tex.slice(i * 3, i * 3 + 3)
      map.colorSpace = THREE.SRGBColorSpace
      for (const t of [map, nor, rough]) {
        t.anisotropy = 8
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
      }
      m[f] = new THREE.MeshStandardMaterial({
        map,
        normalMap: nor,
        normalScale: new THREE.Vector2(0.25, 0.25), // 0.35 -> 0.25 with the calmer diffuse (review 18, W1),
        roughnessMap: rough,
        roughness: 1,
        metalness: 0,
        envMapIntensity: 0.6,
      })
      // lift the warmed tile (average #A58860) to the look-dev's travertine albedo (about #D8C7AE), so the
      // sunlit top renders near the spec's #D4AF87 under the warm key; linear multipliers, kept per channel
      m[f].color.setRGB(STONE_LIFT[0], STONE_LIFT[1], STONE_LIFT[2])
    })
    // BoxGeometry groups: +x, -x, +y, -y, +z, -z
    return [m.side, m.side, m.top, m.top, m.front, m.front]
  }, [tex])
  return (
    <mesh position={position} material={mats} castShadow receiveShadow>
      <boxGeometry args={[PLINTH.w, PLINTH.h, PLINTH.d]} />
    </mesh>
  )
}
