import * as THREE from 'three'
import { boxesMesh, boxGeometry, hash } from './boxes'

// Things that move around the island: sailing boats, gulls and a pair of dolphins.

const GULLS = 9

/** Where each boat sails: the bay by the cape, off the high street, near the bridge and up north. */
const waters = [[22, 29, 6], [14, 42, 7], [-84, 33, 5], [14, -44, 10]] as const

export class Life {
  readonly group = new THREE.Group()
  private readonly boats: { mesh: THREE.Object3D; x: number; z: number; r: number; v: number }[] = []
  private readonly wings: THREE.InstancedMesh
  private readonly dolphins: THREE.Object3D[] = []
  private readonly m = new THREE.Matrix4()
  private readonly q = new THREE.Quaternion()
  private readonly e = new THREE.Euler()
  private readonly s = new THREE.Vector3(1, 1, 1)
  private readonly v = new THREE.Vector3()

  constructor() {
    const sails = [['#e4382b', '#ffffff'], ['#ffffff', '#f7b52c'], ['#1f5fa8', '#ffffff'], ['#ffffff', '#e4382b']]
    sails.forEach(([a, b], n) => {
      const boxes = [
        { p: [0, 0.1, 0] as [number, number, number], s: [2.6, 0.5, 1] as [number, number, number], c: '#ffffff', b: 0.16 },
        { p: [1.4, 0.16, 0] as [number, number, number], s: [0.6, 0.36, 0.6] as [number, number, number], c: '#ffffff', b: 0.12 },
        { p: [0, 0.34, 0] as [number, number, number], s: [2.2, 0.08, 0.7] as [number, number, number], c: '#c48e64' },
        { p: [0.2, 2, 0] as [number, number, number], s: [0.1, 3.5, 0.1] as [number, number, number], c: '#8a5f41' },
      ]
      for (let row = 0; row < 5; row++) {
        const w = 1.6 - row * 0.3
        boxes.push({ p: [0.1 - w / 2, 0.95 + row * 0.56, 0.02], s: [w, 0.54, 0.08], c: row % 2 ? b : a, b: 0.03 })
        if (row < 4) boxes.push({ p: [0.32 + (0.95 - row * 0.22) / 2, 0.8 + row * 0.5, 0.02], s: [0.95 - row * 0.22, 0.48, 0.06], c: '#ffffff', b: 0.03 })
      }
      const mesh = boxesMesh(boxes)
      const [x, z, r] = waters[n]
      this.boats.push({ mesh, x, z, r, v: 0.09 + n * 0.012 })
      this.group.add(mesh)
    })

    this.wings = new THREE.InstancedMesh(boxGeometry(0.72, 0.08, 0.26, 0.03), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, emissive: '#ffffff', emissiveIntensity: 0.18 }), GULLS * 3)
    this.wings.frustumCulled = false
    this.group.add(this.wings)

    for (let n = 0; n < 2; n++) {
      const d = boxesMesh([
        { p: [0, 0, 0], s: [1.7, 0.56, 0.5], c: '#5d8fb5', b: 0.16 },
        { p: [0.1, -0.16, 0], s: [1.4, 0.28, 0.46], c: '#dceaf2', b: 0.1 },
        { p: [1.0, -0.06, 0], s: [0.5, 0.26, 0.26], c: '#5d8fb5', b: 0.08 },
        { p: [-0.05, 0.42, 0], s: [0.4, 0.34, 0.1], r: [0, 0, 0.5], c: '#4b7a9f' },
        { p: [-1.05, 0.02, 0], s: [0.6, 0.26, 0.26], r: [0, 0, 0.3], c: '#5d8fb5', b: 0.08 },
        { p: [-1.4, 0.14, 0], s: [0.3, 0.1, 0.9], r: [0, 0, 0.4], c: '#4b7a9f' },
      ])
      this.dolphins.push(d)
      this.group.add(d)
    }
  }

  /** quiet: the boats of the bay go home for the evening. */
  update(t: number, quiet: boolean) {
    this.boats.forEach((b, n) => {
      const a = n * 1.9 + t * b.v
      b.mesh.visible = n > 1 || !quiet
      b.mesh.position.set(b.x + Math.cos(a) * b.r, 0.42 + Math.sin(t * 1.3 + n) * 0.1, b.z + Math.sin(a) * b.r * 0.5)
      b.mesh.rotation.set(Math.sin(t * 0.9 + n) * 0.05, Math.atan2(-Math.cos(a) * 0.5, -Math.sin(a)), 0.05 + Math.sin(t * 1.1 + n) * 0.04)
    })
    for (let n = 0; n < GULLS; n++) {
      const a = t * (0.16 + hash(n, 1, 55) * 0.1) + hash(n, 2, 56) * 6.28
      const r = 7 + hash(n, 3, 57) * 9
      const [cx, cz] = n < 5 ? [44, 20] : [-30, 40]
      const [x, y, z] = [cx + Math.cos(a) * r, 9 + hash(n, 4, 58) * 6 + Math.sin(t * 0.7 + n) * 0.8, cz + Math.sin(a) * r]
      const flap = Math.sin(t * (6 + hash(n, 5, 59) * 3) + n) * 0.55 * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.5 + n * 2)))
      const turn = -a
      const put = (i: number, side: number) => {
        this.q.setFromEuler(this.e.set(0, turn, side * (0.18 + flap), 'YXZ'))
        this.v.set(side * 0.38, side ? Math.abs(Math.sin(0.18 + flap)) * 0.36 * Math.sign(0.18 + flap) : 0, 0).applyAxisAngle(this.s.set(0, 1, 0), turn)
        this.m.compose(new THREE.Vector3(x + this.v.x, y + this.v.y, z + this.v.z), this.q, new THREE.Vector3(side ? 1 : 0.34, side ? 1 : 2, side ? 1 : 2.6))
        this.wings.setMatrixAt(n * 3 + i, this.m)
      }
      put(0, -1)
      put(1, 1)
      put(2, 0)
    }
    this.wings.instanceMatrix.needsUpdate = true

    this.dolphins.forEach((d, n) => {
      const k = ((t + 4 + n * 0.45) % 9) / 1.5
      d.visible = k < 1
      if (!d.visible) return
      d.position.set(47 - k * 5 - n * 0.6, -0.6 + Math.sin(k * Math.PI) * 3.1, 20 + n * 1.5 - k * 1.4)
      d.rotation.set(0, Math.PI - 0.28, Math.cos(k * Math.PI) * 1.05)
    })
  }
}
