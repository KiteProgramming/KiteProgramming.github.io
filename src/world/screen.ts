import * as THREE from 'three'
import { boxesMesh, type Build } from './boxes'

// Giant phones and laptops that show real pictures of the products.

const loader = new THREE.TextureLoader()

function picture(url: string, w: number, h: number) {
  const material = new THREE.MeshBasicMaterial({ color: '#dfe9f0', fog: false, toneMapped: false })
  loader.load(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    material.map = t
    material.color.set('#ffffff')
    material.needsUpdate = true
  })
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), material)
}

/** A phone standing on the ground, w wide. */
export function phone(url: string, w: number, ratio: number, build: Build) {
  const h = w * ratio
  const g = new THREE.Group()
  g.add(
    boxesMesh(
      [
        { p: [0, h / 2 + 0.3, 0], s: [w + 0.34, h + 0.34, 0.42], c: '#10243e', b: 0.16, o: 0.4 },
        { p: [w / 2 + 0.2, h * 0.7, 0], s: [0.1, 0.9, 0.2], c: '#33506f', o: 0.5 },
        { p: [0, 0.1, 0.1], s: [w * 0.8, 0.3, 1.1], c: '#33506f', o: 0.3 },
      ],
      build,
    ),
  )
  const face = picture(url, w, h)
  face.position.set(0, h / 2 + 0.3, 0.225)
  g.add(face)
  return { group: g, face }
}

/** A wide screen on two legs, like the one at a stadium. */
export function board(url: string, w: number, ratio: number, lift: number, build: Build) {
  const h = w * ratio
  const g = new THREE.Group()
  const y = lift + h / 2
  g.add(
    boxesMesh(
      [
        { p: [0, y, 0], s: [w + 0.4, h + 0.4, 0.4], c: '#10243e', b: 0.12, o: 0.45 },
        { p: [-w * 0.34, lift / 2, -0.06], s: [0.34, lift, 0.34], c: '#33506f', o: 0.25 },
        { p: [w * 0.34, lift / 2, -0.06], s: [0.34, lift, 0.34], c: '#33506f', o: 0.25 },
      ],
      build,
    ),
  )
  const face = picture(url, w, h)
  face.position.set(0, y, 0.215)
  g.add(face)
  return { group: g, face }
}
