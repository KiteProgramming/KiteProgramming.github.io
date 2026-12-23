import * as THREE from 'three'
import { boxesMesh, type Box } from './boxes'

// The blocky Tasos who welcomes you and jumps ahead to every stop on the tour.

const skin = '#e9b48f'
const hair = '#2a1d18'
const navy = '#1d3f70'
const navyDark = '#152f56'
const cream = '#f7f3ea'
const sand = '#d3b27c'
const red = '#e4382b'

const damp = (from: number, to: number, speed: number, dt: number) => from + (to - from) * (1 - Math.exp(-speed * dt))

/** A part of the body that turns around its joint. */
function part(at: [number, number, number], boxes: Box[]) {
  const g = new THREE.Group()
  g.position.set(...at)
  if (boxes.length) g.add(boxesMesh(boxes))
  return g
}

const leg = (side: number): Box[] => [
  { p: [0, -0.4, 0], s: [0.62, 0.86, 0.68], c: sand },
  { p: [0, -0.8, 0.01], s: [0.66, 0.14, 0.72], c: '#c09c66' },
  { p: [side * 0.01, -1.02, 0.12], s: [0.68, 0.34, 1.02], c: '#ffffff', b: 0.09 },
  { p: [side * 0.01, -1.2, 0.12], s: [0.72, 0.14, 1.06], c: '#c9d8e4' },
  { p: [side * 0.345, -1.0, 0.12], s: [0.04, 0.12, 0.5], c: red },
]

const arm: Box[] = [
  { p: [0, -0.36, 0], s: [0.52, 0.98, 0.58], c: navy, b: 0.08 },
  { p: [0, -0.84, 0], s: [0.56, 0.16, 0.62], c: navyDark },
  { p: [0, -1.06, 0.02], s: [0.44, 0.38, 0.48], c: skin, b: 0.1 },
]

const torso: Box[] = [
  { p: [0, 0.68, 0], s: [1.56, 1.38, 1.0], c: navy, b: 0.1 },
  { p: [0, 0.76, 0.48], s: [0.6, 1.16, 0.1], c: cream, b: 0.02 },
  { p: [-0.36, 0.72, 0.51], s: [0.14, 1.24, 0.08], c: navyDark, r: [0, 0, 0.05] },
  { p: [0.36, 0.72, 0.51], s: [0.14, 1.24, 0.08], c: navyDark, r: [0, 0, -0.05] },
  { p: [0, 0.06, 0], s: [1.62, 0.18, 1.06], c: navyDark },
  { p: [-0.58, 0.4, 0.51], s: [0.26, 0.1, 0.05], c: '#5f7ea8' },
  { p: [0.58, 0.4, 0.51], s: [0.26, 0.1, 0.05], c: '#5f7ea8' },
  { p: [0, -0.1, 0], s: [1.42, 0.24, 0.9], c: sand },
]

const head: Box[] = [
  { p: [0, 0.86, 0], s: [1.74, 1.5, 1.52], c: skin, b: 0.17 },
  { p: [-0.92, 0.8, 0.02], s: [0.18, 0.38, 0.32], c: '#dca27c' },
  { p: [0.92, 0.8, 0.02], s: [0.18, 0.38, 0.32], c: '#dca27c' },
  { p: [0, 0.66, 0.8], s: [0.24, 0.22, 0.18], c: '#dca27c', b: 0.06 },
  { p: [-0.6, 0.52, 0.752], s: [0.24, 0.13, 0.03], c: '#ee9f86' },
  { p: [0.6, 0.52, 0.752], s: [0.24, 0.13, 0.03], c: '#ee9f86' },
  // hair: a cap, the back and sides, and a wind-blown fringe
  { p: [0, 1.6, -0.08], s: [1.88, 0.42, 1.66], c: hair, b: 0.12 },
  { p: [0, 1.05, -0.74], s: [1.86, 1.2, 0.3], c: hair, b: 0.1 },
  { p: [-0.89, 1.26, -0.24], s: [0.2, 0.66, 1.06], c: hair },
  { p: [0.89, 1.26, -0.24], s: [0.2, 0.66, 1.06], c: hair },
  { p: [-0.62, 1.66, 0.66], s: [0.56, 0.44, 0.42], c: '#35251e', r: [0, 0, 0.12], b: 0.1 },
  { p: [-0.12, 1.8, 0.66], s: [0.66, 0.56, 0.46], c: hair, r: [0.1, 0, -0.16], b: 0.12 },
  { p: [0.44, 1.86, 0.6], s: [0.66, 0.58, 0.5], c: '#35251e', r: [0.1, 0, -0.3], b: 0.12 },
  { p: [0.82, 1.72, 0.42], s: [0.42, 0.44, 0.5], c: hair, r: [0, 0, -0.42], b: 0.1 },
  { p: [0.1, 1.98, 0.08], s: [1.2, 0.3, 0.9], c: '#35251e', r: [0, 0, -0.08], b: 0.1 },
  { p: [0.2, 1.9, -0.52], s: [0.9, 0.34, 0.6], c: hair, r: [0.2, 0, -0.1], b: 0.1 },
]

const helmet: Box[] = [
  { p: [0, 1.86, -0.04], s: [2.06, 0.66, 1.86], c: '#f7b52c', b: 0.22 },
  { p: [0, 2.2, -0.04], s: [1.5, 0.3, 1.4], c: '#f7b52c', b: 0.12 },
  { p: [0, 1.58, 0.16], s: [2.2, 0.14, 2.2], c: '#ffca52', b: 0.06 },
  { p: [0, 2.26, -0.04], s: [0.34, 0.34, 1.6], c: '#ffca52', b: 0.08 },
]

const shut: Box[] = [
  { p: [0, 0, 0], s: [1.34, 0.92, 0.12], c: '#dfe7ec', b: 0.05 },
  { p: [0, 0, 0.065], s: [0.24, 0.24, 0.02], c: red, r: [0, 0, 0.785], b: 0 },
]

const open: Box[] = [
  { p: [0, 0, 0], s: [1.36, 0.1, 0.92], c: '#dfe7ec' },
  { p: [0, 0.055, 0.04], s: [1.12, 0.03, 0.5], c: '#33506f', b: 0.01 },
  { p: [0, 0.48, 0.52], s: [1.36, 0.94, 0.08], r: [0.26, 0, 0], c: '#dfe7ec' },
  { p: [0, 0.48, 0.47], s: [1.22, 0.8, 0.04], r: [0.26, 0, 0], c: '#bfeaff', e: 1.6, b: 0.01 },
]

const SCARF = 7
const PUFFS = 14

export type Pose = 'stand' | 'walk' | 'sit'
export type Prop = 'laptop' | 'helmet' | 'typing' | null

export class Figure {
  readonly group = new THREE.Group()
  readonly dust: THREE.InstancedMesh
  readonly face = new THREE.Vector3()
  pose: Pose = 'stand'
  /** how far he is above the ground, and how fast he is going */
  private y = 30
  private vy = 0
  private phase: 'gone' | 'falling' | 'here' | 'leaving' = 'gone'
  private readonly body = part([0, 1.26, 0], torso)
  private readonly head = part([0, 1.34, 0], head)
  private readonly armL = part([-0.99, 1.16, 0], arm)
  private readonly armR = part([0.99, 1.16, 0], arm)
  private readonly legL = part([-0.38, 1.26, 0], leg(-1))
  private readonly legR = part([0.38, 1.26, 0], leg(1))
  private readonly eyes: THREE.Object3D
  private readonly brows: THREE.Object3D
  private readonly mouth: THREE.Object3D
  private readonly scarf: THREE.Object3D[] = []
  private readonly props = { laptop: boxesMesh(shut), helmet: boxesMesh(helmet), typing: boxesMesh(open) }
  private readonly look = { x: 0, y: 0 }
  private readonly grains = Array.from({ length: PUFFS }, () => ({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), age: 9 }))
  private squash = 0
  private squashing = 0
  private wave = 0
  private blink = 2.5
  private talk = 0
  private no = 0
  private stride = 0

  constructor() {
    this.eyes = boxesMesh([
      { p: [-0.38, 0, 0], s: [0.21, 0.36, 0.05], c: '#22150f', b: 0.05 },
      { p: [0.38, 0, 0], s: [0.21, 0.36, 0.05], c: '#22150f', b: 0.05 },
      { p: [-0.34, 0.09, 0.03], s: [0.08, 0.1, 0.02], c: '#ffffff' },
      { p: [0.42, 0.09, 0.03], s: [0.08, 0.1, 0.02], c: '#ffffff' },
    ])
    this.eyes.position.set(0, 0.88, 0.765)
    this.brows = boxesMesh([
      { p: [-0.4, 0, 0], s: [0.44, 0.11, 0.07], c: hair, r: [0, 0, 0.02] },
      { p: [0.4, 0.03, 0], s: [0.44, 0.11, 0.07], c: hair, r: [0, 0, -0.05] },
    ])
    this.brows.position.set(0, 1.2, 0.77)
    this.mouth = boxesMesh([
      { p: [0, 0.06, 0], s: [0.7, 0.14, 0.03], c: '#7c2a26', b: 0.03 },
      { p: [0, -0.04, 0], s: [0.56, 0.14, 0.03], c: '#7c2a26', b: 0.04 },
      { p: [0, -0.13, 0], s: [0.34, 0.1, 0.03], c: '#7c2a26', b: 0.03 },
      { p: [0, 0.07, 0.014], s: [0.6, 0.1, 0.03], c: '#ffffff', b: 0.02 },
      { p: [0, -0.11, 0.014], s: [0.28, 0.08, 0.03], c: '#e4756a', b: 0.02 },
      { p: [-0.38, 0.13, 0], s: [0.09, 0.09, 0.03], c: '#c98563', b: 0.02 },
      { p: [0.38, 0.13, 0], s: [0.09, 0.09, 0.03], c: '#c98563', b: 0.02 },
    ])
    this.mouth.position.set(0, 0.38, 0.765)
    this.head.add(this.eyes, this.brows, this.mouth, this.props.helmet)

    this.props.laptop.position.set(-0.16, -1.42, 0.16)
    this.props.laptop.rotation.set(0.04, 0.2, 0.1)
    this.armL.add(this.props.laptop)
    this.props.typing.position.set(0, 0.2, 0.98)
    this.body.add(this.props.typing)

    const wrap = boxesMesh([
      { p: [0, 0, 0], s: [1.42, 0.36, 1.22], c: red, b: 0.12 },
      { p: [0, 0.03, 0], s: [1.46, 0.08, 1.26], c: '#c92c20' },
      { p: [0.5, -0.06, 0.6], s: [0.42, 0.38, 0.22], c: red, r: [0, 0, 0.2], b: 0.1 },
    ])
    wrap.position.y = 1.44
    this.body.add(this.head, this.armL, this.armR, wrap)

    let parent: THREE.Object3D = this.body
    for (let n = 0; n < SCARF; n++) {
      const joint = new THREE.Group()
      if (n === 0) joint.position.set(0.62, 1.42, 0.5)
      else joint.position.x = 0.32
      joint.add(boxesMesh([{ p: [0.16, 0, 0], s: [0.36, 0.42 - n * 0.006, 0.1], c: n === SCARF - 2 ? '#ffffff' : red, b: 0.04 }]))
      parent.add(joint)
      this.scarf.push(joint)
      parent = joint
    }

    this.group.add(this.body, this.legL, this.legR)
    this.group.visible = false
    this.group.traverse((o) => (o.frustumCulled = false))
    this.hold(null)

    this.dust = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#fff7e6', roughness: 1, transparent: true, opacity: 0.85 }), PUFFS)
    this.dust.frustumCulled = false
  }

  hold(prop: Prop) {
    for (const [name, mesh] of Object.entries(this.props)) mesh.visible = name === prop
  }

  get away() {
    return this.phase === 'gone'
  }

  get landed() {
    return this.phase === 'here'
  }

  /** Drops in from the sky. */
  arrive(calm = false) {
    this.phase = calm ? 'here' : 'falling'
    this.y = calm ? 0 : 24
    this.vy = calm ? 0 : -10
  }

  /** Jumps up and out of the picture. */
  leave(calm = false) {
    if (this.phase === 'gone' || this.phase === 'leaving') return
    this.phase = calm ? 'gone' : 'leaving'
    this.vy = 34
    this.squashing = 5
  }

  greet(seconds = 3.2) {
    this.wave = seconds
    this.talk = Math.min(2, seconds)
  }

  jump() {
    if (this.phase !== 'here' || this.y > 0) return
    this.vy = 11
    this.y = 0.001
    this.squashing = 3
    this.wave = Math.max(this.wave, 1.4)
    this.talk = 1.2
  }

  shake() {
    this.no = 1.3
  }

  private land(speed: number) {
    this.y = 0
    this.vy = 0
    this.squashing = -Math.min(13, speed * 0.42)
    if (speed < 14) return
    this.grains.forEach((g, n) => {
      const a = (n / PUFFS) * Math.PI * 2
      g.p.set(Math.cos(a) * 0.9, 0.15, Math.sin(a) * 0.9)
      g.v.set(Math.cos(a) * (3 + (n % 3)), 1.6 + (n % 4) * 0.7, Math.sin(a) * (3 + (n % 3)))
      g.age = 0
    })
  }

  /** aim: where he looks, -1 to 1. wind: how hard the scarf blows. pace: 0 standing to 1 running. */
  update(time: number, dt: number, aim: { x: number; y: number }, wind: number, pace = 0) {
    // up and down
    if (this.phase === 'leaving') {
      this.y += this.vy * dt
      if (this.y > 30) this.phase = 'gone'
    } else if (this.phase !== 'gone' && (this.y > 0 || this.vy !== 0)) {
      this.vy -= 34 * dt
      this.y += this.vy * dt
      if (this.y <= 0) {
        this.land(-this.vy)
        this.phase = 'here'
      }
    }
    this.group.visible = this.phase !== 'gone'

    // a soft body: it squashes on landing and wobbles back
    this.squashing += (-260 * this.squash - 15 * this.squashing) * dt
    this.squash = Math.max(-0.42, Math.min(0.3, this.squash + this.squashing * dt))
    this.group.userData.stretch = new THREE.Vector3(1 - this.squash * 0.5, 1 + this.squash, 1 - this.squash * 0.5)

    this.wave = Math.max(0, this.wave - dt)
    this.talk = Math.max(0, this.talk - dt)
    this.no = Math.max(0, this.no - dt)
    const sit = this.pose === 'sit'
    const airborne = Math.min(1, this.y / 1.6)
    const breath = Math.sin(time * 2.1)
    this.stride += dt * (2 + pace * 9)
    const step = Math.sin(this.stride) * pace

    this.body.position.y = (sit ? 0.2 : 1.26) + breath * 0.018 + Math.abs(step) * 0.1
    this.look.x = damp(this.look.x, aim.x, 6, dt)
    this.look.y = damp(this.look.y, aim.y, 6, dt)
    this.head.rotation.set(-this.look.y * 0.34 - 0.02, this.look.x * 0.66 + Math.sin(time * 16) * Math.min(1, this.no) * 0.34, Math.sin(time * 0.9) * 0.025 - this.look.x * 0.05)
    this.body.rotation.set(sit ? -0.02 : pace * 0.1, this.look.x * 0.16, Math.sin(time * 1.05) * 0.02)

    // one arm carries the laptop or types, the other waves
    const waving = Math.min(1, this.wave * 2.2)
    const typing = this.props.typing.visible
    const carry = this.props.laptop.visible ? 0.14 : 0
    this.armL.rotation.x = typing ? -0.72 + Math.sin(time * 13) * 0.05 : -step * 0.7 + breath * 0.03
    this.armL.rotation.z = typing ? 0.34 : -0.1 - carry - breath * 0.015 - airborne * (this.props.laptop.visible ? 0.5 : 1.9)
    const rest = typing ? -0.34 : 0.1 + breath * 0.015 + airborne * 1.9
    this.armR.rotation.z = rest * (1 - waving) + waving * (2.5 + Math.sin(time * 9.5) * 0.34)
    this.armR.rotation.x = (typing ? -0.72 - Math.sin(time * 13 + 1) * 0.05 : step * 0.7) * (1 - waving) - waving * 0.12

    // sitting: the legs hang over the edge and swing
    this.legL.rotation.x = sit ? -0.34 + Math.sin(time * 1.9) * 0.2 : step * 0.9 - airborne * 0.5
    this.legR.rotation.x = sit ? -0.34 - Math.sin(time * 1.9) * 0.2 : -step * 0.9 + airborne * 0.4
    this.legL.position.set(-0.38, sit ? 0.16 : 1.26, sit ? 0.5 : 0)
    this.legR.position.set(0.38, sit ? 0.16 : 1.26, sit ? 0.5 : 0)

    // face
    this.blink -= dt
    if (this.blink < -0.13) this.blink = 1.6 + ((time * 7.13) % 3.2)
    this.eyes.scale.y = this.blink < 0 ? 0.12 : 1
    this.eyes.position.x = this.look.x * 0.05
    this.brows.position.y = 1.2 + waving * 0.07 + airborne * 0.08
    this.mouth.scale.y = this.talk > 0 ? 0.6 + Math.abs(Math.sin(time * 12)) * 0.75 : 0.78

    const lift = -this.vy * 0.03 * airborne
    this.scarf.forEach((joint, n) => {
      const ripple = Math.sin(time * 5.2 - n * 0.95) * (0.1 + n * 0.035)
      if (n === 0) joint.rotation.set(0.1, -0.35, -0.16 + wind * 0.22 + ripple * 0.4 + lift)
      else joint.rotation.set(0, Math.sin(time * 4.1 - n * 0.8) * 0.13, ripple - 0.03 + wind * 0.02 + lift * 0.3)
    })
  }

  /** Puts him on his spot. Call after update. */
  stand(x: number, y: number, z: number, turn: number, size: number, dt: number) {
    const { stretch } = this.group.userData as { stretch: THREE.Vector3 }
    this.group.position.set(x, y + this.y * Math.max(1, size * 0.5), z)
    this.group.rotation.y = turn
    this.group.scale.copy(stretch).multiplyScalar(size)
    this.group.updateMatrixWorld(true)
    this.face.set(0, 2.1, 0).applyMatrix4(this.head.matrixWorld)

    const m = new THREE.Matrix4()
    this.dust.position.set(x, y, z)
    this.dust.scale.setScalar(size)
    this.grains.forEach((g, n) => {
      g.age += dt
      g.v.multiplyScalar(Math.exp(-4 * dt))
      g.p.addScaledVector(g.v, dt)
      const s = g.age < 0.9 ? (0.42 - (n % 3) * 0.08) * (1 - g.age / 0.9) : 0
      this.dust.setMatrixAt(n, m.makeScale(s, s, s).setPosition(g.p))
    })
    this.dust.instanceMatrix.needsUpdate = true
  }
}
