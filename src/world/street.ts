import * as THREE from 'three'
import { boxesMesh, hash, popUp, type Box, type Build } from './boxes'
import { People } from './people'
import { lamp, palm } from './props'
import { sign } from './sign'
import { spots } from './spots'

// The high street: six shops for six products. Each one carries what it does on its roof.

export const shops = ['booking', 'shop', 'landing', 'habit', 'moiva', 'mayas'] as const
export type Shop = (typeof shops)[number]

const W = 4.5

const look: Record<Shop, { name: string; wall: string; trim: string; awning: string; h: number }> = {
  booking: { name: 'NoveltyBooking', wall: '#2f9a92', trim: '#f7f3ea', awning: '#ffffff', h: 3.5 },
  shop: { name: 'NoveltyShop', wall: '#f7b52c', trim: '#ffffff', awning: '#10243e', h: 3.1 },
  landing: { name: 'NoveltyLanding', wall: '#2f74c4', trim: '#ffffff', awning: '#f7b52c', h: 3.8 },
  habit: { name: 'Habit Challenger', wall: '#f4efe4', trim: '#e4572b', awning: '#e4572b', h: 3.2 },
  moiva: { name: 'Moiva Jewellery', wall: '#c8a9e6', trim: '#ffffff', awning: '#8d62b8', h: 3.6 },
  mayas: { name: "Maya's Flavours", wall: '#d0427c', trim: '#ffe3ee', awning: '#ffd0e0', h: 3.2 },
}

function shopfront(at: number, shop: Shop, o: number): Box[] {
  const { wall, trim, awning, h } = look[shop]
  const out: Box[] = [
    { p: [at, h / 2, -1.7], s: [W - 0.12, h, 3.2], c: wall, o },
    { p: [at, h + 0.1, -1.7], s: [W + 0.06, 0.24, 3.4], c: trim, o: o + 0.08 },
    { p: [at, 0.14, -0.05], s: [W - 0.2, 0.28, 0.24], c: trim, o: o + 0.05 },
    // window and door
    { p: [at - 0.75, 1.02, -0.08], s: [2.5, 1.5, 0.12], c: '#33506f', o: o + 0.1 },
    { p: [at - 0.75, 1.02, -0.04], s: [2.3, 1.3, 0.1], c: '#ffe9b8', e: 0.9, o: o + 0.12, b: 0.02 },
    { p: [at - 0.75, 1.02, 0], s: [0.08, 1.34, 0.08], c: '#33506f', o: o + 0.13 },
    { p: [at + 1.35, 0.98, -0.08], s: [1.05, 1.9, 0.12], c: '#33506f', o: o + 0.1 },
    { p: [at + 1.35, 1.06, -0.04], s: [0.8, 1.5, 0.1], c: '#cfeaf5', e: 0.4, o: o + 0.12, b: 0.02 },
    { p: [at + 1.66, 0.95, 0.03], s: [0.07, 0.34, 0.08], c: trim, o: o + 0.14 },
    // fascia for the name
    { p: [at, 2.46, 0.02], s: [W - 0.34, 0.62, 0.16], c: trim, o: o + 0.16 },
  ]
  for (let n = 0; n < 9; n++) out.push({ p: [at - W / 2 + 0.42 + n * 0.485, 1.92, 0.42], s: [0.48, 0.09, 1.02], r: [0.42, 0, 0], c: n % 2 ? '#ffffff' : awning === '#ffffff' ? '#1f6f69' : awning, o: o + 0.18, b: 0.02 })
  return out
}

/** What stands on each roof. The same models are used for the small pictures next to the text. */
export const roof: Record<Shop, Box[]> = {
  booking: (() => {
    const out: Box[] = [
      { p: [0, 0, 0], s: [2.3, 2.1, 0.34], c: '#ffffff', b: 0.1 },
      { p: [0, 0.82, 0.03], s: [2.34, 0.5, 0.36], c: '#e4382b', b: 0.1 },
      { p: [-0.6, 1.14, 0.03], s: [0.16, 0.42, 0.2], c: '#33506f' },
      { p: [0.6, 1.14, 0.03], s: [0.16, 0.42, 0.2], c: '#33506f' },
    ]
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out.push({ p: [-0.75 + c * 0.5, 0.3 - r * 0.46, 0.2], s: [0.36, 0.32, 0.08], c: r === 1 && c === 2 ? '#2f9a92' : (r + c) % 3 ? '#dbe6ee' : '#a9dcd6', b: 0.03 })
    out.push({ p: [0.25, -0.16, 0.27], s: [0.22, 0.07, 0.05], c: '#ffffff', r: [0, 0, 0.8], b: 0.01 }, { p: [0.15, -0.2, 0.27], s: [0.13, 0.07, 0.05], c: '#ffffff', r: [0, 0, -0.8], b: 0.01 })
    return out
  })(),
  shop: [
    { p: [0, -0.15, 0], s: [1.8, 2.0, 0.95], c: '#2f74c4', b: 0.08 },
    { p: [0, 0.8, 0], s: [1.86, 0.2, 1.0], c: '#4f92de', b: 0.05 },
    { p: [-0.4, 1.18, 0.34], s: [0.13, 0.64, 0.13], c: '#f7b52c' },
    { p: [0.4, 1.18, 0.34], s: [0.13, 0.64, 0.13], c: '#f7b52c' },
    { p: [0, 1.48, 0.34], s: [0.93, 0.13, 0.13], c: '#f7b52c' },
    { p: [-0.4, 1.18, -0.34], s: [0.13, 0.64, 0.13], c: '#c98d18' },
    { p: [0.4, 1.18, -0.34], s: [0.13, 0.64, 0.13], c: '#c98d18' },
    { p: [0, 1.48, -0.34], s: [0.93, 0.13, 0.13], c: '#c98d18' },
    // the smile on the front
    { p: [0, -0.42, 0.5], s: [0.7, 0.14, 0.06], c: '#ffffff', b: 0.03 },
    { p: [-0.42, -0.31, 0.5], s: [0.14, 0.2, 0.06], c: '#ffffff', b: 0.03 },
    { p: [0.42, -0.31, 0.5], s: [0.14, 0.2, 0.06], c: '#ffffff', b: 0.03 },
    { p: [-0.26, 0.12, 0.5], s: [0.17, 0.24, 0.06], c: '#ffffff', b: 0.04 },
    { p: [0.26, 0.12, 0.5], s: [0.17, 0.24, 0.06], c: '#ffffff', b: 0.04 },
  ],
  landing: [
    { p: [0, 0, 0], s: [2.9, 2.0, 0.3], c: '#ffffff', b: 0.09 },
    { p: [0, 0.8, 0.03], s: [2.94, 0.44, 0.32], c: '#10243e', b: 0.09 },
    { p: [-1.18, 0.8, 0.2], s: [0.16, 0.16, 0.06], c: '#e4382b', b: 0.05 },
    { p: [-0.92, 0.8, 0.2], s: [0.16, 0.16, 0.06], c: '#f7b52c', b: 0.05 },
    { p: [-0.66, 0.8, 0.2], s: [0.16, 0.16, 0.06], c: '#5cb85a', b: 0.05 },
    { p: [-0.62, 0.22, 0.18], s: [1.3, 0.24, 0.08], c: '#2f74c4', b: 0.02 },
    { p: [-0.74, -0.08, 0.18], s: [1.06, 0.12, 0.06], c: '#c3d3df', b: 0.02 },
    { p: [-0.84, -0.3, 0.18], s: [0.86, 0.12, 0.06], c: '#c3d3df', b: 0.02 },
    { p: [-0.98, -0.62, 0.2], s: [0.58, 0.28, 0.1], c: '#f7b52c', b: 0.04 },
    { p: [0.78, -0.14, 0.18], s: [1.0, 1.1, 0.08], c: '#a9d3e6', b: 0.04 },
    { p: [0.62, -0.42, 0.24], s: [0.5, 0.5, 0.06], c: '#3f8559', r: [0, 0, 0.785], b: 0.02 },
    { p: [1.02, 0.16, 0.24], s: [0.24, 0.24, 0.06], c: '#f7b52c', b: 0.06 },
  ],
  habit: [
    { p: [0, -0.72, 0], s: [1.5, 0.6, 0.8], c: '#e4382b', b: 0.12 },
    { p: [0, -0.22, 0], s: [1.8, 0.6, 0.86], c: '#ee5a26', b: 0.12 },
    { p: [-0.08, 0.3, 0], s: [1.5, 0.6, 0.8], c: '#f5802a', b: 0.12 },
    { p: [0.16, 0.8, 0], s: [0.96, 0.6, 0.66], c: '#f9a02c', b: 0.12 },
    { p: [0.06, 1.24, 0], s: [0.5, 0.5, 0.46], c: '#fcc23a', b: 0.1 },
    { p: [-0.68, 0.78, 0], s: [0.36, 0.44, 0.36], c: '#f9a02c', b: 0.08 },
    { p: [0, -0.52, 0.34], s: [0.9, 0.64, 0.3], c: '#ffd75e', b: 0.1, e: 0.8 },
    { p: [0.04, -0.04, 0.34], s: [0.56, 0.5, 0.28], c: '#fff0b0', b: 0.1, e: 0.8 },
  ],
  moiva: (() => {
    const out: Box[] = []
    for (let n = 0; n < 16; n++) {
      const a = (n / 16) * Math.PI * 2
      out.push({ p: [Math.cos(a) * 0.86, -0.3 + Math.sin(a) * 0.86, 0], s: [0.24, 0.38, 0.3], r: [0, 0, a], c: n % 2 ? '#f2c14b' : '#ffd878', b: 0.06 })
    }
    out.push(
      { p: [0, 0.72, 0], s: [0.7, 0.24, 0.5], c: '#f2c14b' },
      { p: [0, 1.12, 0], s: [0.72, 0.72, 0.72], r: [0.6, 0.785, 0], c: '#8fe6f4', b: 0.14, e: 0.5 },
      { p: [0, 1.3, 0], s: [0.5, 0.5, 0.5], r: [0.3, 0.2, 0.785], c: '#d6fbff', b: 0.1, e: 0.5 },
    )
    return out
  })(),
  mayas: (() => {
    const out: Box[] = [
      { p: [0, -0.7, 0], s: [2.2, 0.5, 1.5], c: '#e2ad66', b: 0.12 },
      { p: [0, -0.4, 0], s: [2.0, 0.24, 1.3], c: '#fff3e0', b: 0.08 },
    ]
    for (let y = 0; y < 4; y++) for (let n = 0; n < 4 - (y > 2 ? 2 : y > 0 ? 1 : 0); n++) for (const z of y > 2 ? [0] : [-0.26, 0.26]) {
      const count = 4 - (y > 2 ? 2 : y > 0 ? 1 : 0)
      out.push({ p: [(n - (count - 1) / 2) * 0.42, -0.06 + y * 0.36, z], s: [0.44, 0.42, 0.5], c: (n + y) % 2 ? '#c8265c' : '#e0457a', b: 0.14 })
    }
    out.push(
      { p: [-0.2, 1.36, 0], s: [0.6, 0.14, 0.4], r: [0, 0, 0.4], c: '#5cb85a', b: 0.05 },
      { p: [0.26, 1.36, 0], s: [0.6, 0.14, 0.4], r: [0, 0, -0.4], c: '#6cc766', b: 0.05 },
    )
    return out
  })(),
}

export class Street {
  readonly group = new THREE.Group()
  readonly build: Build = { value: 0 }
  private readonly icons = {} as Record<Shop, THREE.Object3D>
  private readonly bounce = Object.fromEntries(shops.map((s) => [s, 0])) as Record<Shop, number>
  private readonly pole: THREE.Object3D
  private readonly boards: THREE.Object3D[] = []
  private readonly walkers: People
  private lit: Shop | null = null

  constructor() {
    const { x, z } = spots.street
    this.group.position.set(x, 1, z - 1.2)
    const boxes: Box[] = []
    // paving, kerb and road
    for (let n = 0; n < 31; n++)
      for (let row = 0; row < 3; row++) boxes.push({ p: [-15 + n, 0.06, 0.62 + row], s: [0.98, 0.18, 0.98], c: (n + row) % 2 ? '#f3ead9' : '#e8dcc6', o: n * 0.01, b: 0.02 })
    for (let n = 0; n < 31; n++) boxes.push({ p: [-15 + n, 0.04, 4.2], s: [0.98, 0.14, 1.9], c: n % 4 < 2 ? '#6f8296' : '#76899d', o: 0.05 + n * 0.01, b: 0.01 })
    for (let n = 0; n < 10; n++) boxes.push({ p: [-13.8 + n * 3.05, 0.12, 4.2], s: [1.4, 0.02, 0.12], c: '#ffffff', o: 0.3, b: 0 })
    shops.forEach((shop, n) => {
      const at = (n - 2.5) * W
      boxes.push(...shopfront(at, shop, 0.1 + n * 0.09))
      const { name, h, trim } = look[shop]
      const board = sign(name, W - 0.44, 0.52, shop === 'habit' ? '#ffffff' : '#10243e', trim, 0.6)
      board.position.set(at, 2.46, 0.112)
      this.boards.push(board)
      this.group.add(board)
      const icon = boxesMesh(roof[shop], this.build)
      icon.position.set(at, h + 1.55, -1.3)
      this.icons[shop] = icon
      this.group.add(icon)
    })
    boxes.push(...palm(-W * 3 - 0.9, 0.1, 1.4, 0.5, 3.6), ...palm(W * 3 + 0.5, 0.1, 1.2, 0.8, 3.4))
    for (let n = 0; n < 3; n++) boxes.push(...lamp((n - 1) * W * 2, 0.1, 3, 0.5))
    // the quay wall that holds the road above the water
    boxes.push({ p: [0, -0.75, 2.6], s: [30.6, 1.5, 5.2], c: '#d9c9a8', o: 0.02 })
    // tables, a bench and a scooter
    for (const at of [W * 2.5 - 1.2, W * 2.5 + 1]) {
      boxes.push({ p: [at, 0.55, 1.5], s: [0.8, 0.09, 0.8], c: '#ffffff', o: 0.7 }, { p: [at, 0.32, 1.5], s: [0.12, 0.5, 0.12], c: '#33506f', o: 0.68 })
      boxes.push({ p: [at, 1.5, 1.5], s: [1.7, 0.12, 1.7], c: '#d0427c', o: 0.75 }, { p: [at, 1, 1.5], s: [0.08, 1, 0.08], c: '#f7f3ea', o: 0.72 })
    }
    boxes.push({ p: [-1.4, 0.44, 2.2], s: [1.9, 0.1, 0.5], c: '#c98d5a', o: 0.7 }, { p: [-1.4, 0.78, 1.98], s: [1.9, 0.36, 0.08], c: '#c98d5a', o: 0.72 })
    this.group.add(boxesMesh(boxes, this.build))

    // the barber's pole
    const stripes: Box[] = []
    for (let n = 0; n < 7; n++) stripes.push({ p: [0, n * 0.17, 0], s: [0.24, 0.17, 0.24], r: [0, n * 0.4, 0], c: ['#e4382b', '#ffffff', '#1f5fa8'][n % 3], b: 0.02 })
    this.pole = boxesMesh(stripes, this.build)
    this.pole.position.set(-2.5 * W + 2.12, 1.1, 0.26)
    this.group.add(this.pole)

    const shirts = ['#1f5fa8', '#e4382b', '#ffffff', '#f7b52c', '#3f8559', '#8d62b8', '#ff8f7a', '#7fb8d8']
    this.walkers = new People(shirts.map((shirt, n) => ({ shirt, shorts: n % 2 ? '#33506f' : '#c9a673', size: 1.02 + hash(n, 3, 91) * 0.16 })))
    this.group.add(this.walkers.group)
  }

  light(shop: Shop | null) {
    this.lit = shop
  }

  /** Where the lit shop has its door, in the world. */
  get door() {
    return this.lit === null ? null : this.group.position.x + (shops.indexOf(this.lit) - 2.5) * W + 0.9
  }

  update(t: number, dt: number) {
    shops.forEach((shop, n) => {
      popUp(this.boards[n], this.build, 0.42 + n * 0.066)
      const on = this.lit === shop ? 1 : 0
      this.bounce[shop] += (on - this.bounce[shop]) * (1 - Math.exp(-9 * dt))
      const b = this.bounce[shop]
      const icon = this.icons[shop]
      icon.position.y = look[shop].h + 1.6 + Math.sin(t * 1.4 + n * 0.9) * 0.12 + b * 0.8 + on * Math.abs(Math.sin(t * 5)) * 0.25
      icon.rotation.y = shop === 'moiva' ? t * 0.9 : Math.sin(t * 0.8 + n * 1.3) * 0.32
      icon.scale.setScalar(1 + b * 0.32)
    })
    this.pole.rotation.y = -t * 2.2
    for (let n = 0; n < 8; n++) {
      const speed = 0.75 + hash(n, 5, 92) * 0.5
      const span = 13.8
      const s = (t * speed + hash(n, 6, 93) * 60) % (span * 4)
      const back = s > span * 2
      const x = back ? span * 3 - s : s - span
      this.walkers.place(n, x, 0.15, 1.15 + (n % 4) * 0.42 + (back ? 0.2 : 0), back ? -1.57 : 1.57, t * speed * 6 + n, 0.62)
    }
    this.walkers.done()
    this.walkers.group.visible = this.build.value > 0.6
  }
}
