import * as THREE from 'three'
import { boxesMesh, glow, hash, type Box, type Build } from './boxes'
import { Cat } from './cat'
import { lamp } from './props'
import { spots } from './spots'

// The pier where the day ends: lamps, a rowing boat, a lantern and a cat.

const LONG = 9

export class Pier {
  readonly group = new THREE.Group()
  private readonly boat: THREE.Object3D
  private readonly cat = new Cat()
  private readonly light = new THREE.PointLight('#ffb765', 0, 17, 1.4)

  constructor(build: Build) {
    const { x, z } = spots.pier
    this.group.position.set(x, 1.4, z)
    const boxes: Box[] = []
    const planks = 20
    for (let n = 0; n < planks; n++) {
      const at = -LONG / 2 - 2 + ((n + 0.5) / planks) * (LONG + 2)
      boxes.push({ p: [0, 0.2, at], s: [2.5 - hash(n, 1, 98) * 0.12, 0.2, 0.5], c: ['#b9825a', '#c48e64', '#ad7850'][n % 3], o: 0.1 })
    }
    for (let n = 0; n < 5; n++) for (const s of [-1, 1]) boxes.push({ p: [s * 1.12, -0.4, -LONG / 2 + 0.2 + n * 2.1], s: [0.3, 1.9, 0.3], c: '#8a5f41', o: 0.1 })
    boxes.push(...lamp(-1.1, 0.3, LONG / 2 - 1.1, 0.1), ...lamp(1.1, 0.3, -LONG / 2 + 2.6, 0.1), ...lamp(-1.1, 0.3, -LONG / 2 - 1, 0.1))
    // the lantern beside him
    boxes.push(
      { p: [1.02, 0.42, LONG / 2 - 1.2], s: [0.44, 0.1, 0.44], c: '#10243e', o: 0.1 },
      { p: [1.02, 0.68, LONG / 2 - 1.2], s: [0.32, 0.42, 0.32], c: '#ffd98a', e: 2.6, o: 0.1 },
      { p: [1.02, 0.95, LONG / 2 - 1.2], s: [0.46, 0.12, 0.46], c: '#10243e', o: 0.1 },
    )
    this.group.add(boxesMesh(boxes, build))

    this.boat = boxesMesh([
      { p: [0, 0, 0], s: [1.2, 0.4, 2.7], c: '#1f5fa8', b: 0.14 },
      { p: [0, 0.2, 0], s: [1.26, 0.1, 2.76], c: '#ffffff', b: 0.04 },
      { p: [0, 0.18, 0], s: [0.9, 0.12, 2.3], c: '#8a5f41', b: 0.02 },
      { p: [0, 0.3, 0.5], s: [1.1, 0.1, 0.34], c: '#c48e64' },
      { p: [0, 0.3, -0.5], s: [1.1, 0.1, 0.34], c: '#c48e64' },
      { p: [0.1, 0.42, 0.1], s: [0.1, 0.08, 2.3], r: [0, 0.3, 0], c: '#f3ead9' },
    ])
    this.boat.position.set(-2.7, -0.72, 1.2)
    this.group.add(this.boat)

    this.cat.at(-0.78, 0.3, LONG / 2 - 0.6, 0.5)
    this.group.add(this.cat.group)

    this.light.position.set(1.5, 1.5, LONG / 2 + 0.6)
    this.group.add(this.light)
  }

  update(t: number) {
    this.boat.position.y = -0.74 + Math.sin(t * 1.5) * 0.06
    this.boat.rotation.set(Math.sin(t * 1.1) * 0.04, 0.08 + Math.sin(t * 0.4) * 0.05, Math.sin(t * 1.7) * 0.05)
    this.cat.update(t)
    this.light.intensity = Math.max(0, glow.value - 0.5) * (46 + Math.sin(t * 9) * 1.6 + Math.sin(t * 23) * 1)
  }
}
