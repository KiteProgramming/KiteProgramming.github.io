import * as THREE from 'three'
import { boxesMesh, type Box } from './boxes'
import { sign } from './sign'

// Hot-air balloons made of blocks. At sunset there is one for every group of tools.

const rings = [0.62, 1.1, 1.56, 1.94, 2.18, 2.28, 2.2, 1.92, 1.44, 0.8]
const SIDES = 14
const H = 0.52

export class Balloon {
  readonly group = new THREE.Group()
  /** the floor of the basket, for anyone who rides along */
  static readonly floor = -3.12
  private rise = 0
  lit = false

  constructor(colours: string[], label?: string) {
    const boxes: Box[] = []
    rings.forEach((r, row) => {
      const next = rings[row + 1] ?? 0.2
      for (let n = 0; n < SIDES; n++) {
        const a = (n / SIDES) * Math.PI * 2
        const lean = Math.atan2(next - r, H) * 0.55
        boxes.push({
          p: [Math.cos(a) * r, row * H, Math.sin(a) * r],
          s: [0.4, H + 0.1, ((Math.PI * 2 * r) / SIDES) * 1.06],
          r: [0, -a, -lean],
          c: row === 4 ? '#ffffff' : colours[n % colours.length],
          b: 0.05,
          e: 0.16,
        })
      }
    })
    boxes.push({ p: [0, rings.length * H - 0.06, 0], s: [1.1, 0.3, 1.1], c: colours[0], b: 0.1, e: 0.16 })
    boxes.push({ p: [0, -0.28, 0], s: [1.2, 0.12, 1.2], c: '#33506f' })
    boxes.push({ p: [0, -0.02, 0], s: [0.4, 0.5, 0.4], c: '#ffcf5e', b: 0.1, e: 2.2 })
    for (const x of [-0.56, 0.56]) for (const z of [-0.56, 0.56]) boxes.push({ p: [x, -1.5, z], s: [0.05, 2.5, 0.05], c: '#33506f', b: 0 })
    boxes.push({ p: [0, -3.02, 0], s: [1.26, 0.18, 1.26], c: '#a8764c' })
    for (const s of [-1, 1]) {
      boxes.push({ p: [s * 0.58, -2.7, 0], s: [0.14, 0.62, 1.28], c: '#c48e64' }, { p: [0, -2.7, s * 0.58], s: [1.28, 0.62, 0.14], c: '#c48e64' })
      boxes.push({ p: [s * 0.6, -2.36, 0], s: [0.2, 0.14, 1.4], c: '#8a5f41' }, { p: [0, -2.36, s * 0.6], s: [1.4, 0.14, 0.2], c: '#8a5f41' })
    }
    this.group.add(boxesMesh(boxes))
    if (label) {
      const w = Math.max(2.4, label.length * 0.25)
      const cloth = sign(label, w, 0.66, '#10243e', '#ffffff', 0.62)
      cloth.position.set(0, -3.52, 0.3)
      this.group.add(cloth)
    }
  }

  update(t: number, dt: number, home: THREE.Vector3, phase: number, toward?: THREE.Vector3) {
    this.rise += ((this.lit ? 1 : 0) - this.rise) * (1 - Math.exp(-5 * dt))
    this.group.position.set(home.x + Math.sin(t * 0.31 + phase) * 0.7, home.y + Math.sin(t * 0.52 + phase * 2) * 0.55 + this.rise * 1.6, home.z + Math.cos(t * 0.27 + phase) * 0.6)
    this.group.rotation.set(Math.sin(t * 0.6 + phase) * 0.03, 0, Math.cos(t * 0.5 + phase) * 0.035)
    if (toward) this.group.rotation.y = Math.atan2(toward.x - this.group.position.x, toward.z - this.group.position.z)
    this.group.scale.setScalar((this.group.userData.size ?? 1) * (1 + this.rise * 0.2))
  }
}
