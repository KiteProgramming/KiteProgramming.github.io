import * as THREE from 'three'
import { boxesMesh } from './boxes'

// Cyprus has a lot of cats. Three of them found their way in here.

export class Cat {
  readonly group = new THREE.Group()
  private readonly tail: THREE.Object3D
  private readonly head = new THREE.Group()

  constructor(fur = '#e8923c', stripe = '#c9742a', private readonly phase = 0) {
    this.group.add(boxesMesh([
      { p: [0, 0.3, -0.05], s: [0.42, 0.56, 0.48], c: fur, b: 0.12 },
      { p: [0, 0.22, 0.18], s: [0.24, 0.36, 0.14], c: '#fff3e0', b: 0.06 },
      { p: [-0.12, 0.05, 0.22], s: [0.14, 0.12, 0.18], c: '#fff3e0', b: 0.04 },
      { p: [0.12, 0.05, 0.22], s: [0.14, 0.12, 0.18], c: '#fff3e0', b: 0.04 },
      { p: [0, 0.44, -0.27], s: [0.34, 0.08, 0.08], c: stripe },
    ]))
    this.head.position.set(0, 0.6, 0.08)
    this.head.add(boxesMesh([
      { p: [0, 0.16, 0], s: [0.52, 0.42, 0.42], c: fur, b: 0.12 },
      { p: [-0.16, 0.36, -0.02], s: [0.22, 0.22, 0.12], c: fur, r: [0, 0, 0.785], b: 0.02 },
      { p: [0.16, 0.36, -0.02], s: [0.22, 0.22, 0.12], c: fur, r: [0, 0, 0.785], b: 0.02 },
      { p: [-0.16, 0.37, 0.03], s: [0.11, 0.11, 0.08], c: '#f6b98a', r: [0, 0, 0.785], b: 0.01 },
      { p: [0.16, 0.37, 0.03], s: [0.11, 0.11, 0.08], c: '#f6b98a', r: [0, 0, 0.785], b: 0.01 },
      { p: [-0.12, 0.2, 0.215], s: [0.07, 0.11, 0.03], c: '#22150f' },
      { p: [0.12, 0.2, 0.215], s: [0.07, 0.11, 0.03], c: '#22150f' },
      { p: [0, 0.07, 0.22], s: [0.22, 0.12, 0.05], c: '#fff3e0', b: 0.03 },
      { p: [0, 0.12, 0.25], s: [0.07, 0.05, 0.03], c: '#e4756a' },
      { p: [0, 0.36, 0.1], s: [0.28, 0.06, 0.18], c: stripe },
    ]))
    this.tail = boxesMesh([{ p: [0, 0.24, -0.02], s: [0.12, 0.52, 0.12], c: stripe, b: 0.04 }])
    this.tail.position.set(0, 0.08, -0.3)
    this.group.add(this.head, this.tail)
  }

  at(x: number, y: number, z: number, turn: number, size = 1) {
    this.group.position.set(x, y, z)
    this.group.rotation.y = turn
    this.group.scale.setScalar(size)
    return this
  }

  update(t: number) {
    const s = t + this.phase
    this.tail.rotation.set(-0.35, 0, Math.sin(s * 2.1) * 0.5)
    this.head.rotation.set(Math.sin(s * 0.7) * 0.06, Math.sin(s * 0.55) * Math.max(0, Math.sin(s * 0.23)) * 0.8, 0)
  }
}
