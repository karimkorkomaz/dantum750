// The finish on `Finish` (body and cap), switchable "as if turned in the hand" (spec 14, Finishes):
// the bottle turns 180 deg and a mask splits the surface by angle around the axis, so the new finish
// sits on the far side and comes round into view behind a clean vertical boundary. No fades, no hops.
// Only `Finish` is tinted; `Mark`, `Cut`, `Gap` and the rest are never touched.
import * as THREE from 'three'
import { FINISH_SET, type Finish } from '../config'

// Material parameters per finish (spec 14, Finishes; Frost per review 18 M5)
const finishParams = (f: Finish) => ({
  color: new THREE.Color(f.mat ?? f.hex),
  metal: f.coat ? 0 : 1,
  rough: f.coat ? 0.5 : 0.3,
  coat: f.coat ? (f.clearcoat ?? 0.25) : 0,
  ccr: f.clearcoatRoughness ?? 0.35,
})
import { FINISH } from '../motion/curves'

const P = (id: string) => finishParams(FINISH_SET.find((f) => f.id === id) ?? FINISH_SET[0])

export const finishU = {
  uColA: { value: new THREE.Color() },
  uColB: { value: new THREE.Color() },
  uMRCA: { value: new THREE.Vector4() }, // metalness, roughness, clearcoat, clearcoat roughness
  uMRCB: { value: new THREE.Vector4() },
  uPeel: { value: 0.000022 }, // orange-peel bump height on the coats, m (0.9 mm cells: a slope near normalScale 0.12 without reading as hammered)
  uFar: { value: 0 }, // the far side's angle in the bottle's own frame, rad
  uYaw: { value: 0 }, // the bottle group's yaw right now
  uMask: { value: 0 }, // 0: all A; 1: the mask is live; (reduced motion) fade amount in uFade
  uFade: { value: 0 },
  uSoft: { value: FINISH.maskSoft },
}

export function setFinishes(a: string, b: string) {
  const A = P(a), B = P(b)
  finishU.uColA.value.copy(A.color)
  finishU.uColB.value.copy(B.color)
  finishU.uMRCA.value.set(A.metal, A.rough, A.coat, A.ccr)
  finishU.uMRCB.value.set(B.metal, B.rough, B.coat, B.ccr)
}

/** Shader patch for the Finish material (runs after the AO patch in shared/model.ts). */
export function finishPatch(sh: THREE.WebGLProgramParametersWithUniforms) {
  Object.assign(sh.uniforms, finishU)
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vFinW;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvFinW = (modelMatrix * vec4(transformed, 1.0)).xyz;')
  sh.fragmentShader = sh.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
      varying vec3 vFinW;
      uniform vec3 uColA; uniform vec3 uColB; uniform vec4 uMRCA; uniform vec4 uMRCB; uniform float uPeel;
      uniform float uFar; uniform float uYaw; uniform float uMask; uniform float uFade; uniform float uSoft;
      float finB;
      // orange peel: value noise in the bottle's own frame (2 mm cells), as a screen-space bump
      float pHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float pNoise(vec3 p) {
        vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(pHash(i), pHash(i + vec3(1,0,0)), f.x), mix(pHash(i + vec3(0,1,0)), pHash(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(pHash(i + vec3(0,0,1)), pHash(i + vec3(1,0,1)), f.x), mix(pHash(i + vec3(0,1,1)), pHash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }`,
    )
    .replace(
      '#include <roughnessmap_fragment>',
      `// which side of the boundary: the angle around the bottle's axis, in the bottle's own frame
      {
        float a = atan(vFinW.z, vFinW.x) + uYaw;
        float side = smoothstep(-uSoft, uSoft, cos(a - uFar));
        finB = mix(uFade, side, uMask);
      }
      diffuseColor.rgb *= mix(uColA, uColB, finB);
      #include <roughnessmap_fragment>
      roughnessFactor = mix(uMRCA.y, uMRCB.y, finB);`,
    )
    .replace(
      '#include <metalnessmap_fragment>',
      `#include <metalnessmap_fragment>
      metalnessFactor = mix(uMRCA.x, uMRCB.x, finB);`,
    )
    .replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      {
        float coatW = mix(step(0.01, uMRCA.z), step(0.01, uMRCB.z), finB);
        if (coatW > 0.001) {
          float cy = cos(uYaw), sy = sin(uYaw);
          vec3 pl = vec3(vFinW.x * cy - vFinW.z * sy, vFinW.y, vFinW.x * sy + vFinW.z * cy);
          float h = (pNoise(pl * 1100.0) + 0.5 * pNoise(pl * 2300.0)) * uPeel * coatW;
          vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
          float dhx = dFdx(h), dhy = dFdy(h);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
          normal = normalize(abs(det) * normal - grad);
        }
      }`,
    )
    .replace('material.clearcoat = clearcoat;', 'material.clearcoat = clearcoat * mix(uMRCA.z, uMRCB.z, finB);')
    .replace('material.clearcoatRoughness = clearcoatRoughness;', 'material.clearcoatRoughness = mix(uMRCA.w, uMRCB.w, finB);')
}

/** The Finish material spec: white base (the patch multiplies the finish colour in), clearcoat on. */
export const FINISH_SPEC = {
  color: new THREE.Color('#ffffff'),
  metalness: 1,
  roughness: 0.3,
  clearcoat: 1,
  clearcoatRoughness: 0.35,
  envMapIntensity: 1.15,
  patch: finishPatch,
  patchKey: 'finish',
}
