// D2 procedural textures, generated once on canvases (no downloads):
//  - the earthen render: an albedo mottle and a normal map from a trowelled height field
//  - the leaf gobo for the dapple spot (soft branch and leaf silhouettes, blurred 6 px)
//  - the travertine stand-in is a shader (see travertine() below), so any geometry gets clean veins
import * as THREE from 'three'

function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

// tileable value noise on a grid
function valueNoise(size: number, cells: number, seed: number) {
  const r = rng(seed)
  const g = Array.from({ length: cells * cells }, () => r())
  const out = new Float32Array(size * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, fy = (y / size) * cells
      const x0 = Math.floor(fx), y0 = Math.floor(fy)
      const tx = fx - x0, ty = fy - y0
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty)
      const at = (i: number, j: number) => g[((j % cells) * cells + (i % cells)) | 0]
      const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1)
      out[y * size + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
    }
  return out
}

export function earthenRender(size = 512) {
  const layers: [number, number][] = [[4, 0.5], [9, 0.25], [22, 0.14], [64, 0.07], [140, 0.04]]
  const h = new Float32Array(size * size)
  layers.forEach(([cells, amp], i) => {
    const n = valueNoise(size, cells, 11 + i * 31)
    for (let k = 0; k < h.length; k++) h[k] += n[k] * amp
  })
  // trowel sweeps: a few long, shallow arcs pressed into the height
  const r = rng(77)
  for (let s = 0; s < 26; s++) {
    const cx = r() * size, cy = r() * size, rad = 60 + r() * 160, w = 10 + r() * 26, depth = 0.05 + r() * 0.06
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        let dx = x - cx, dy = y - cy
        dx -= Math.round(dx / size) * size
        dy -= Math.round(dy / size) * size
        const d = Math.abs(Math.hypot(dx, dy * 1.6) - rad)
        if (d < w && dy < 0) h[y * size + x] -= depth * (1 - d / w) ** 2
      }
  }
  // albedo mottle (+-7% luminance, slightly warmer in the high spots)
  const alb = document.createElement('canvas')
  alb.width = alb.height = size
  const ga = alb.getContext('2d')!
  const ia = ga.createImageData(size, size)
  const nrm = document.createElement('canvas')
  nrm.width = nrm.height = size
  const gn = nrm.getContext('2d')!
  const inn = gn.createImageData(size, size)
  const mottle = valueNoise(size, 6, 5)
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)]
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      const m = 0.93 + 0.14 * (mottle[y * size + x] * 0.6 + (at(x, y) - 0.5) * 0.4)
      ia.data[i] = Math.min(255, 255 * m)
      ia.data[i + 1] = Math.min(255, 255 * (m - 0.01))
      ia.data[i + 2] = Math.min(255, 255 * (m - 0.02))
      ia.data[i + 3] = 255
      const sx = (at(x + 1, y) - at(x - 1, y)) * 6
      const sy = (at(x, y + 1) - at(x, y - 1)) * 6
      const l = Math.hypot(sx, sy, 1)
      inn.data[i] = ((-sx / l) * 0.5 + 0.5) * 255
      inn.data[i + 1] = ((sy / l) * 0.5 + 0.5) * 255
      inn.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255
      inn.data[i + 3] = 255
    }
  ga.putImageData(ia, 0, 0)
  gn.putImageData(inn, 0, 0)
  const map = new THREE.CanvasTexture(alb)
  map.colorSpace = THREE.SRGBColorSpace
  const normalMap = new THREE.CanvasTexture(nrm)
  for (const t of [map, normalMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
  }
  return { map, normalMap }
}

export function leafGobo(size = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const r = rng(2024)
  g.fillStyle = '#000'
  g.fillRect(0, 0, size, size)
  // the window's sun patch: a soft-edged, slightly skewed rectangle
  g.save()
  g.filter = 'blur(18px)'
  g.fillStyle = '#fff'
  g.translate(size / 2, size / 2)
  g.rotate(-0.12)
  g.fillRect(-size * 0.36, -size * 0.3, size * 0.72, size * 0.6)
  g.restore()
  // leaves and branches cast across it
  g.save()
  g.filter = 'blur(6px)'
  g.fillStyle = '#000'
  g.strokeStyle = '#000'
  g.lineCap = 'round'
  const branch = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
    const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len
    g.lineWidth = w
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo((x + x1) / 2 + (r() - 0.5) * 30, (y + y1) / 2 + (r() - 0.5) * 30, x1, y1)
    g.stroke()
    const leaves = 5 + Math.floor(r() * 6)
    for (let i = 0; i < leaves; i++) {
      const t = r()
      const lx = x + (x1 - x) * t + (r() - 0.5) * 26, ly = y + (y1 - y) * t + (r() - 0.5) * 26
      g.save()
      g.translate(lx, ly)
      g.rotate(a + (r() - 0.5) * 2.4)
      g.beginPath()
      g.ellipse(0, 0, 13 + r() * 16, 5 + r() * 6, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
    if (depth > 0) {
      branch(x1, y1, a + 0.5 + r() * 0.4, len * 0.62, w * 0.6, depth - 1)
      branch(x1, y1, a - 0.5 - r() * 0.4, len * 0.6, w * 0.6, depth - 1)
    }
  }
  branch(-20, size * 0.18, 0.35, size * 0.34, 7, 2)
  branch(size * 1.02, size * 0.08, Math.PI - 0.6, size * 0.3, 6, 2)
  branch(size * 0.3, -20, 1.2, size * 0.26, 5, 2)
  g.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
  return t
}

const NOISE_GLSL = /* glsl */ `
float tv_hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float tv_noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(tv_hash(i + vec3(0,0,0)), tv_hash(i + vec3(1,0,0)), f.x),
                 mix(tv_hash(i + vec3(0,1,0)), tv_hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(tv_hash(i + vec3(0,0,1)), tv_hash(i + vec3(1,0,1)), f.x),
                 mix(tv_hash(i + vec3(0,1,1)), tv_hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float tv_fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * tv_noise(p); p *= 2.03; a *= 0.5; } return s; }
`

/** Honed travertine stand-in: warm cream with veins running along x and small dark pores. */
export function travertine(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTvPos;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvTvPos = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTvPos;\nfloat tvPore;\n' + NOISE_GLSL)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec3 p = vTvPos;
          float across = (p.y + p.z) * 34.0;
          float warp = tv_fbm(vec3(p.x * 5.0, across * 0.15, 1.7)) * 3.2;
          float band = tv_fbm(vec3(p.x * 1.6, across + warp, 4.1));
          float vein = smoothstep(0.38, 0.62, band);
          float fine = tv_fbm(vec3(p.x * 40.0, across * 3.0, p.x * 7.0));
          // a touch cooler than #D8C7AE: the sun and the room add the warmth
          vec3 cream = vec3(0.62, 0.55, 0.45);
          vec3 deep  = vec3(0.50, 0.42, 0.32);
          vec3 light = vec3(0.70, 0.64, 0.54);
          // quiet stone (review 12): half the streak contrast and half the pores of the first pass
          vec3 c = mix(light, mix(light, cream, 0.5), vein);
          c = mix(c, deep, smoothstep(0.6, 0.85, band) * 0.2);
          c *= 0.98 + 0.04 * fine;
          float pores = smoothstep(0.945, 0.97, tv_noise(vec3(p.x * 420.0, across * 12.0, p.x * 60.0 + p.z * 240.0)));
          tvPore = pores;
          c *= 1.0 - pores * 0.18;
          diffuseColor.rgb = c;
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + tvPore * 0.3, 0.0, 1.0);`,
      )
  }
  m.customProgramCacheKey = () => 'travertine'
}
