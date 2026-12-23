import * as THREE from 'three'
import { boxGeometry } from './boxes'

// Small people for the pitch, the court and the street. Every body part is one instanced mesh.

export interface Person {
  shirt: string
  shorts?: string
  hair?: string
  skin?: string
  size?: number
  racket?: boolean
}

const hairs = ['#2a1d18', '#4a3123', '#1d1613', '#7a5232', '#2f2320']
const skins = ['#e9b48f', '#dca27c', '#f0c3a2', '#c98d68']

type Part = 'head' | 'hair' | 'shirt' | 'shorts' | 'armL' | 'armR' | 'legL' | 'legR' | 'racket'

const shape: Record<Part, [number, number, number]> = {
  head: [0.5, 0.46, 0.46],
  hair: [0.54, 0.18, 0.5],
  shirt: [0.48, 0.46, 0.32],
  shorts: [0.5, 0.2, 0.34],
  armL: [0.14, 0.4, 0.18],
  armR: [0.14, 0.4, 0.18],
  legL: [0.2, 0.36, 0.22],
  legR: [0.2, 0.36, 0.22],
  racket: [0.3, 0.38, 0.07],
}

export class People {
  readonly group = new THREE.Group()
  private readonly parts = {} as Record<Part, THREE.InstancedMesh>
  private readonly root = new THREE.Matrix4()
  private readonly local = new THREE.Matrix4()
  private readonly swing = new THREE.Matrix4()
  private readonly q = new THREE.Quaternion()
  private readonly up = new THREE.Vector3(0, 1, 0)
  private readonly v = new THREE.Vector3()
  private readonly s = new THREE.Vector3()

  constructor(private readonly list: Person[]) {
    const c = new THREE.Color()
    const material = new THREE.MeshStandardMaterial({ roughness: 0.8 })
    for (const name of Object.keys(shape) as Part[]) {
      if (name === 'racket' && !list.some((p) => p.racket)) continue
      const mesh = new THREE.InstancedMesh(boxGeometry(...shape[name], 0.05), material, list.length)
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.frustumCulled = false
      list.forEach((p, n) => {
        const skin = p.skin ?? skins[n % skins.length]
        const hair = p.hair ?? hairs[(n * 3) % hairs.length]
        const colour = { head: skin, hair, shirt: p.shirt, shorts: p.shorts ?? '#1d3f70', armL: p.shirt, armR: p.shirt, legL: skin, legR: skin, racket: '#10243e' }[name]
        mesh.setColorAt(n, c.set(colour))
      })
      this.parts[name] = mesh
      this.group.add(mesh)
    }
  }

  private put(name: Part, n: number, x: number, y: number, z: number, turn = 0, below = 0, roll = 0) {
    const mesh = this.parts[name]
    if (!mesh) return
    this.local.makeTranslation(x, y, z)
    if (turn || roll) this.local.multiply(this.swing.makeRotationFromEuler(new THREE.Euler(turn, 0, roll)))
    if (below) this.local.multiply(this.swing.makeTranslation(0, -below, 0))
    mesh.setMatrixAt(n, this.local.premultiply(this.root))
  }

  /** stride: how far along the running cycle, pace: 0 standing to 1 running, reach: 0 arms down to 1 up. */
  place(n: number, x: number, y: number, z: number, facing: number, stride: number, pace: number, reach = 0) {
    const size = this.list[n].size ?? 1
    const bob = Math.abs(Math.sin(stride)) * 0.09 * pace
    this.root.compose(this.v.set(x, y + bob * size, z), this.q.setFromAxisAngle(this.up, facing), this.s.setScalar(size))
    const leg = Math.sin(stride) * 0.95 * pace
    this.put('legL', n, -0.12, 0.38, 0, leg, 0.18)
    this.put('legR', n, 0.12, 0.38, 0, -leg, 0.18)
    this.put('shorts', n, 0, 0.46, 0)
    this.put('shirt', n, 0, 0.76, 0, pace * 0.08)
    this.put('armL', n, -0.31, 0.94, 0, -leg * 0.8 - reach * 2.7, 0.16, -0.12)
    this.put('armR', n, 0.31, 0.94, 0, leg * 0.8 - reach * 2.7, 0.16, 0.12)
    this.put('racket', n, 0.34, 0.94, 0.04, leg * 0.8 - reach * 2.7 - 0.7, 0.52, 0.1)
    this.put('head', n, 0, 1.24, 0)
    this.put('hair', n, 0, 1.46, -0.03)
  }

  done() {
    for (const mesh of Object.values(this.parts)) mesh.instanceMatrix.needsUpdate = true
  }
}
