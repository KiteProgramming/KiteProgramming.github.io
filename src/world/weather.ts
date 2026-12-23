import * as THREE from 'three'
import { boxesMesh, glow, hash, type Box, type Build } from './boxes'
import { spots } from './spots'

// One day on the island. The tour starts in the morning and ends at night.

interface Moment {
  at: number
  top: string
  mid: string
  low: string
  sun: string
  dir: [number, number, number]
  power: number
  sky: string
  ground: string
  fill: number
  deep: string
  shallow: string
  foam: string
  cloud: string
  shine: number
  stars: number
  lamps: number
}

const dusk = { top: '#2b3f86', mid: '#9d6f9f', low: '#f0a184', sun: '#ff9d6b', sky: '#a487b8', ground: '#4d3f55', fill: 1.05, deep: '#25467f', shallow: '#b58aa0', foam: '#ffd9c4', cloud: '#c99bb0', shine: 0, stars: 0.35, lamps: 1.1 }
const moon: [number, number, number] = [0.62, 0.55, 0.5]

const day: Moment[] = [
  { at: 0, top: '#2c8fe0', mid: '#7cc6f2', low: '#e3f5f7', sun: '#fff0d2', dir: [0.62, 0.6, 0.5], power: 3.1, sky: '#d3ecff', ground: '#cdb98c', fill: 1.35, deep: '#1584bd', shallow: '#58dcd2', foam: '#ffffff', cloud: '#ffffff', shine: 0.5, stars: 0, lamps: 0 },
  { at: 1, top: '#1f7fd6', mid: '#69bdf0', low: '#dbf3f8', sun: '#fff7e6', dir: [0.34, 0.86, 0.42], power: 3.3, sky: '#d8efff', ground: '#cfc096', fill: 1.3, deep: '#0f7cb8', shallow: '#4fdcd6', foam: '#ffffff', cloud: '#ffffff', shine: 0.35, stars: 0, lamps: 0 },
  { at: 2, top: '#4a6fc0', mid: '#f0a68a', low: '#ffdf9e', sun: '#ffb765', dir: [-0.88, 0.13, 0.42], power: 3.6, sky: '#ffcdb0', ground: '#a87c5e', fill: 1.05, deep: '#3a6ea6', shallow: '#f2b592', foam: '#fff1d8', cloud: '#ffe0cf', shine: 1.5, stars: 0, lamps: 0.55 },
  // the sun goes under, then the moon takes over from the other side
  { at: 2.5, ...dusk, dir: [-0.9, -0.08, 0.42], power: 0 },
  { at: 2.501, ...dusk, dir: moon, power: 0 },
  { at: 3, top: '#070f2b', mid: '#142a5e', low: '#38598f', sun: '#a9c2ff', dir: moon, power: 1.15, sky: '#3f5a99', ground: '#1b2440', fill: 1.05, deep: '#0a1f45', shallow: '#1f5a82', foam: '#a9c9ee', cloud: '#5a74ab', shine: 0.7, stars: 1, lamps: 1.7 },
]

const colours = ['top', 'mid', 'low', 'sun', 'sky', 'ground', 'deep', 'shallow', 'foam', 'cloud'] as const
type ColourKey = (typeof colours)[number]
const parsed = day.map((m) => Object.fromEntries(colours.map((k) => [k, new THREE.Color(m[k])])) as Record<ColourKey, THREE.Color>)

const NOISE = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`

export class Weather {
  readonly group = new THREE.Group()
  readonly sun = new THREE.DirectionalLight()
  readonly now = Object.fromEntries(colours.map((k) => [k, new THREE.Color()])) as Record<ColourKey, THREE.Color>
  private readonly fill = new THREE.HemisphereLight()
  /** a soft light from behind the camera, so faces never go black against the sun */
  private readonly front = new THREE.DirectionalLight()
  private readonly sunDir = new THREE.Vector3()
  private readonly other = new THREE.Vector3()
  private readonly uniforms
  private readonly clouds: THREE.Mesh[] = []
  private readonly fog: THREE.Fog

  constructor(scene: THREE.Scene, coast: { texture: THREE.Texture; bounds: THREE.Vector4 }, build: Build) {
    this.uniforms = {
      uTime: { value: 0 },
      uTop: { value: this.now.top },
      uMid: { value: this.now.mid },
      uLow: { value: this.now.low },
      uSun: { value: this.now.sun },
      uSunDir: { value: this.sunDir },
      uDeep: { value: this.now.deep },
      uShallow: { value: this.now.shallow },
      uFoam: { value: this.now.foam },
      uShine: { value: 0 },
      uStars: { value: 0 },
      uHigh: { value: 0 },
      uCoast: { value: coast.texture },
      uBounds: { value: coast.bounds },
      uBuild: build,
      uCape: { value: new THREE.Vector2(spots.cape.x, spots.cape.z) },
    }
    this.fog = new THREE.Fog(0xffffff, 70, 330)
    scene.fog = this.fog
    this.group.add(this.sun, this.sun.target, this.fill, this.front, this.front.target, this.dome(), this.water())
    this.addClouds()

    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.bias = -0.0004
    this.sun.shadow.normalBias = 0.04
    this.sun.shadow.camera.near = 1
  }

  private dome() {
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `
        varying vec3 vDir; uniform vec3 uTop, uMid, uLow, uSun, uSunDir; uniform float uStars, uTime;
        ${NOISE}
        void main() {
          vec3 d = normalize(vDir);
          float h = max(d.y, 0.);
          vec3 c = mix(uLow, uMid, smoothstep(0., .2, h));
          c = mix(c, uTop, smoothstep(.12, .72, h));
          float s = max(dot(d, normalize(uSunDir)), 0.);
          c += uSun * (pow(s, 40.) * .24 + pow(s, 6.) * .12) * (1. - uStars * .6);
          c = mix(c, uSun * 1.35, smoothstep(.99785, .9983, s));
          vec2 g = vec2(atan(d.z, d.x) * 60., d.y * 95.);
          float star = step(.9865, hash(floor(g))) * smoothstep(.42, .1, length(fract(g) - .5));
          c += star * uStars * smoothstep(.04, .3, h) * (.55 + .45 * sin(uTime * 1.7 + hash(floor(g) + 7.) * 40.));
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(560, 40, 24), material)
    mesh.renderOrder = -2
    mesh.frustumCulled = false
    mesh.onBeforeRender = (_r, _s, camera) => mesh.position.setFromMatrixPosition(camera.matrixWorld)
    return mesh
  }

  /** The sea is tiled like the land, with surf that rolls in along the real coastline. */
  private water() {
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        varying vec3 vW; uniform float uTime, uShine, uHigh; uniform sampler2D uCoast; uniform vec4 uBounds; uniform float uBuild; uniform vec2 uCape;
        uniform vec3 uDeep, uShallow, uFoam, uLow, uMid, uSun, uSunDir;
        ${NOISE}
        void main() {
          vec2 p = vW.xz;
          float away = distance(vW, cameraPosition);
          float far = smoothstep(45., 120., away);
          vec2 q = mix(floor(p + .5), p, far);
          vec2 uv = (q - uBounds.xy) / uBounds.zw;
          vec2 in01 = smoothstep(vec2(-.02), vec2(.02), uv) * smoothstep(vec2(1.02), vec2(.98), uv);
          float land = mix(25.5, texture2D(uCoast, clamp(uv, 0., 1.)).r * 25.5, in01.x * in01.y);
          float wave = noise(q * .17 + vec2(uTime * .33, uTime * .21)) * .6 + noise(q * .47 - vec2(uTime * .5, 0.)) * .4;
          vec3 c = mix(uShallow, uDeep, smoothstep(.05, 1., land / 10.5 + (wave - .5) * .42));
          c *= .92 + .17 * wave + (hash(floor(p + .5)) - .5) * .07 * (1. - far);
          float ring = sin(land * 2.2 + uTime * 1.25 + wave * 2.6);
          float surf = smoothstep(.66, .92, ring) * smoothstep(4.8, .8, land) + smoothstep(1.25, .8, land);
          c = mix(c, uFoam, clamp(surf, 0., 1.) * .86);
          // under the island: shallow water at first, then earth, seen through the gaps between the blocks
          float there = smoothstep(0., .12, uBuild - min(1., distance(p, uCape) / 118.) * .72);
          c = mix(mix(uShallow * (.94 + wave * .12), uFoam * vec3(.42, .36, .24), there), c, smoothstep(.05, .3, land));
          vec2 f = abs(fract(p + .5) - .5);
          float inside = smoothstep(.5, .45, max(f.x, f.y));
          c *= mix(.89, 1., max(inside, smoothstep(12., 44., away)));
          vec3 v = normalize(cameraPosition - vW);
          vec3 n = normalize(vec3((noise(q * .8 + uTime * .6) - .5) * .34, 1., (noise(q * .8 + 17. - uTime * .5) - .5) * .34));
          c = mix(c, uMid, pow(1. - max(v.y, 0.), 5.) * .45);
          c += uSun * pow(max(dot(reflect(-normalize(uSunDir), n), v), 0.), 70.) * uShine;
          c = mix(c, uLow, smoothstep(80., 330., away - uHigh * 1.3));
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100).rotateX(-Math.PI / 2), material)
    mesh.position.y = 0.52
    mesh.renderOrder = -1
    return mesh
  }

  private addClouds() {
    for (let n = 0; n < 13; n++) {
      const boxes: Box[] = []
      const count = 7 + Math.floor(hash(n, 1, 61) * 7)
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5
        const s = (1 - Math.abs(t) * 1.25) * 3.1 + 1.3
        boxes.push({
          p: [t * 17 + (hash(n, i, 62) - 0.5) * 2.4, s * 0.32 + hash(n, i, 63) * 0.9, (hash(n, i, 64) - 0.5) * 5],
          s: [s * 1.25, s * 0.86, s * 1.1],
          c: '#ffffff',
          b: 0.28,
        })
      }
      const cloud = boxesMesh(boxes, { value: 1 }, true)
      const m = cloud.material as THREE.MeshStandardMaterial
      m.emissive = this.now.cloud
      m.emissiveIntensity = 0.42
      m.color = this.now.cloud
      m.fog = true
      cloud.castShadow = cloud.receiveShadow = false
      const a = hash(n, 2, 65) * Math.PI * 2
      const r = 62 + hash(n, 3, 66) * 95
      cloud.position.set(Math.cos(a) * r, 25 + hash(n, 4, 67) * 17, Math.sin(a) * r)
      cloud.userData.size = 0.85 + hash(n, 5, 68) * 0.8
      cloud.userData.speed = 0.5 + hash(n, 6, 69) * 0.7
      this.clouds.push(cloud)
      this.group.add(cloud)
    }
  }

  /** hour: 0 morning, 1 noon, 2 evening, 3 night. reach: how much ground the shadows have to cover. */
  set(hour: number, eye: THREE.Vector3, focus: THREE.Vector3, reach: number, time: number, dt: number) {
    const high = Math.max(0, eye.y - 12)
    let a = 0
    while (a < day.length - 2 && hour >= day[a + 1].at) a++
    const b = a + 1
    const t = Math.min(1, (hour - day[a].at) / (day[b].at - day[a].at))
    for (const k of colours) this.now[k].copy(parsed[a][k]).lerp(parsed[b][k], t)
    const mix = (k: 'power' | 'fill' | 'shine' | 'stars' | 'lamps') => day[a][k] + (day[b][k] - day[a][k]) * t
    this.sunDir.fromArray(day[a].dir).lerp(this.other.fromArray(day[b].dir), t).normalize()
    this.sun.color.copy(this.now.sun)
    this.sun.intensity = mix('power')
    this.sun.target.position.copy(focus)
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 60 + reach)
    const c = this.sun.shadow.camera
    if (Math.abs(c.right - reach) > 0.5) {
      c.left = c.bottom = -reach
      c.right = c.top = reach
      c.far = 120 + reach * 2
      c.updateProjectionMatrix()
    }
    this.fill.color.copy(this.now.sky)
    this.fill.groundColor.copy(this.now.ground)
    this.fill.intensity = mix('fill')
    this.front.position.copy(eye)
    this.front.target.position.copy(focus)
    this.front.color.copy(this.now.sky)
    this.front.intensity = 0.25 + Math.max(0, 1 - Math.abs(hour - 2.1) * 1.4) * 1.1
    this.fog.color.copy(this.now.low)
    this.fog.near = 70 + high * 1.4
    this.fog.far = 330 + high * 2
    this.uniforms.uHigh.value = high
    this.uniforms.uShine.value = mix('shine')
    this.uniforms.uStars.value = Math.max(0, mix('stars') * 1.6 - 0.6)
    this.uniforms.uTime.value = time
    glow.value = mix('lamps')
    // clouds make way when the camera looks down on the island
    const clear = Math.min(1, Math.max(0, (high - 30) / 24))
    for (const c of this.clouds) {
      c.position.x += c.userData.speed * dt
      if (c.position.x > 170) c.position.x = -170
      c.visible = clear < 1
      c.scale.setScalar(c.userData.size * (1 - clear))
    }
  }
}
