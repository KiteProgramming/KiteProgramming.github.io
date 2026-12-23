import * as THREE from 'three'
import { Balloon } from './balloon'
import { Bridge } from './bridge'
import { Career } from './career'
import { Cat } from './cat'
import { Court } from './court'
import { Figure } from './figure'
import { Island } from './island'
import { Life } from './life'
import { Pier } from './pier'
import { Pitch } from './pitch'
import { spots } from './spots'
import { BALLOONS, BRIDGE, CAPE, COURT, MAP, PIER, PITCH, STREET, stops } from './stops'
import { Street } from './street'
import { Weather } from './weather'

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** The part of the screen the text leaves free: where its middle is (0 is the middle of the screen) and how wide it is. */
export interface Room {
  middle: number
  width: number
}

export interface Options {
  /** people who asked their device for less motion get a calm picture */
  still: boolean
  /** what is written under each balloon */
  tools: string[]
}

/** A point in the world that shows up at x, y from the middle of the free room (-1 to 1) when the camera is at the given stop. */
function hang(stop: number, x: number, y: number, far: number, tall = false) {
  const { eye, at, fov } = stops[stop]
  const camera = tall ? new THREE.PerspectiveCamera(63, 0.46) : new THREE.PerspectiveCamera(fov, 16 / 9)
  camera.position.set(...eye)
  camera.lookAt(...at)
  camera.updateMatrixWorld()
  const ray = new THREE.Vector3(x, y, 0.5).unproject(camera).sub(camera.position).normalize()
  return camera.position.clone().addScaledVector(ray, far)
}

/** One balloon per group of tools: where it hangs on the screen at sunset, and how far away it is. */
const fleet: { colours: string[]; x: number; y: number; far: number; size: number }[] = [
  { colours: ['#e4382b', '#f7f3ea'], x: 0.08, y: 0.12, far: 19, size: 1 },
  { colours: ['#1f5fa8', '#7fd0e6'], x: 0.47, y: 0.28, far: 31, size: 1.15 },
  { colours: ['#f7b52c', '#ffd878', '#e4572b'], x: -0.28, y: 0.36, far: 35, size: 1.15 },
  { colours: ['#2f9a92', '#f7f3ea'], x: -0.48, y: -0.12, far: 45, size: 1.2 },
  { colours: ['#8d62b8', '#c8a9e6'], x: -0.18, y: -0.16, far: 58, size: 1.3 },
  { colours: ['#d0427c', '#ffd0e0'], x: 0.29, y: -0.22, far: 44, size: 1.1 },
  { colours: ['#10243e', '#f7b52c'], x: -0.35, y: -0.44, far: 68, size: 1.35 },
]

export class World {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(35, 1, 0.5, 900)
  readonly tasos = new Figure()
  readonly bridge = new Bridge()
  readonly street = new Street()
  readonly career = new Career()
  /** where his face is on the screen, in pixels, for the speech bubble */
  readonly bubble = { x: 0, y: 0, stop: -1 }
  onGoal = () => {}
  private readonly build = { value: 0 }
  private readonly island: Island
  private readonly weather: Weather
  private readonly pitch = new Pitch()
  private readonly court = new Court()
  private readonly pier: Pier
  private readonly life = new Life()
  private readonly cat = new Cat().at(spots.cape.x + 1.7, 3, spots.cape.z - 0.95, 1.05, 1.2)
  private readonly balloons: { it: Balloon; home: THREE.Vector3 }[]
  /** the one that hangs over the island in the morning, with a different place for tall screens */
  private readonly far: { it: Balloon; home: THREE.Vector3; tall: THREE.Vector3 }
  private readonly pointer = { x: 0, y: 0 }
  private readonly drift = { x: 0, y: 0 }
  private readonly eye = new THREE.Vector3()
  private readonly at = new THREE.Vector3()
  private readonly tmp = new THREE.Vector3()
  private time = 0
  private tour = 0
  private show = 0
  /** the stop Tasos is at, and where he is on the high street */
  private here = CAPE
  private walk = { x: spots.street.x, way: 1 }
  private welcomed = false
  private size = { w: 1, h: 1 }
  /** phones and small tablets: the scene sits above the text instead of beside it */
  small = false
  /** and how far down the first scene moves there, as a part of the height */
  low = 0
  rooms: Room[] = stops.map(() => ({ middle: 0.2, width: 0.6 }))

  constructor(canvas: HTMLCanvasElement, private readonly options: Options) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: import.meta.env.DEV, powerPreference: 'high-performance' })
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.toneMappingExposure = 1.0
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap

    this.island = new Island(this.build)
    this.weather = new Weather(this.scene, this.island.seaTexture(), this.build)
    this.pier = new Pier(this.build)
    this.balloons = fleet.map((f, n) => {
      const it = new Balloon(f.colours, options.tools[n])
      it.group.userData.size = f.size
      return { it, home: hang(BALLOONS, f.x, f.y, f.far) }
    })
    this.far = { it: new Balloon(['#e4382b', '#f7f3ea']), home: hang(CAPE, 0.35, 0.26, 43), tall: hang(CAPE, 0.72, 0.06, 48, true) }
    this.far.it.group.userData.size = 1.5
    this.scene.add(this.island.group, this.weather.group, this.pier.group, this.life.group, this.cat.group, this.tasos.group, this.tasos.dust)
    this.scene.add(this.pitch.group, this.court.group, this.street.group, this.bridge.group, this.career.group, this.far.it.group)
    for (const b of this.balloons) this.scene.add(b.it.group)
    this.pitch.onGoal = () => {
      if (this.here !== PITCH) return
      this.tasos.jump()
      this.onGoal()
    }
    if (options.still) {
      this.build.value = 1
      this.time = 8
    }
    // prepare every material now, so nothing stutters when a place first comes into view
    this.renderer.compile(this.scene, this.camera)
  }

  resize(w: number, h: number, ratio: number) {
    this.size = { w, h }
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(w, h, false)
  }

  /**
   * On a small screen his face has to fit between the headline and the text under it, with room above his head for
   * what he says. Takes the end of the headline and the start of the text, in pixels from the top.
   */
  between(headline: number, text: number) {
    const { w, h } = this.size
    const block = (w * this.rooms[CAPE].width) / stops[CAPE].wide
    const hair = h / 2 - 0.6 * block
    this.low = (Math.min(Math.max(hair, headline + 56), text - 2.1 * block) - hair) / h
  }

  /** The angle a stop needs so that its scene fits next to the text, or above it on a small screen. */
  private lens(stop: number) {
    const { eye, at, fov, wide } = stops[stop]
    const away = Math.hypot(eye[0] - at[0], eye[1] - at[1], eye[2] - at[2])
    const free = (this.size.w / this.size.h) * this.rooms[stop].width
    const need = 2 * Math.atan(wide / 2 / away / free) * (180 / Math.PI)
    return Math.min(74, Math.max(fov, need))
  }

  /** Where we are on the tour: 0 is the first stop, 1 the second, and so on. */
  go(tour: number) {
    this.tour = clamp(tour, 0, stops.length - 1)
  }

  point(x: number, y: number) {
    this.pointer.x = x
    this.pointer.y = y
  }

  advance(dt: number) {
    this.time += dt
    const t = this.time
    const { still } = this.options
    const { small } = this
    if (!still) this.build.value = clamp(this.build.value + dt / 3.4)
    this.drift.x += (this.pointer.x - this.drift.x) * (1 - Math.exp(-3 * dt))
    this.drift.y += (this.pointer.y - this.drift.y) * (1 - Math.exp(-3 * dt))

    const i = Math.min(stops.length - 2, Math.floor(this.tour))
    const [a, b] = [stops[i], stops[i + 1]]
    const k = ease(this.tour - i)
    const lift = Math.sin(k * Math.PI) * b.arc
    this.eye.set(mix(a.eye[0], b.eye[0], k), mix(a.eye[1], b.eye[1], k) + lift, mix(a.eye[2], b.eye[2], k))
    this.at.set(mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k), mix(a.at[2], b.at[2], k))
    const hour = mix(a.hour, b.hour, k)
    let reach = mix(a.reach, b.reach, k)
    let fov = mix(this.lens(i), this.lens(i + 1), k)

    // the first seconds: from high above the sea, where the island takes shape, down to the cape
    const intro = still ? 0 : (1 - ease(clamp((t - 0.9) / 2.7))) * clamp(1 - this.tour * 3)
    if (intro > 0) {
      this.tmp.set(34, 104, 92)
      this.eye.lerp(this.tmp, intro)
      this.tmp.set(4, 0, 6)
      this.at.lerp(this.tmp, intro)
      reach = mix(reach, 78, intro)
      fov = mix(fov, 40, intro)
    }

    // the camera breathes a little and leans with the pointer
    const away = this.eye.distanceTo(this.at)
    if (!still) {
      this.tmp.subVectors(this.at, this.eye).normalize().cross(this.camera.up).normalize()
      this.eye.addScaledVector(this.tmp, (this.drift.x * 0.05 + Math.sin(t * 0.21) * 0.012) * away)
      this.eye.y += (this.drift.y * 0.03 + Math.sin(t * 0.27) * 0.006) * away
    }
    this.camera.position.copy(this.eye)
    this.camera.lookAt(this.at)
    const { w, h } = this.size
    const side = mix(this.rooms[i].middle, this.rooms[i + 1].middle, k)
    // on a small screen the scene moves up to make room for the text, but less at the pier, where the page ends with him
    const up = small ? mix(-this.low, mix(0.17, 0.09, clamp((this.tour - PIER) * 1.5 + 1)), clamp(this.tour * 1.5)) : 0
    this.camera.fov = fov
    this.camera.aspect = w / h
    this.camera.setViewOffset(w, h, -side * w, up * h, w, h)
    this.camera.updateMatrixWorld()

    this.weather.set(hour, this.eye, this.at, reach, t, dt)
    this.places(t, dt)
    this.sky(t, dt)
    this.people(t, dt)
    this.life.update(t, this.tour > BRIDGE + 1.5)
    this.pier.update(t)
    this.cat.update(t)
    this.island.wheels.forEach((wheel, n) => (wheel.rotation.z = -t * (1.7 + n * 0.23) * (1 + this.drift.x * 0.6)))
  }

  /** Every place on the tour builds itself as the camera arrives and packs itself up again behind it. */
  private places(t: number, dt: number) {
    const map = Math.abs(this.tour - MAP) < 0.6
    const visit = (place: { group: THREE.Group; build: { value: number }; update(t: number, dt: number): void }, stop: number) => {
      const near = Math.abs(this.tour - stop) < 0.62 || (map && stop < MAP)
      place.build.value = this.options.still ? (near ? 1 : 0) : clamp(place.build.value + (near ? dt / 1.7 : -dt / 0.9))
      place.group.visible = place.build.value > 0
      if (place.group.visible) place.update(t, dt)
    }
    visit(this.pitch, PITCH)
    visit(this.court, COURT)
    visit(this.street, STREET)
    visit(this.bridge, BRIDGE)
    visit(this.career, MAP)
  }

  /** Tasos jumps ahead to the stop the camera is flying to. */
  private people(t: number, dt: number) {
    const { still } = this.options
    const { tasos } = this
    if (!this.welcomed) {
      if (!still && t < (this.tour < 0.5 ? 2.5 : 0.7)) return
      this.welcomed = true
      this.settle(Math.round(this.tour))
    }
    const goal = Math.abs(this.tour - this.here) > 0.52 ? Math.round(this.tour) : this.here
    if (goal !== this.here) {
      tasos.leave(still)
      if (tasos.away) this.settle(goal)
    }

    const spot = stops[this.here].tasos
    let [x, y, z] = spot.p
    let { turn } = spot
    let pace = 0
    const aim = { x: this.pointer.x, y: this.pointer.y }
    if (this.here === PITCH) {
      aim.x = this.pitch.play * 0.9
      aim.y = 0.1
    } else if (this.here === COURT) {
      aim.x = this.court.play * 1.15
      aim.y = -0.5
    } else if (this.here === STREET) {
      // a stroll, or a run to the shop someone is pointing at
      const door = this.street.door
      const to = door ?? spots.street.x + this.walk.way * 11
      const gap = to - this.walk.x
      const speed = door === null ? 1.5 : 7
      if (Math.abs(gap) > 0.15) {
        this.walk.x += Math.sign(gap) * Math.min(Math.abs(gap), speed * dt)
        pace = door === null ? 0.45 : 1
        turn = Math.sign(gap) * 1.35
      } else if (door === null) this.walk.way *= -1
      else if (this.walk.way !== 0) tasos.greet(0.6)
      x = this.walk.x
    } else if (this.here === MAP) aim.y = 2.2
    else if (this.here === BALLOONS) {
      const { it } = this.balloons[0]
      ;[x, y, z] = it.group.position.toArray()
      y += Balloon.floor * it.group.scale.y + 0.2
      turn = Math.atan2(this.camera.position.x - x, this.camera.position.z - z)
    }
    tasos.update(t, dt, aim, this.drift.x * 0.75, pace)
    this.turn += Math.atan2(Math.sin(turn - this.turn), Math.cos(turn - this.turn)) * (1 - Math.exp(-9 * dt))
    tasos.stand(x, y, z, this.turn, spot.size, dt)

    const p = this.tmp.copy(tasos.face).project(this.camera)
    this.bubble.x = (p.x * 0.5 + 0.5) * this.size.w
    this.bubble.y = (0.5 - p.y * 0.5) * this.size.h
    this.bubble.stop = tasos.landed && Math.abs(this.tour - this.here) < 0.3 ? this.here : -1
  }

  private turn = 0

  private settle(stop: number) {
    const { tasos } = this
    const { pose, prop, turn } = stops[stop].tasos
    this.here = stop
    this.turn = turn
    tasos.pose = pose
    tasos.hold(prop)
    tasos.arrive(this.options.still)
    if (stop !== STREET) tasos.greet(stop === CAPE || stop === PIER ? 4.6 : 2.6)
  }

  /** At sunset a balloon goes up for every group of tools. */
  private sky(t: number, dt: number) {
    const near = Math.abs(this.tour - BALLOONS) < 0.62
    this.show = this.options.still ? (near ? 1 : 0) : clamp(this.show + (near ? dt / 2.4 : -dt / 1.4))
    this.balloons.forEach(({ it, home }, n) => {
      const on = ease(clamp(this.show * 1.6 - n * 0.09))
      it.group.visible = on > 0.005
      if (!it.group.visible) return
      this.tmp.copy(home)
      this.tmp.y -= (1 - on) * 34
      it.update(t, dt, this.tmp, n * 1.7, this.camera.position)
    })
    const { it, home, tall } = this.far
    it.group.visible = this.tour < 0.9
    if (it.group.visible) {
      const up = this.options.still ? 1 : ease(clamp((t - 1.6) / 4))
      this.tmp.copy(this.small ? tall : home)
      this.tmp.y -= (1 - up) * 14
      it.update(t, dt, this.tmp, 3)
    }
  }

  /** Lifts the balloon of one group of tools. */
  lift(n: number) {
    this.balloons.forEach((b, i) => (b.it.lit = i === n))
  }

  shadows(on: boolean) {
    if (on === this.renderer.shadowMap.enabled) return
    this.renderer.shadowMap.enabled = on
    this.weather.sun.castShadow = on
  }

  draw() {
    this.renderer.render(this.scene, this.camera)
  }
}
