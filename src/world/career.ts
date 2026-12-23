import * as THREE from 'three'
import { boxesMesh, type Box, type Build } from './boxes'
import { places } from '../lib/coast'
import { sign } from './sign'

// The career, flown as three flags: Nicosia, Limassol and back to Nicosia, with the road in between.

const flags = [
  { at: [places.nicosia[0] - 2.4, places.nicosia[1] - 1], y: 2, year: '2021', c: '#1f5fa8', ink: '#ffffff', side: -1 },
  { at: [places.limassol[0] - 4, places.limassol[1] + 0.6], y: 1, year: '2025', c: '#f7b52c', ink: '#10243e', side: -1 },
  { at: [places.nicosia[0] + 0.8, places.nicosia[1] - 1], y: 2, year: '2026', c: '#e4382b', ink: '#ffffff', side: 1 },
] as const

const POLE = 13

export class Career {
  readonly group = new THREE.Group()
  readonly build: Build = { value: 0 }
  private readonly cloth: { mesh: THREE.Mesh; base: Float32Array; root: THREE.Group; size: number }[] = []
  private lit = -1

  constructor() {
    const boxes: Box[] = []
    flags.forEach((f, n) => {
      const o = n * 0.3
      boxes.push({ p: [f.at[0], f.y + POLE / 2, f.at[1]], s: [0.42, POLE, 0.42], c: '#ffffff', o })
      boxes.push({ p: [f.at[0], f.y + POLE + 0.3, f.at[1]], s: [0.9, 0.9, 0.9], c: '#f7b52c', o: o + 0.05, b: 0.2 })
      boxes.push({ p: [f.at[0], f.y + 0.3, f.at[1]], s: [2.2, 0.6, 2.2], c: '#ffffff', o })
      const root = new THREE.Group()
      root.position.set(f.at[0] + 0.2 * f.side, f.y + POLE - 2.7, f.at[1])
      const mesh = sign(f.year, 9, 5, f.ink, f.c, 0.66)
      mesh.geometry.dispose()
      mesh.geometry = new THREE.PlaneGeometry(9, 5, 18, 6).translate(4.5 * f.side, 0, 0)
      mesh.castShadow = true
      root.add(mesh)
      root.rotation.x = -0.5
      this.group.add(root)
      this.cloth.push({ mesh, base: (mesh.geometry.attributes.position.array as Float32Array).slice(), root, size: 0 })
    })
    // the road, drawn as stepping stones that arc over the island
    const road = (a: (typeof flags)[number], b: (typeof flags)[number], bend: number, from: number) => {
      const steps = 17
      for (let i = 1; i < steps; i++) {
        const t = i / steps
        const arch = Math.sin(t * Math.PI)
        boxes.push({
          p: [a.at[0] + (b.at[0] - a.at[0]) * t + arch * bend, a.y + 1 + arch * 11, a.at[1] + (b.at[1] - a.at[1]) * t],
          s: [0.85, 0.5, 0.85],
          c: i % 2 ? '#ffffff' : b.c,
          b: 0.14,
          o: from + t * 0.3,
        })
      }
    }
    road(flags[0], flags[1], -5, 0.05)
    road(flags[1], flags[2], 7, 0.38)
    const mesh = boxesMesh(boxes, this.build)
    mesh.frustumCulled = false
    this.group.add(mesh)
  }

  light(n: number) {
    this.lit = n
  }

  update(t: number, dt: number) {
    this.cloth.forEach((f, n) => {
      const goal = this.build.value > 0.25 + n * 0.3 ? 1 + (this.lit === n ? 0.28 : 0) : 0.001
      f.size += (goal - f.size) * (1 - Math.exp(-7 * dt))
      f.root.scale.setScalar(Math.max(0.001, f.size))
      const p = f.mesh.geometry.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = f.base[i * 3]
        p.setZ(i, Math.sin(Math.abs(x) * 0.85 - t * 4.2 + n) * 0.075 * Math.abs(x))
      }
      p.needsUpdate = true
      f.mesh.geometry.computeVertexNormals()
    })
  }
}
