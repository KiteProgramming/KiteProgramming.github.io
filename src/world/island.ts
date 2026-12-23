import * as THREE from 'three'
import { onLand, places, toX, toZ } from '../lib/coast'
import { blockMaterial, boxGeometry, boxesMesh, hash, noise, type Box, type Build } from './boxes'
import { cypress, house, olive, palm, pine, pump, tower } from './props'
import { spots } from './spots'

// The island itself: a height for every block, a colour for every height, then trees, towns and wind pumps.

const X0 = -92
const X1 = 88
const Z0 = -56
const Z1 = 54
const W = X1 - X0
const D = Z1 - Z0

const flats = [
  { ...spots.pitch, h: 2 },
  { x: spots.pitch.x, z: spots.pitch.z + 13, w: 25, d: 6, h: 2 },
  { ...spots.court, h: 2 },
  { ...spots.street, h: 1 },
  { ...spots.lake, h: 2 },
  { ...spots.shop, w: 10, d: 11, h: 2 },
  { x: spots.cape.x, z: spots.cape.z, w: 7, d: 6, h: 3 },
]
const flatAt = (x: number, z: number, pad = 0) =>
  flats.find((f) => Math.abs(x - f.x) <= f.w / 2 + pad && Math.abs(z - f.z) <= f.d / 2 + pad)
/** Land may only climb gently away from a flat spot, so nothing stands under a cliff. */
const ceiling = (x: number, z: number) =>
  Math.min(...flats.map((f) => f.h + Math.max(0, Math.abs(x - f.x) - f.w / 2, Math.abs(z - f.z) - f.d / 2) * 0.75))

export class Island {
  readonly group = new THREE.Group()
  /** the wheels of the wind pumps */
  readonly wheels: THREE.Mesh[] = []
  private readonly heights = new Int8Array(W * D)
  readonly sea: Float32Array

  constructor(build: Build) {
    const land = new Uint8Array(W * D)
    for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) land[k * W + i] = onLand(i + X0, k + Z0) ? 1 : 0
    const inland = this.distance(land, 0)
    this.sea = this.distance(land, 1)
    for (let k = 0; k < D; k++)
      for (let i = 0; i < W; i++) if (land[k * W + i]) this.heights[k * W + i] = this.rise(i + X0, k + Z0, inland[k * W + i])

    this.blocks(build)
    this.life(build, inland)
  }

  /** Steps from every cell to the nearest cell of the given kind. */
  private distance(land: Uint8Array, kind: 0 | 1) {
    const out = new Float32Array(W * D).fill(999)
    for (let n = 0; n < W * D; n++) if (land[n] === kind) out[n] = 0
    const relax = (n: number, i: number, k: number, step: [number, number, number][]) => {
      for (const [di, dk, cost] of step) {
        const [a, b] = [i + di, k + dk]
        if (a >= 0 && a < W && b >= 0 && b < D) out[n] = Math.min(out[n], out[b * W + a] + cost)
      }
    }
    for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) relax(k * W + i, i, k, [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.41], [1, -1, 1.41]])
    for (let k = D - 1; k >= 0; k--) for (let i = W - 1; i >= 0; i--) relax(k * W + i, i, k, [[1, 0, 1], [0, 1, 1], [1, 1, 1.41], [-1, 1, 1.41]])
    return out
  }

  private rise(x: number, z: number, inland: number) {
    const flat = flatAt(x, z)
    if (flat) return flat.h
    if (inland < 1.5) return 1
    const bell = (cx: number, cz: number, rx: number, rz: number) => Math.exp(-(((x - cx) / rx) ** 2) - ((z - cz) / rz) ** 2)
    const [ox, oz] = places.olympus
    const troodos = 11 * bell(ox, oz, 13, 8) + 5 * bell(ox + 17, oz + 1, 11, 6) + 4.5 * bell(ox - 13, oz - 1, 9, 7)
    const along = Math.min(1, Math.max(0, (x - toX(32.95)) / (toX(34.0) - toX(32.95))))
    const ridge = toZ(35.315 + along * 0.075)
    const kyrenia = x > toX(32.9) && x < toX(34.1) ? 6.2 * Math.exp(-(((z - ridge) / 2.1) ** 2)) * (0.72 + noise(x / 4, 3) * 0.5) : 0
    const rough = noise(x / 7, z / 7) * 1.3 + noise(x / 2.6, z / 2.6, 2) * 0.7
    const h = 1.35 + Math.min(1, inland / 5) * 0.8 + rough * Math.min(1, inland / 4) * 0.8 + troodos * (0.75 + noise(x / 3.2, z / 3.2, 5) * 0.5) + kyrenia
    return Math.max(1, Math.round(Math.min(15, ceiling(x, z), h)))
  }

  at(x: number, z: number) {
    const [i, k] = [Math.round(x) - X0, Math.round(z) - Z0]
    return i < 0 || k < 0 || i >= W || k >= D ? 0 : this.heights[k * W + i]
  }

  private colour(x: number, z: number, y: number, h: number): string {
    const r = hash(x, z, 9)
    const choose = (...list: string[]) => list[Math.floor(r * list.length)]
    if (h === 1) return choose('#f2dcaa', '#ecd39c', '#f5e2b6')
    if (y < h) return y <= 1 ? '#e3c88f' : y < 6 ? choose('#c9a673', '#bf9b69') : choose('#a39885', '#988d7b')
    const north = z < toZ(35.27)
    if (h >= 13) return choose('#ffffff', '#f4f8fb')
    if (h >= 10) return choose('#a9a08f', '#b5ac9b', '#e9edef')
    if (h >= 5) return north ? choose('#8f9c79', '#a8a48f', '#7d9170') : choose('#5b8a5c', '#668f5f', '#4f7f55')
    const dry = noise(x / 9, z / 9, 8)
    if (h >= 4) return choose('#86ab5f', '#7ba258', '#93b36a')
    return dry > 0.52 ? choose('#e2c873', '#d8bd68', '#ead384') : dry > 0.36 ? choose('#bcc76a', '#b1c062') : choose('#94c063', '#89b65a', '#9fc96f')
  }

  private when(x: number, z: number) {
    return Math.min(1, Math.hypot(x - spots.cape.x, z - spots.cape.z) / 118)
  }

  private blocks(build: Build) {
    const list: { x: number; y: number; z: number; c: string; o: number }[] = []
    for (let k = 0; k < D; k++)
      for (let i = 0; i < W; i++) {
        const h = this.heights[k * W + i]
        if (!h) continue
        const [x, z] = [i + X0, k + Z0]
        const around = [this.at(x - 1, z), this.at(x + 1, z), this.at(x, z - 1), this.at(x, z + 1)]
        const low = Math.min(...around)
        for (let y = Math.min(h, low + 1); y <= h; y++) list.push({ x, y, z, c: this.colour(x, z, y, h), o: this.when(x, z) })
      }
    // the islet the payments bridge leads to
    const { x: vx, z: vz } = spots.provider
    for (let z = -6; z <= 6; z++)
      for (let x = -6; x <= 6; x++) {
        const r = Math.hypot(x, z) + hash(x, z, 31) * 0.9
        if (r < 6.3) for (const y of r < 5.2 ? [1, 2] : [1]) list.push({ x: vx + x, y, z: vz + z, c: y === 2 ? (hash(x, z, 3) > 0.5 ? '#94c063' : '#a6cd78') : '#f2dcaa', o: this.when(vx, vz) })
      }

    const { material, depth } = blockMaterial(build, 'instanced')
    const geometry = boxGeometry(1, 1, 1, 0.07, true)
    const order = new Float32Array(list.length)
    const mesh = new THREE.InstancedMesh(geometry, material, list.length)
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    list.forEach((b, n) => {
      mesh.setMatrixAt(n, m.makeTranslation(b.x, b.y - 0.5, b.z))
      // tops that sit in the shade of a higher neighbour are a little darker
      const higher = [this.at(b.x - 1, b.z), this.at(b.x + 1, b.z), this.at(b.x, b.z - 1), this.at(b.x, b.z + 1)].filter((h) => h > b.y).length
      c.set(b.c).multiplyScalar((1 - higher * 0.055) * (0.96 + hash(b.x, b.z, b.y) * 0.08))
      mesh.setColorAt(n, c)
      order[n] = b.o
    })
    geometry.setAttribute('aOrder', new THREE.InstancedBufferAttribute(order, 1))
    mesh.customDepthMaterial = depth
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    this.group.add(mesh)
  }

  private life(build: Build, inland: Float32Array) {
    const boxes: Box[] = []
    const taken = new Set<string>()
    const free = (x: number, z: number, pad: number) => !flatAt(x, z, pad) && !taken.has(`${x},${z}`)
    const claim = (x: number, z: number, r: number) => {
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) taken.add(`${x + a},${z + b}`)
    }

    // keep the view open in front of the places the tour stops at
    for (const [x0, x1, z0, z1] of [[-14, 16, 15, 30], [5, 32, 6, 16], [-60, -40, 14, 30], [36, 46, 4, 14]])
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) taken.add(`${x},${z}`)

    // towns
    const town = (name: keyof typeof places, count: number, spread: number, shift: [number, number] = [0, 0]) => {
      const [cx, cz] = [places[name][0] + shift[0], places[name][1] + shift[1]]
      for (let n = 0, tries = 0; n < count && tries < 200; tries++) {
        const a = hash(tries, cx | 0, 21) * Math.PI * 2
        const r = Math.sqrt(hash(tries, cz | 0, 22)) * spread
        const [x, z] = [Math.round(cx + Math.cos(a) * r), Math.round(cz + Math.sin(a) * r)]
        const h = this.at(x, z)
        if (!h || h > 5 || !free(x, z, 1)) continue
        boxes.push(...house(x, h, z, this.when(x, z) + 0.08))
        claim(x, z, 1)
        n++
      }
    }
    // the seafront towers of Limassol
    for (const [x, z, h, c] of [[-24, 25, 8.4, '#bfe0ee'], [-27, 24, 6.4, '#d9ecf4'], [-30, 26, 9.6, '#a9d3e6']] as const) {
      const y = this.at(x, z)
      if (y) {
        boxes.push(...tower(x, y, z, h, c, this.when(x, z) + 0.08))
        claim(x, z, 2)
      }
    }
    town('nicosia', 22, 6.5)
    town('limassol', 13, 5.5, [-8, 0])
    town('larnaca', 12, 5, [4, -1])
    town('paphos', 10, 4)
    town('famagusta', 12, 4)
    town('kyrenia', 8, 3.5)

    // wind pumps near the cape
    const wheel = this.wheel()
    for (const [x, z] of [[33, 3], [36, -2], [31, -4]]) {
      const y = this.at(x, z)
      if (!y) continue
      boxes.push(...pump(x, y, z, this.when(x, z) + 0.08))
      claim(x, z, 1)
      const m = wheel.clone()
      m.position.set(x, y + 3.55, z + 0.28)
      this.wheels.push(m)
      this.group.add(m)
    }

    // trees
    for (let k = 0; k < D; k++)
      for (let i = 0; i < W; i++) {
        const [x, z, h] = [i + X0, k + Z0, this.heights[k * W + i]]
        if (h < 1 || !free(x, z, 1.5)) continue
        const r = hash(x, z, 41)
        const o = this.when(x, z) + 0.07
        const [jx, jz] = [x + (hash(x, z, 42) - 0.5) * 0.4, z + (hash(x, z, 43) - 0.5) * 0.4]
        if (h === 1) {
          if (r > 0.965 && inland[k * W + i] >= 1) boxes.push(...palm(jx, h, jz, o))
          continue
        }
        const forest = h >= 5 && h < 12 ? 0.34 : h === 4 ? 0.16 : 0
        if (r < forest) boxes.push(...pine(jx, h, jz, o))
        else if (h <= 4 && r > 0.955) boxes.push(...(r > 0.975 ? olive(jx, h, jz, o) : cypress(jx, h, jz, o)))
      }

    // the salt lake by Larnaca airport, with flamingos
    const { x: lx, z: lz } = spots.lake
    boxes.push({ p: [lx, 2.04, lz], s: [4.6, 0.1, 3.2], c: '#d9f1f4', o: this.when(lx, lz) + 0.1 })
    for (let n = 0; n < 9; n++) {
      const [x, z] = [lx - 1.8 + hash(n, 1, 51) * 3.6, lz - 1.2 + hash(n, 2, 52) * 2.4]
      boxes.push({ p: [x, 2.35, z], s: [0.05, 0.5, 0.05], c: '#e98f9d', o: this.when(x, z) + 0.12 })
      boxes.push({ p: [x, 2.68, z], s: [0.34, 0.22, 0.2], c: '#ff9fb2', o: this.when(x, z) + 0.13 })
      boxes.push({ p: [x + 0.16, 2.9, z], s: [0.08, 0.34, 0.08], c: '#ff9fb2', o: this.when(x, z) + 0.14 })
    }

    const mesh = boxesMesh(boxes, build)
    mesh.frustumCulled = false
    this.group.add(mesh)
  }

  private wheel() {
    const blades: Box[] = [{ p: [0, 0, 0], s: [0.26, 0.26, 0.2], c: '#e4382b' }]
    for (let n = 0; n < 10; n++) {
      const a = (n / 10) * Math.PI * 2
      blades.push({ p: [Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0], s: [1.0, 0.3, 0.05], r: [0.35, 0, a], c: n % 2 ? '#ffffff' : '#dfe7ec' })
    }
    return boxesMesh(blades)
  }

  /** How far each patch of water is from land, for the shallows and the surf. */
  seaTexture() {
    const [w, h] = [W * 2, D * 2]
    const data = new Uint8Array(w * h)
    const { x: vx, z: vz } = spots.provider
    for (let k = 0; k < h; k++)
      for (let i = 0; i < w; i++) {
        const [fx, fz] = [Math.min(W - 1.001, i / 2), Math.min(D - 1.001, k / 2)]
        const [a, b] = [Math.floor(fx), Math.floor(fz)]
        const [u, v] = [fx - a, fz - b]
        const s = (p: number, q: number) => this.sea[Math.min(D - 1, q) * W + Math.min(W - 1, p)]
        const mixed = (s(a, b) * (1 - u) + s(a + 1, b) * u) * (1 - v) + (s(a, b + 1) * (1 - u) + s(a + 1, b + 1) * u) * v
        const islet = Math.max(0, Math.hypot(fx + X0 - vx, fz + Z0 - vz) - 6)
        data[k * w + i] = Math.min(255, Math.min(mixed, islet) * 10)
      }
    const t = new THREE.DataTexture(data, w, h, THREE.RedFormat)
    t.magFilter = THREE.LinearFilter
    t.minFilter = THREE.LinearFilter
    t.needsUpdate = true
    return { texture: t, bounds: new THREE.Vector4(X0, Z0, W, D) }
  }
}
