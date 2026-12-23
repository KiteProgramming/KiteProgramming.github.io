import * as THREE from 'three'

// Painted signs: text drawn once onto a picture, then hung in the world.

export function sign(text: string, w: number, h: number, ink: string, paper: string | null, size = 0.62) {
  const px = 128
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * px)
  canvas.height = Math.round(h * px)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const draw = () => {
    const c = canvas.getContext('2d')!
    c.clearRect(0, 0, canvas.width, canvas.height)
    if (paper) {
      c.fillStyle = paper
      c.fillRect(0, 0, canvas.width, canvas.height)
    }
    c.fillStyle = ink
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    let points = canvas.height * size
    const face = (p: number) => `800 ${p}px "Archivo Variable", system-ui, sans-serif`
    c.font = face(points)
    const wide = c.measureText(text).width
    if (wide > canvas.width * 0.9) points *= (canvas.width * 0.9) / wide
    c.font = face(points)
    c.fillText(text, canvas.width / 2, canvas.height * 0.53)
    texture.needsUpdate = true
  }
  draw()
  document.fonts?.load('800 40px "Archivo Variable"').then(draw, () => {})
  // a little of its own light, so a sign can still be read when the sun is behind it
  const material = new THREE.MeshStandardMaterial({ map: texture, transparent: !paper, roughness: 0.8, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.4 })
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), material)
}
