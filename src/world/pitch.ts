import * as THREE from 'three'
import { picture } from '../lib/picture'
import { boxesMesh, hash, popUp, type Box, type Build } from './boxes'
import { People } from './people'
import { phone } from './screen'
import { spots } from './spots'

// NoveltySports: a five-a-side match with parents on the stand and the real parent app as the big screen.

const HALF = 11
const WIDE = 7
const TOP = 0.16
const GOAL = 2

interface Player {
  x: number
  z: number
  home: [number, number]
  team: 0 | 1
  stride: number
  facing: number
  pace: number
}

export class Pitch {
  readonly group = new THREE.Group()
  readonly build: Build = { value: 0 }
  private readonly picture: THREE.Object3D
  onGoal = () => {}
  private readonly people: People
  private readonly crowd: People
  private readonly seats: [number, number, number][] = []
  private readonly players: Player[] = []
  private readonly ball: THREE.Mesh
  private readonly from = new THREE.Vector3()
  private readonly to = new THREE.Vector3()
  private flight = 1
  private pace = 1
  private arc = 0
  private holder = 2
  private wait = 0.6
  private shot = false
  private cheer = 0
  private turn = 0

  constructor() {
    const { x, z } = spots.pitch
    this.group.position.set(x, 2, z + 1.2)
    const mesh = boxesMesh(this.ground(), this.build)
    this.group.add(mesh)

    const screen = phone(picture('sports-parent'), 4.3, 2046 / 946, this.build)
    screen.group.position.set(7.6, 0, -9.9)
    screen.group.rotation.set(-0.1, -0.12, 0)
    this.group.add(screen.group)
    this.picture = screen.face

    const homes: [number, number][] = [[-10, 0], [-5.5, -3.6], [-5.5, 3.6], [-1.4, -1.8], [-1.2, 2.6]]
    const kit = ['#e4382b', '#ffffff'] as const
    for (const team of [0, 1] as const)
      homes.forEach(([hx, hz], n) => {
        const s = team ? -1 : 1
        this.players.push({ x: hx * s, z: hz * s, home: [hx * s, hz * s], team, stride: n, facing: team ? -1.57 : 1.57, pace: 0 })
      })
    this.people = new People([
      ...this.players.map((p, n) => ({ shirt: n % 5 === 0 ? '#f7b52c' : kit[p.team], shorts: p.team ? '#1f5fa8' : '#ffffff', size: 0.98 })),
    ])
    const shirts = ['#1f5fa8', '#f7b52c', '#ffffff', '#3f8559', '#c94f7c', '#7fb8d8', '#e4382b', '#d9b36c']
    for (let row = 0; row < 3; row++)
      for (let n = 0; n < 8; n++) if (hash(row, n, 71) > 0.24) this.seats.push([-9.6 + n * 1.45 + (hash(n, row, 72) - 0.5) * 0.3, 0.42 + row * 0.62, -9.35 - row * 0.95])
    this.crowd = new People(this.seats.map((_, n) => ({ shirt: shirts[(n * 5) % shirts.length], size: 1 })))
    this.ball = boxesMesh([
      { p: [0, 0, 0], s: [0.4, 0.4, 0.4], c: '#ffffff', b: 0.11 },
      { p: [0, 0, 0], s: [0.16, 0.42, 0.16], c: '#10243e', b: 0.03 },
      { p: [0, 0, 0], s: [0.42, 0.16, 0.16], c: '#10243e', b: 0.03 },
      { p: [0, 0, 0], s: [0.16, 0.16, 0.42], c: '#10243e', b: 0.03 },
    ])
    this.group.add(this.people.group, this.crowd.group, this.ball)
  }

  private ground(): Box[] {
    const out: Box[] = []
    for (let n = 0; n < 12; n++) out.push({ p: [-HALF + n * 2, TOP / 2 - 0.02, 0], s: [2, TOP, WIDE * 2 + 1.6], c: n % 2 ? '#5cb85a' : '#6cc766', o: n * 0.02, b: 0.02 })
    const line = (x: number, z: number, w: number, d: number, o = 0.35) => out.push({ p: [x, TOP, z], s: [w, 0.05, d], c: '#ffffff', b: 0.01, o })
    const t = 0.16
    line(0, -WIDE, HALF * 2, t)
    line(0, WIDE, HALF * 2, t)
    line(-HALF, 0, t, WIDE * 2)
    line(HALF, 0, t, WIDE * 2)
    line(0, 0, t, WIDE * 2)
    for (let n = 0; n < 24; n++) {
      const a = (n / 24) * Math.PI * 2
      out.push({ p: [Math.cos(a) * 2.2, TOP, Math.sin(a) * 2.2], s: [t, 0.05, 0.6], r: [0, -a, 0], c: '#ffffff', b: 0.01, o: 0.4 })
    }
    for (const s of [-1, 1]) {
      line(s * (HALF - 3), 0, t, 7.4)
      line(s * (HALF - 1.5), -3.7, 3, t)
      line(s * (HALF - 1.5), 3.7, 3, t)
      // goals
      const g = s * (HALF + 0.05)
      for (const z of [-GOAL, GOAL]) out.push({ p: [g, 0.95, z], s: [0.16, 1.9, 0.16], c: '#ffffff', o: 0.5 })
      out.push({ p: [g, 1.9, 0], s: [0.16, 0.16, GOAL * 2 + 0.16], c: '#ffffff', o: 0.55 })
      for (let n = 0; n <= 8; n++) out.push({ p: [g + s * 1.05, 0.9, -GOAL + n * (GOAL / 4)], s: [0.03, 1.7, 0.03], c: '#eef4f8', o: 0.6, b: 0 })
      for (let n = 0; n < 5; n++) out.push({ p: [g + s * 1.05, 0.2 + n * 0.4, 0], s: [0.03, 0.03, GOAL * 2], c: '#eef4f8', o: 0.6, b: 0 })
      for (const z of [-GOAL, GOAL]) {
        out.push({ p: [g + s * 0.52, 1.8, z], s: [1.08, 0.05, 0.05], r: [0, 0, s * -0.1], c: '#eef4f8', o: 0.6, b: 0 })
        out.push({ p: [g + s * 0.52, 0.1, z], s: [1.08, 0.06, 0.06], c: '#eef4f8', o: 0.6, b: 0 })
      }
      // corner flags
      for (const z of [-WIDE, WIDE]) {
        out.push({ p: [s * HALF, 0.6, z], s: [0.08, 1.2, 0.08], c: '#f7f3ea', o: 0.5 })
        out.push({ p: [s * HALF - s * 0.24, 1.05, z], s: [0.42, 0.3, 0.05], c: '#e4382b', o: 0.55 })
      }
    }
    // the stand
    for (let row = 0; row < 3; row++) {
      out.push({ p: [-4.6, 0.2 + row * 0.31, -9.4 - row * 0.95], s: [11.8, 0.42 + row * 0.62, 0.95], c: row % 2 ? '#dfe7ec' : '#eef3f6', o: 0.2 + row * 0.06 })
    }
    for (const x of [-10.4, 1.2]) out.push({ p: [x, 1.9, -11.7], s: [0.2, 3.8, 0.2], c: '#33506f', o: 0.4 })
    out.push({ p: [-4.6, 3.9, -10.5], s: [12.4, 0.2, 3.4], r: [0.08, 0, 0], c: '#e4382b', o: 0.5 })
    for (let n = 0; n < 6; n++) out.push({ p: [-9.7 + n * 2.05, 4.0, -10.5], s: [0.95, 0.16, 3.44], r: [0.08, 0, 0], c: '#ffffff', o: 0.55 })
    // floodlights, cones and a bag of balls
    for (const [x, z] of [[-12.2, -8.4], [12.4, -8.4]]) {
      out.push({ p: [x, 3.6, z], s: [0.26, 7.2, 0.26], c: '#33506f', o: 0.35 })
      out.push({ p: [x, 7.4, z + 0.1], s: [2, 1.1, 0.3], r: [0.3, 0, 0], c: '#20364f', o: 0.5 })
      for (let n = 0; n < 6; n++) out.push({ p: [x - 0.62 + (n % 3) * 0.62, 7.18 + Math.floor(n / 3) * 0.48, z + 0.3 - Math.floor(n / 3) * -0.12], s: [0.46, 0.36, 0.12], r: [0.3, 0, 0], c: '#fff4d2', e: 1.6, o: 0.6 })
    }
    for (let n = 0; n < 6; n++) out.push({ p: [-6 + n * 1.1, 0.26, 7.75], s: [0.32, 0.34, 0.32], c: n % 2 ? '#f7b52c' : '#e4572b', o: 0.7 })
    for (let n = 0; n < 5; n++) out.push({ p: [3.4 + (n % 3) * 0.44, 0.3 + Math.floor(n / 3) * 0.36, 7.8 + (n % 2) * 0.2], s: [0.38, 0.38, 0.38], c: '#ffffff', b: 0.1, o: 0.75 })
    return out
  }

  private roll() {
    return hash(++this.turn, 7, 73)
  }

  private kick(x: number, z: number, y: number, speed: number, arc: number) {
    this.from.copy(this.ball.position)
    this.to.set(x, y, z)
    this.flight = 0
    this.pace = Math.max(0.28, this.from.distanceTo(this.to) / speed)
    this.arc = arc
  }

  private decide() {
    const me = this.players[this.holder]
    const s = me.team ? -1 : 1
    const r = this.roll()
    if (me.x * s > 3.4 && r < 0.62) {
      this.shot = true
      this.kick(s * (HALF + 0.7), (this.roll() - 0.5) * 3, 0.4 + this.roll() * 0.9, 17, 0.5)
      return
    }
    let next = this.holder
    if (r > 0.86) {
      // lost the ball
      let best = 99
      this.players.forEach((p, n) => {
        const d = Math.hypot(p.x - me.x, p.z - me.z)
        if (p.team !== me.team && d < best) [best, next] = [d, n]
      })
    } else while (next === this.holder) next = me.team * 5 + 1 + Math.floor(this.roll() * 4)
    const p = this.players[next]
    this.holder = next
    const ahead = 1.2 * (p.team ? -1 : 1)
    this.kick(p.x + ahead, p.z, TOP + 0.2, 10, Math.hypot(p.x - me.x, p.z - me.z) > 6 ? 1.6 : 0.15)
  }

  /** where the ball is, from -1 at the left goal to 1 at the right one */
  get play() {
    return this.ball.position.x / HALF
  }

  update(t: number, dt: number) {
    popUp(this.picture, this.build, 0.62)
    const b = this.ball.position
    if (this.flight < 1) {
      this.flight = Math.min(1, this.flight + dt / this.pace)
      b.lerpVectors(this.from, this.to, this.flight)
      b.y += Math.sin(this.flight * Math.PI) * this.arc
      if (this.flight === 1) {
        if (this.shot) {
          this.cheer = 2.4
          this.onGoal()
        }
        this.wait = this.shot ? 2.6 : 0.35 + this.roll() * 0.6
      }
    } else {
      this.wait -= dt
      const me = this.players[this.holder]
      if (!this.shot) b.set(me.x + Math.sin(me.facing) * 0.55, TOP + 0.2, me.z + Math.cos(me.facing) * 0.55)
      if (this.wait <= 0) {
        if (this.shot) {
          this.shot = false
          this.holder = me.team ? 3 : 8
          b.set(0, TOP + 0.2, 0)
          this.kick(0, 0, TOP + 0.2, 10, 0)
        } else this.decide()
      }
    }
    this.ball.rotation.x += dt * (this.flight < 1 ? 11 : 3)
    this.ball.rotation.z += dt * 2
    this.cheer = Math.max(0, this.cheer - dt)

    const scorers = this.players[this.holder].team
    this.players.forEach((p, n) => {
      const s = p.team ? -1 : 1
      const keeper = n % 5 === 0
      const chase = n === this.holder || (!keeper && Math.hypot(p.x - b.x, p.z - b.z) < 3.4)
      let [gx, gz] = [p.home[0] + b.x * (keeper ? 0.06 : 0.5), p.home[1] * 0.85 + b.z * (keeper ? 0.3 : 0.42)]
      if (chase && !this.shot) [gx, gz] = n === this.holder ? [this.flight < 1 ? this.to.x : p.x + s * 3, this.flight < 1 ? this.to.z : p.z * 0.9] : [b.x - s * 1.1, b.z + (n % 2 ? 0.9 : -0.9)]
      if (this.cheer > 0 && !keeper) [gx, gz] = p.team === scorers ? [this.players[this.holder].x + ((n * 37) % 5) * 0.5 - 1, this.players[this.holder].z + ((n * 23) % 5) * 0.5 - 1] : p.home
      gx = Math.max(-HALF + 0.4, Math.min(HALF - 0.4, gx))
      gz = Math.max(-WIDE + 0.4, Math.min(WIDE - 0.4, gz))
      const [dx, dz] = [gx - p.x, gz - p.z]
      const d = Math.hypot(dx, dz)
      const speed = Math.min(4.6, d * 2.2)
      if (d > 0.05) {
        p.x += (dx / d) * speed * dt
        p.z += (dz / d) * speed * dt
      }
      const want = d > 0.4 ? Math.atan2(dx, dz) : Math.atan2(b.x - p.x, b.z - p.z)
      p.facing += Math.atan2(Math.sin(want - p.facing), Math.cos(want - p.facing)) * Math.min(1, dt * 9)
      p.pace += (Math.min(1, speed / 3.2) - p.pace) * Math.min(1, dt * 8)
      p.stride += dt * (3 + speed * 2.6)
      const joy = this.cheer > 0 && p.team === scorers ? 1 : 0
      this.people.place(n, p.x, TOP + joy * Math.abs(Math.sin(t * 9 + n)) * 0.45, p.z, p.facing, p.stride, p.pace, joy)
    })
    this.people.done()

    this.seats.forEach(([x, y, z], n) => {
      const up = this.cheer > 0 ? Math.abs(Math.sin(t * 8 + n * 1.7)) : 0
      this.crowd.place(n, x, y + up * 0.3, z, Math.sin(t * 0.6 + n) * 0.25 + b.x * 0.03, 0, 0, up)
    })
    this.crowd.done()
    const shown = this.build.value > 0.6
    this.people.group.visible = this.crowd.group.visible = this.ball.visible = shown
  }
}
