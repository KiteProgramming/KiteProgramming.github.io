import * as THREE from 'three'
import { boxesMesh, hash, popUp, type Box, type Build } from './boxes'
import { cypress, lamp, olive } from './props'
import { sign } from './sign'
import { spots } from './spots'

// The payments bridge. Every cart is one message from the card provider to the shop, carrying one coin.
// The page tells it what goes wrong, and it plays that out.

const { provider, shop } = spots
const far = Math.hypot(shop.x - provider.x, shop.z - provider.z)
const way = { x: (shop.x - provider.x) / far, z: (shop.z - provider.z) / far }
/** from the last step of the provider to the door of the shop */
const span = far - 6.5
const DECK = 1.5

export type Load = 'coin' | 'fake'
export type Ending = 'in' | 'refused' | 'lost' | 'turned back'

interface Cart {
  mesh: THREE.Group
  coin: THREE.Object3D
  s: number
  y: number
  spin: number
  busy: boolean
}

const wait = (seconds: number) => new Promise<void>((done) => setTimeout(done, seconds * 1000))

export class Bridge {
  readonly group = new THREE.Group()
  readonly build: Build = { value: 0 }
  private readonly carts: Cart[] = []
  private readonly arm: THREE.Object3D
  private readonly slab: THREE.Object3D
  private readonly boat: THREE.Group
  private readonly boatCoin: THREE.Object3D
  private readonly stack: THREE.Object3D[] = []
  private readonly windows: THREE.Mesh
  private readonly phone: THREE.Mesh
  private readonly splash: THREE.InstancedMesh
  private readonly signs: THREE.Object3D[]
  private drops = Array.from({ length: 18 }, () => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3() }))
  private armGoal = 0
  private slabGoal = 0
  private boatAt = -1
  private boatWay = 0
  private coins = 0
  private open = true

  constructor() {
    this.group.position.set(provider.x + way.x * 3.4, 2, provider.z + way.z * 3.4)
    this.group.rotation.y = -Math.atan2(way.z, way.x)
    this.group.add(boxesMesh(this.masonry(), this.build))

    const bankSign = sign('Card provider', 3.2, 0.5, '#10243e', '#ffffff')
    bankSign.position.set(-3.4, 4.02, 1.98)
    const shopSign = sign('Your shop', 2.9, 0.5, '#ffffff', '#1f5fa8')
    shopSign.position.set(span + 3.1, 3.0, 2.03)
    this.group.add(bankSign, shopSign)
    this.signs = [bankSign, shopSign]

    this.windows = boxesMesh([
      { p: [span + 2.2, 1.35, 1.96], s: [0.9, 0.9, 0.1], c: '#ffe2a0', e: 1.2 },
      { p: [span + 4.0, 1.35, 1.96], s: [0.9, 0.9, 0.1], c: '#ffe2a0', e: 1.2 },
    ], { value: 1 }, true)
    this.group.add(this.windows)
    this.phone = boxesMesh([{ p: [0.6, 1.0, 3.32], s: [0.62, 1.0, 0.05], c: '#8fe6f4', e: 1.2, b: 0.03 }], { value: 1 }, true)
    this.group.add(this.phone)

    // the barrier in front of the shop
    this.arm = new THREE.Group()
    const bars: Box[] = []
    for (let n = 0; n < 6; n++) bars.push({ p: [0, 0, 0.2 + n * 0.34], s: [0.13, 0.17, 0.34], c: n % 2 ? '#ffffff' : '#e4382b', b: 0.02 })
    this.arm.add(boxesMesh(bars))
    this.arm.position.set(span - 0.6, DECK + 0.85, -1.05)
    this.group.add(this.arm)

    // the piece of deck that gives way
    this.slab = boxesMesh([{ p: [0, 0, 0], s: [1.9, 0.3, 2.1], c: '#efe4cd' }])
    this.slab.position.set(span * 0.52, DECK - 0.15, 0)
    this.group.add(this.slab)

    for (let n = 0; n < 3; n++) this.carts.push(this.cart())
    this.boat = new THREE.Group()
    this.boat.add(boxesMesh([
      { p: [0, 0, 0], s: [1.9, 0.42, 1.0], c: '#ffffff', b: 0.12 },
      { p: [0, 0.2, 0], s: [1.6, 0.12, 0.74], c: '#c98d5a' },
      { p: [1.0, 0.05, 0], s: [0.4, 0.34, 0.66], c: '#ffffff', b: 0.12 },
      { p: [-0.62, 0.62, 0], s: [0.52, 0.74, 0.66], c: '#e4382b' },
      { p: [-0.62, 1.2, 0], s: [0.08, 0.6, 0.08], c: '#33506f' },
    ]))
    this.boatCoin = coin()
    this.boatCoin.position.set(0.32, 0.72, 0)
    this.boat.add(this.boatCoin)
    this.group.add(this.boat)

    for (let n = 0; n < 24; n++) {
      const c = boxesMesh([{ p: [0, 0, 0], s: [0.62, 0.17, 0.62], c: n % 2 ? '#f7b52c' : '#ffcf5e', b: 0.05, e: 0.25 }])
      c.position.set(span + 1.0 + (n % 3) * 0.72, 0.16, 3.0 + Math.floor((n % 6) / 3) * 0.72)
      c.visible = false
      this.stack.push(c)
      this.group.add(c)
    }
    this.splash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }), 18)
    this.splash.frustumCulled = false
    this.group.add(this.splash)
  }

  private masonry(): Box[] {
    const out: Box[] = []
    const stone = ['#efe4cd', '#e6d9bf', '#f5ecd9']
    const n = Math.round(span / 1.0)
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * span
      const gap = Math.abs(x - span * 0.52) < 1
      if (!gap) out.push({ p: [x, DECK - 0.15, 0], s: [span / n - 0.02, 0.3, 2.1], c: stone[i % 3], o: 0.2 + (i / n) * 0.6 })
      if (!gap) for (const z of [-1.12, 1.12]) out.push({ p: [x, DECK + 0.12, z], s: [span / n - 0.1, 0.36, 0.2], c: i % 2 ? '#ffffff' : '#f3ead9', o: 0.3 + (i / n) * 0.6 })
    }
    for (let i = 0; i <= 5; i++) {
      const x = 0.6 + (i / 5) * (span - 1.2)
      out.push({ p: [x, -0.5, 0], s: [0.9, 3.6, 1.7], c: '#d9c9a8', o: 0.12 + i * 0.1 })
      out.push({ p: [x, DECK - 0.45, 0], s: [1.7, 0.34, 1.9], c: '#e6d9bf', o: 0.16 + i * 0.1 })
      out.push({ p: [x, -1.36, 0], s: [1.3, 0.5, 2.2], c: '#c5b48f', o: 0.1 + i * 0.1 })
    }
    // the bank: steps, columns and a roof
    const bx = -3.4
    out.push({ p: [bx, 0.24, 0], s: [5.4, 0.5, 4.6], c: '#ffffff', o: 0.05 }, { p: [bx, 0.6, -0.1], s: [4.9, 0.4, 4.1], c: '#f5ecd9', o: 0.08 })
    out.push({ p: [bx, 2.1, -0.5], s: [4.2, 2.8, 2.8], c: '#e6d9bf', o: 0.12 })
    for (let i = 0; i < 5; i++) out.push({ p: [bx - 1.9 + i * 0.95, 2.1, 1.5], s: [0.42, 2.7, 0.42], c: '#ffffff', o: 0.18 + i * 0.02, b: 0.1 })
    out.push({ p: [bx, 4.0, 0], s: [4.9, 0.72, 3.9], c: '#ffffff', o: 0.3 })
    out.push({ p: [bx, 4.5, 0], s: [4.0, 0.36, 3.6], c: '#f5ecd9', o: 0.33 }, { p: [bx, 4.84, 0], s: [2.7, 0.36, 3.4], c: '#ffffff', o: 0.35 }, { p: [bx, 5.16, 0], s: [1.3, 0.32, 3.2], c: '#f5ecd9', o: 0.37 })
    // ramps onto the deck
    for (const [x, s] of [[-0.45, 1], [span + 0.45, -1]] as const) out.push({ p: [x, DECK / 2 - 0.1, 0], s: [1.1, DECK + 0.15, 2.1], c: '#e6d9bf', o: s > 0 ? 0.2 : 0.8 })
    // the shop
    const sx = span + 3.1
    out.push({ p: [sx, 1.5, 0.3], s: [4.2, 3, 3.2], c: '#ffffff', o: 0.7 }, { p: [sx, 3.05, 0.3], s: [4.5, 0.6, 3.5], c: '#1f5fa8', o: 0.76 })
    out.push({ p: [sx, 0.95, 1.92], s: [0.7, 1.7, 0.14], c: '#1f5fa8', o: 0.8 })
    for (let i = 0; i < 9; i++) out.push({ p: [sx - 1.94 + i * 0.485, 2.36, 2.3], s: [0.48, 0.08, 0.86], r: [0.4, 0, 0], c: i % 2 ? '#ffffff' : '#e4382b', o: 0.82, b: 0.02 })
    out.push({ p: [span + 1.72, 0.05, 3.35], s: [2.5, 0.14, 1.8], c: '#10243e', o: 0.84 })
    // gate posts, the customer and their phone
    for (const z of [-1.2, 1.2]) out.push({ p: [span - 0.6, DECK + 0.55, z], s: [0.3, 1.1, 0.3], c: '#10243e', o: 0.7 })
    out.push({ p: [0.6, 1.0, 3.26], s: [0.78, 1.2, 0.12], c: '#10243e', o: 0.3, b: 0.06 }, { p: [0.6, 0.3, 3.2], s: [0.34, 0.5, 0.2], c: '#33506f', o: 0.28 })
    out.push(...lamp(-0.6, 0, 2.2, 0.3), ...lamp(span + 0.2, 0, -2.4, 0.8), ...cypress(-6.8, 0, 1, 0.1), ...cypress(-6.8, 0, -1.4, 0.1), ...olive(span + 3.4, 0, -3, 0.85))
    return out
  }

  private cart(): Cart {
    const mesh = new THREE.Group()
    mesh.add(boxesMesh([
      { p: [0, 0.42, 0], s: [1.15, 0.34, 0.95], c: '#33506f', b: 0.06 },
      { p: [0, 0.62, 0.46], s: [1.15, 0.22, 0.08], c: '#4b6b8c' },
      { p: [0, 0.62, -0.46], s: [1.15, 0.22, 0.08], c: '#4b6b8c' },
      ...[-0.36, 0.36].flatMap((x) => [-0.5, 0.5].map((z): Box => ({ p: [x, 0.2, z], s: [0.36, 0.36, 0.12], c: '#10243e', b: 0.1 }))),
    ]))
    const c = coin()
    c.position.y = 1.16
    mesh.add(c)
    mesh.visible = false
    this.group.add(mesh)
    return { mesh, coin: c, s: 0, y: 0, spin: 0, busy: false }
  }

  /** Sends one cart over the bridge and waits until it has arrived, been refused or been lost. */
  async send(load: Load, ending: Ending, onGate?: () => void) {
    const cart = this.carts.find((c) => !c.busy) ?? this.carts[0]
    cart.busy = true
    cart.y = cart.spin = 0
    cart.mesh.visible = cart.coin.visible = true
    cart.mesh.rotation.set(0, 0, 0)
    tintCoin(cart.coin, load === 'fake')
    const half = ending === 'lost'
    if (half) this.slabGoal = 1
    await this.tween(half ? 1.3 : 2.1, (k) => (cart.s = span * (half ? 0.5 * k : 0.92 * k)), (k) => k)
    if (half) {
      await this.tween(0.75, (k) => {
        cart.s = span * (0.5 + 0.03 * k)
        cart.y = -5.2 * k * k
        cart.mesh.rotation.z = -1.5 * k
      })
      this.burst(cart.s)
      cart.mesh.visible = false
      this.slabGoal = 0
    } else {
      onGate?.()
      if (ending === 'in') {
        this.armGoal = 1
        await wait(0.35)
        await this.tween(0.7, (k) => (cart.s = span * (0.92 + 0.1 * k)))
        this.add()
        cart.mesh.visible = false
        this.armGoal = 0
      } else if (ending === 'turned back') {
        await wait(0.55)
        await this.tween(1.2, (k) => (cart.s = span * (0.92 - 0.75 * k)))
        cart.mesh.visible = false
      } else {
        await this.tween(0.5, (k) => (cart.mesh.rotation.y = Math.sin(k * 24) * 0.14))
        await this.tween(0.8, (k) => {
          cart.y = Math.sin(k * Math.PI * 0.8) * 2.2 - 6 * k * k
          cart.mesh.position.z = -k * 4
          cart.mesh.rotation.x = -k * 5
        })
        this.burst(cart.s, -4)
        cart.mesh.visible = false
        cart.mesh.position.z = 0
      }
    }
    cart.busy = false
  }

  /** The shop asks the provider what it missed, and a boat brings it back. */
  async fetch(found: boolean) {
    this.boatCoin.visible = false
    this.boatWay = 1
    await this.tween(1.7, (k) => (this.boatAt = 1 - k))
    this.boatCoin.visible = found
    await wait(0.3)
    this.boatWay = -1
    await this.tween(1.7, (k) => (this.boatAt = k))
    if (found) this.add()
    this.boatAt = -1
  }

  /** The shop goes dark, as it does when a server restarts. */
  power(on: boolean) {
    this.open = on
  }

  browser(on: boolean) {
    ;(this.phone.material as THREE.MeshStandardMaterial).color.set(on ? '#ffffff' : '#1c2c40')
  }

  set(count: number) {
    this.coins = count
  }

  private add() {
    this.coins++
  }

  private burst(s: number, z = 0) {
    this.drops.forEach((d, n) => {
      d.p.set(s, -1.3, z)
      d.v.set((hash(n, 1, 95) - 0.5) * 5, 3.5 + hash(n, 2, 96) * 4, (hash(n, 3, 97) - 0.5) * 5)
    })
  }

  private readonly running = new Set<(dt: number) => void>()

  private tween(seconds: number, run: (k: number) => void, curve = (k: number) => k * k * (3 - 2 * k)) {
    return new Promise<void>((done) => {
      let t = 0
      const step = (dt: number) => {
        t = Math.min(1, t + dt / seconds)
        run(curve(t))
        if (t === 1) {
          this.running.delete(step)
          done()
        }
      }
      this.running.add(step)
    })
  }

  update(t: number, dt: number) {
    for (const step of [...this.running]) step(dt)
    this.signs.forEach((sign, n) => popUp(sign, this.build, 0.5 + n * 0.34))
    const follow = (o: number, goal: number, speed: number) => o + (goal - o) * (1 - Math.exp(-speed * dt))
    this.arm.rotation.x = follow(this.arm.rotation.x, -this.armGoal * 1.35, 10)
    this.slab.rotation.z = follow(this.slab.rotation.z, -this.slabGoal * 1.25, 12)
    this.slab.position.y = follow(this.slab.position.y, DECK - 0.15 - this.slabGoal * 0.8, 12)
    for (const c of this.carts) {
      c.mesh.position.x = c.s
      c.mesh.position.y = DECK + c.y
      c.coin.rotation.y = t * 2.4
    }
    this.boat.visible = this.boatAt >= 0
    if (this.boat.visible) {
      this.boat.position.set(1.6 + this.boatAt * (span - 2.6), -1.25 + Math.sin(t * 3) * 0.08, 3.4)
      this.boat.rotation.set(Math.sin(t * 2.2) * 0.06, this.boatWay > 0 ? Math.PI : 0, Math.sin(t * 2.7) * 0.05)
      this.boatCoin.rotation.y = t * 2
    }
    this.stack.forEach((c, n) => {
      const on = n < this.coins
      if (on && !c.visible) c.position.y = 3.4
      c.visible = on && this.build.value > 0.9
      c.position.y = follow(c.position.y, 0.2 + Math.floor(n / 6) * 0.18, 9)
    })
    const lamp = this.windows.material as THREE.MeshStandardMaterial
    lamp.color.setScalar(follow(lamp.color.r, this.open ? 1 : 0.12, 8))
    this.windows.visible = this.phone.visible = this.build.value > 0.95
    this.slab.visible = this.arm.visible = this.build.value > 0.8
    const m = new THREE.Matrix4()
    this.drops.forEach((d, n) => {
      d.v.y -= 14 * dt
      d.p.addScaledVector(d.v, dt)
      const s = d.p.y > -1.6 ? 1 : 0
      this.splash.setMatrixAt(n, m.makeScale(s, s, s).setPosition(d.p))
    })
    this.splash.instanceMatrix.needsUpdate = true
  }
}

function coin() {
  return boxesMesh([
    { p: [0, 0, 0], s: [0.84, 0.84, 0.2], c: '#f7b52c', b: 0.1, e: 0.35 },
    { p: [0, 0, 0], s: [0.5, 0.5, 0.26], c: '#ffd878', b: 0.06, e: 0.35 },
  ], { value: 1 }, true)
}

function tintCoin(o: THREE.Object3D, fake: boolean) {
  ;((o as THREE.Mesh).material as THREE.MeshStandardMaterial).color.set(fake ? '#8b6fd0' : '#ffffff')
}
