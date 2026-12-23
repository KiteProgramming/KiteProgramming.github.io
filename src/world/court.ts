import * as THREE from 'three'
import { picture } from '../lib/picture'
import { blockMaterial, boxesMesh, hash, popUp, type Box, type Build } from './boxes'
import { People } from './people'
import { board } from './screen'
import { spots } from './spots'

// Padel Club League: a glass court with a rally that never quite ends.

const L = 7
const D = 3.6
const TOP = 0.14

export class Court {
  readonly group = new THREE.Group()
  readonly build: Build = { value: 0 }
  private readonly picture: THREE.Object3D
  private readonly people = new People([
    { shirt: '#ffffff', shorts: '#10243e', racket: true },
    { shirt: '#f7b52c', shorts: '#10243e', racket: true },
    { shirt: '#e4382b', shorts: '#ffffff', racket: true },
    { shirt: '#ff8f7a', shorts: '#ffffff', racket: true },
  ])
  private readonly at = [
    { x: -4.6, z: -1.7, stride: 0, pace: 0, swing: 0 },
    { x: -4.6, z: 1.7, stride: 1, pace: 0, swing: 0 },
    { x: 4.6, z: -1.7, stride: 2, pace: 0, swing: 0 },
    { x: 4.6, z: 1.7, stride: 3, pace: 0, swing: 0 },
  ]
  private readonly ball: THREE.Mesh
  private readonly path = [new THREE.Vector3(-4.6, 1, 1.7), new THREE.Vector3(3, 0.2, 0), new THREE.Vector3(5, 1, 1)]
  private leg = 0
  private along = 0
  private hitter = 2
  private n = 0

  constructor() {
    const { x, z } = spots.court
    this.group.position.set(x, 2, z + 0.6)
    this.group.add(boxesMesh(this.ground(), this.build))

    const glass = blockMaterial(this.build, 'merged', { transparent: true, opacity: 0.26, roughness: 0.1, depthWrite: false })
    const panes: Box[] = []
    for (const s of [-1, 1]) {
      for (let n = 0; n < 3; n++) panes.push({ p: [s * (L + 0.12), 1.5, (n - 1) * 2.44], s: [0.08, 2.9, 2.36], c: '#d8f3fb', o: 0.6 + n * 0.05, b: 0.02 })
      for (const side of [-1, 1]) for (let n = 0; n < 2; n++) panes.push({ p: [s * (L - 0.9 - n * 1.9), n ? 1.05 : 1.5, side * (D + 0.12)], s: [1.8, n ? 2 : 2.9, 0.08], c: '#d8f3fb', o: 0.7 + n * 0.05, b: 0.02 })
    }
    const walls = boxesMesh(panes, this.build)
    walls.material = glass.material
    walls.castShadow = false
    walls.renderOrder = 2
    this.group.add(walls)

    const screen = board(picture('padel'), 8.8, 0.625, 4.1, this.build)
    screen.group.position.set(-0.6, 0, -D - 3)
    screen.group.rotation.set(-0.05, 0.14, 0)
    this.group.add(screen.group)
    this.picture = screen.face

    this.ball = boxesMesh([{ p: [0, 0, 0], s: [0.26, 0.26, 0.26], c: '#e3f24a', b: 0.08, e: 0.6 }])
    this.group.add(this.people.group, this.ball)
  }

  private ground(): Box[] {
    const out: Box[] = [
      { p: [0, 0.02, 0], s: [L * 2 + 2.2, 0.14, D * 2 + 2.2], c: '#174a86', b: 0.03 },
      { p: [0, 0.07, 0], s: [L * 2, TOP, D * 2], c: '#2f7be0', b: 0.02, o: 0.1 },
    ]
    const line = (x: number, z: number, w: number, d: number) => out.push({ p: [x, TOP + 0.01, z], s: [w, 0.04, d], c: '#ffffff', b: 0.01, o: 0.3 })
    line(-4.4, 0, 0.1, D * 2)
    line(4.4, 0, 0.1, D * 2)
    line(0, 0, 8.8, 0.1)
    // net
    for (const z of [-D - 0.05, D + 0.05]) out.push({ p: [0, 0.6, z], s: [0.16, 1.1, 0.16], c: '#10243e', o: 0.4 })
    out.push({ p: [0, 1.02, 0], s: [0.09, 0.12, D * 2], c: '#ffffff', o: 0.45, b: 0.02 })
    for (let n = 0; n <= 24; n++) out.push({ p: [0, 0.58, -D + (n / 24) * D * 2], s: [0.03, 0.8, 0.03], c: '#cfe0ec', o: 0.45, b: 0 })
    for (let n = 0; n < 4; n++) out.push({ p: [0, 0.28 + n * 0.2, 0], s: [0.03, 0.03, D * 2], c: '#cfe0ec', o: 0.45, b: 0 })
    // frame: posts at every pane, mesh in the middle of each side
    for (const s of [-1, 1]) {
      for (let n = 0; n < 4; n++) out.push({ p: [s * (L + 0.12), 1.52, -3.66 + n * 2.44], s: [0.14, 3, 0.14], c: '#10243e', o: 0.5 })
      out.push({ p: [s * (L + 0.12), 3.02, 0], s: [0.12, 0.1, D * 2 + 0.3], c: '#10243e', o: 0.6 })
      for (const side of [-1, 1]) {
        out.push({ p: [s * (L - 1.85), 1.5, side * (D + 0.12)], s: [0.12, 2.95, 0.12], c: '#10243e', o: 0.5 })
        out.push({ p: [s * (L - 3.75), 1.05, side * (D + 0.12)], s: [0.12, 2.05, 0.12], c: '#10243e', o: 0.5 })
        for (let n = 0; n < 5; n++) out.push({ p: [s * (1.0 + n * 0.5), 1.05, side * (D + 0.12)], s: [0.04, 2, 0.04], c: '#33506f', o: 0.55, b: 0 })
        out.push({ p: [s * 2.05, 2.05, side * (D + 0.12)], s: [2.4, 0.08, 0.08], c: '#10243e', o: 0.6 })
        // lamps
        out.push({ p: [s * (L - 0.1), 2.6, side * (D + 0.55)], s: [0.16, 5.2, 0.16], c: '#33506f', o: 0.4 })
        out.push({ p: [s * (L - 0.1), 5.2, side * (D + 0.25)], s: [1.1, 0.2, 0.5], r: [side * 0.35, 0, 0], c: '#fff4d2', e: 1.6, o: 0.6 })
      }
    }
    // the umpire's chair
    const c = -D - 1.05
    for (const x of [-0.5, 0.5]) for (const z of [-0.45, 0.45]) out.push({ p: [x * 1.12, 0.95, c + z * 1.1], s: [0.12, 1.94, 0.12], r: [z * 0.16, 0, -x * 0.14], c: '#ffffff', o: 0.5 })
    for (let n = 0; n < 3; n++) out.push({ p: [0, 0.5 + n * 0.5, c + 0.54 - n * 0.02], s: [1.08, 0.08, 0.1], c: '#c98d5a', o: 0.55 })
    out.push({ p: [0, 1.96, c], s: [1.3, 0.12, 1.06], c: '#c98d5a', o: 0.6 }, { p: [0, 2.44, c - 0.5], s: [1.3, 0.86, 0.1], c: '#e4382b', o: 0.62 })
    // bench and bags
    out.push({ p: [-3, 0.42, D + 1.5], s: [2.6, 0.14, 0.6], c: '#c98d5a', o: 0.7 })
    for (const x of [-4, -2]) out.push({ p: [x, 0.22, D + 1.5], s: [0.14, 0.36, 0.5], c: '#33506f', o: 0.7 })
    out.push({ p: [-2.5, 0.72, D + 1.5], s: [0.8, 0.46, 0.4], c: '#e4382b', o: 0.75, b: 0.1 })
    out.push({ p: [-3.5, 0.66, D + 1.5], s: [0.3, 0.36, 0.3], c: '#bfe6f2', o: 0.75 })
    return out
  }

  /** where the ball is, from -1 on the left to 1 on the right */
  get play() {
    return this.ball.position.x / L
  }

  private rnd() {
    return hash(++this.n, 11, 81)
  }

  private serve() {
    // the shot just hit goes over the net, bounces, sometimes comes off the back glass, and is hit again
    const from = this.at[this.hitter]
    const s = from.x < 0 ? 1 : -1
    const next = (s > 0 ? 2 : 0) + (this.rnd() > 0.5 ? 1 : 0)
    const deep = this.rnd()
    const z = (next % 2 ? 1 : -1) * (0.5 + this.rnd() * 2.2)
    const bounce = new THREE.Vector3(s * (2.6 + deep * 2.6), TOP + 0.13, z)
    const wall = deep > 0.62
    const hit = new THREE.Vector3(wall ? s * (4 + this.rnd()) : s * (4.6 + deep * 1.2), 0.95, z + (this.rnd() - 0.5))
    this.path.length = 0
    this.path.push(this.ball.position.clone(), bounce)
    if (wall) this.path.push(new THREE.Vector3(s * (L - 0.05), 1.5, z * 1.1))
    this.path.push(hit)
    from.swing = 1
    this.hitter = next
    this.leg = 0
    this.along = 0
  }

  update(t: number, dt: number) {
    popUp(this.picture, this.build, 0.66)
    const [a, b] = [this.path[this.leg], this.path[this.leg + 1]]
    const d = a.distanceTo(b)
    this.along += (dt * (this.leg === 0 ? 10.5 : 6.4)) / Math.max(0.6, d)
    if (this.along >= 1) {
      this.along = 0
      if (++this.leg >= this.path.length - 1) {
        this.ball.position.copy(this.path[this.path.length - 1])
        this.serve()
      }
    } else {
      this.ball.position.lerpVectors(a, b, this.along)
      this.ball.position.y += Math.sin(this.along * Math.PI) * (this.leg === 0 ? 1.7 : 0.5)
    }
    const goal = this.path[this.path.length - 1]
    this.at.forEach((p, n) => {
      const s = n < 2 ? -1 : 1
      const home = [s * (4.3 + Math.sin(t * 0.5 + n) * 0.9), (n % 2 ? 1 : -1) * 1.8 + Math.sin(t * 0.7 + n * 2) * 0.4]
      const [gx, gz] = n === this.hitter ? [goal.x + s * 0.35, goal.z - 0.35] : home
      const [dx, dz] = [gx - p.x, gz - p.z]
      const far = Math.hypot(dx, dz)
      const speed = Math.min(5.4, far * 3)
      if (far > 0.04) {
        p.x += (dx / far) * speed * dt
        p.z += (dz / far) * speed * dt
      }
      p.pace += (Math.min(1, speed / 3) - p.pace) * Math.min(1, dt * 9)
      p.stride += dt * (3 + speed * 2.6)
      p.swing = Math.max(0, p.swing - dt * 2.4)
      const face = Math.atan2(this.ball.position.x - p.x, this.ball.position.z - p.z)
      this.people.place(n, p.x, TOP, p.z, face, p.stride, p.pace, p.swing > 0 ? Math.sin(p.swing * Math.PI) * 0.85 : 0.22)
    })
    this.people.done()
    this.people.group.visible = this.ball.visible = this.build.value > 0.7
  }
}
