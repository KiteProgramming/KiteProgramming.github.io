import * as THREE from 'three'

// Everything in the world is made of boxes with their edges cut off. The cut catches the light, which is
// what makes the blocks look like something you could pick up.

export type Vec3 = [number, number, number]

export interface Box {
  /** centre */
  p: Vec3
  /** width, height, depth */
  s: Vec3
  c: string
  /** rotation */
  r?: Vec3
  /** 0 to 1: when it drops into place while its set is being built */
  o?: number
  /** how much it glows after dark */
  e?: number
  /** size of the cut edge */
  b?: number
}

const signs = [-1, 1]

function corner(sx: number, sy: number, sz: number) {
  return ((sx + 1) / 2) * 4 + ((sy + 1) / 2) * 2 + (sz + 1) / 2
}

/** 24 vertices and 44 triangles: each corner is split in three, one vertex per face it touches. */
const cutBoxIndex: number[] = (() => {
  const dir: number[][] = []
  for (const sx of signs) for (const sy of signs) for (const sz of signs) dir[corner(sx, sy, sz)] = [sx, sy, sz]
  const at = (id: number): number[] => {
    const d = dir[Math.floor(id / 3)]
    return d.map((v, axis) => (axis === id % 3 ? v : v * 0.8))
  }
  const out: number[] = []
  const tri = (a: number, b: number, c: number) => {
    const [p, q, r] = [at(a), at(b), at(c)]
    const u = q.map((v, i) => v - p[i])
    const w = r.map((v, i) => v - p[i])
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const outward = n[0] * (p[0] + q[0] + r[0]) + n[1] * (p[1] + q[1] + r[1]) + n[2] * (p[2] + q[2] + r[2])
    if (outward > 0) out.push(a, b, c)
    else out.push(a, c, b)
  }
  const id = (d: number[], axis: number) => corner(d[0], d[1], d[2]) * 3 + axis
  for (let axis = 0; axis < 3; axis++) {
    const [b, c] = [(axis + 1) % 3, (axis + 2) % 3]
    for (const s of signs) {
      const v = (sb: number, sc: number) => {
        const d = [0, 0, 0]
        d[axis] = s
        d[b] = sb
        d[c] = sc
        return id(d, axis)
      }
      tri(v(-1, -1), v(1, -1), v(1, 1))
      tri(v(-1, -1), v(1, 1), v(-1, 1))
    }
    for (const sb of signs)
      for (const sc of signs) {
        const v = (s: number, face: number) => {
          const d = [0, 0, 0]
          d[axis] = s
          d[b] = sb
          d[c] = sc
          return id(d, face)
        }
        tri(v(-1, b), v(1, b), v(1, c))
        tri(v(-1, b), v(1, c), v(-1, c))
      }
  }
  for (const d of dir) tri(id(d, 0), id(d, 1), id(d, 2))
  return out
})()

function cutBox(w: number, h: number, d: number, bevel: number) {
  const half = [w / 2, h / 2, d / 2]
  const cut = half.map((v) => Math.min(bevel, v * 0.6))
  const position: number[] = []
  const normal: number[] = []
  for (const sx of signs)
    for (const sy of signs)
      for (const sz of signs) {
        const s = [sx, sy, sz]
        for (let face = 0; face < 3; face++) {
          for (let axis = 0; axis < 3; axis++) {
            position.push(s[axis] * (axis === face ? half[axis] : half[axis] - cut[axis]))
            normal.push(axis === face ? s[axis] : 0)
          }
        }
      }
  return { position, normal }
}

/** One box as its own geometry, for things that repeat thousands of times. grounded: leave out what nobody sees from below. */
export function boxGeometry(w: number, h: number, d: number, bevel = 0.06, grounded = false) {
  const { position, normal } = cutBox(w, h, d, bevel)
  const seen = (n: number) => !grounded || [0, 1, 2].some((k) => position[cutBoxIndex[n - (n % 3) + k] * 3 + 1] > 0)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(position.map((_, n) => (position[n - (n % 3) + 1] < 0 && h > 0.3 ? 0.84 : 1)), 3))
  g.setIndex(cutBoxIndex.filter((_, n) => seen(n)))
  return g
}

/** Shared by every block material: how far a set has been built, and how strong the lamps are. */
export const glow = { value: 0 }

const POP = /* glsl */ `
  float pop(float t) { t = clamp(t, 0., 1.) - 1.; return 1. + 2.4 * t * t * t + 1.4 * t * t; }
`

export interface Build {
  value: number
}

export function blockMaterial(build: Build, kind: 'merged' | 'instanced', extra: THREE.MeshStandardMaterialParameters = {}) {
  const inject = (shader: THREE.WebGLProgramParametersWithUniforms, lit: boolean) => {
    shader.uniforms.uBuild = build
    shader.uniforms.uGlow = glow
    const merged = kind === 'merged'
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aOrder; uniform float uBuild; ${POP}
        ${merged ? 'attribute vec3 aCenter; attribute float aEmit; varying float vEmit;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        merged
          ? `float k = pop((uBuild - aOrder * .72) / .28);
             vec3 transformed = aCenter + (position - aCenter) * k + vec3(0., (1. - k) * 2.6, 0.);
             vEmit = aEmit;`
          : `float k = pop((uBuild - aOrder * .72) / .28);
             vec3 transformed = position * mix(.35, 1., k) - vec3(0., (1. - k) * 9., 0.);`,
      )
    if (merged && lit)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vEmit; uniform float uGlow;')
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vEmit * uGlow;',
        )
  }
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, ...extra })
  material.onBeforeCompile = (s) => inject(s, true)
  material.customProgramCacheKey = () => `block-${kind}`
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  depth.onBeforeCompile = (s) => inject(s, false)
  depth.customProgramCacheKey = () => `block-depth-${kind}`
  return { material, depth }
}

const tint = new THREE.Color()

export function boxesGeometry(boxes: Box[]) {
  const n = boxes.length
  const position = new Float32Array(n * 72)
  const normal = new Float32Array(n * 72)
  const color = new Float32Array(n * 72)
  const center = new Float32Array(n * 72)
  const order = new Float32Array(n * 24)
  const emit = new Float32Array(n * 24)
  const index = new Uint32Array(n * cutBoxIndex.length)
  const e = new THREE.Euler()
  const q = new THREE.Quaternion()
  const v = new THREE.Vector3()
  boxes.forEach((box, i) => {
    const { position: p, normal: nn } = cutBox(box.s[0], box.s[1], box.s[2], box.b ?? 0.05)
    q.setFromEuler(e.set(...(box.r ?? [0, 0, 0])))
    tint.set(box.c)
    for (let k = 0; k < 24; k++) {
      const at = i * 72 + k * 3
      v.set(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]).applyQuaternion(q)
      position.set([v.x + box.p[0], v.y + box.p[1], v.z + box.p[2]], at)
      v.set(nn[k * 3], nn[k * 3 + 1], nn[k * 3 + 2]).applyQuaternion(q)
      normal.set([v.x, v.y, v.z], at)
      // the foot of every box is a little darker, as if light had trouble reaching it
      const shade = p[k * 3 + 1] < 0 && box.s[1] > 0.3 ? 0.84 : 1
      color.set([tint.r * shade, tint.g * shade, tint.b * shade], at)
      center.set(box.p, at)
      order[i * 24 + k] = box.o ?? 0
      emit[i * 24 + k] = box.e ?? 0
    }
    for (let k = 0; k < cutBoxIndex.length; k++) index[i * cutBoxIndex.length + k] = cutBoxIndex[k] + i * 24
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(position, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3))
  g.setAttribute('color', new THREE.BufferAttribute(color, 3))
  g.setAttribute('aCenter', new THREE.BufferAttribute(center, 3))
  g.setAttribute('aOrder', new THREE.BufferAttribute(order, 1))
  g.setAttribute('aEmit', new THREE.BufferAttribute(emit, 1))
  g.setIndex(new THREE.BufferAttribute(index, 1))
  return g
}

export const built: Build = { value: 1 }
const shared = new WeakMap<Build, ReturnType<typeof blockMaterial>>()

/** Many boxes as one mesh and one draw call. Everything that is built together shares a material. */
export function boxesMesh(boxes: Box[], build: Build = built, own = false) {
  let look = shared.get(build)
  if (own || !look) look = blockMaterial(build, 'merged')
  if (!own) shared.set(build, look)
  const { material, depth } = look
  const mesh = new THREE.Mesh(boxesGeometry(boxes), material)
  mesh.customDepthMaterial = depth
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/** Signs and screens are not made of boxes, so they pop up by hand once what they hang on is there. */
export function popUp(o: THREE.Object3D, build: Build, at: number) {
  const k = Math.min(1, Math.max(0, (build.value - at) / 0.12))
  o.visible = k > 0
  o.scale.setScalar(Math.max(0.001, k * (1 + (1 - k) * 0.5)))
}

/** Small, repeatable random numbers, so the island is the same for everyone. */
export function hash(x: number, z: number, seed = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed + 1, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export function noise(x: number, z: number, seed = 0) {
  const [x0, z0] = [Math.floor(x), Math.floor(z)]
  const s = (t: number) => t * t * (3 - 2 * t)
  const [u, w] = [s(x - x0), s(z - z0)]
  const row = (zz: number) => hash(x0, zz, seed) * (1 - u) + hash(x0 + 1, zz, seed) * u
  return row(z0) * (1 - w) + row(z0 + 1) * w
}
