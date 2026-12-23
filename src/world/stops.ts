import type { Vec3 } from './boxes'
import type { Pose, Prop } from './figure'
import { spots } from './spots'

// The tour. Each stop says where the camera stands, what time of day it is and what Tasos is up to.

export interface Stop {
  eye: Vec3
  at: Vec3
  fov: number
  /** how much of the scene has to fit in the free part of the screen, in blocks */
  wide: number
  hour: number
  /** how much ground needs shadows */
  reach: number
  /** how high the camera climbs on the way here */
  arc: number
  tasos: { p: Vec3; turn: number; size: number; pose: Pose; prop: Prop }
}

const { cape, pier, pitch, court, street, provider, shop } = spots
const bridge = { x: (provider.x + shop.x) / 2, z: (provider.z + shop.z) / 2 }

export const CAPE = 0
export const PITCH = 1
export const COURT = 2
export const STREET = 3
export const BRIDGE = 4
export const MAP = 5
export const BALLOONS = 6
export const PIER = 7

export const stops: Stop[] = [
  // the cape in the morning
  {
    eye: [cape.x + 13.4, 5.3, cape.z + 5.7], at: [cape.x, 7.25, cape.z], fov: 36, wide: 8, hour: 0, reach: 26, arc: 0,
    tasos: { p: [cape.x, 3, cape.z], turn: 1.22, size: 1, pose: 'stand', prop: 'laptop' },
  },
  // NoveltySports: he is on the touchline
  {
    eye: [pitch.x + 5, 22, pitch.z + 40], at: [pitch.x + 0.4, 4.4, pitch.z - 1], fov: 34, wide: 27, hour: 0.5, reach: 30, arc: 10,
    tasos: { p: [pitch.x - 1.5, 2, pitch.z + 11.2], turn: 0.3, size: 0.82, pose: 'stand', prop: null },
  },
  // Padel Club League: he is the umpire
  {
    eye: [court.x + 10, 12, court.z + 25], at: [court.x + 0.2, 4.9, court.z], fov: 34, wide: 19, hour: 0.85, reach: 24, arc: 8,
    tasos: { p: [court.x, 4.02, court.z - 3.9], turn: 0, size: 0.5, pose: 'sit', prop: null },
  },
  // the high street: he walks from shop to shop
  {
    eye: [street.x + 3.4, 9.5, street.z + 40], at: [street.x + 0.6, 4.7, street.z], fov: 34, wide: 30, hour: 1, reach: 30, arc: 10,
    tasos: { p: [street.x, 1.15, street.z + 1.1], turn: 0, size: 0.56, pose: 'walk', prop: null },
  },
  // the payments bridge: he built it, so he wears the helmet
  {
    eye: [bridge.x + 1.4, 11, bridge.z + 38], at: [bridge.x + 0.4, 3.8, bridge.z], fov: 34, wide: 29, hour: 1.2, reach: 30, arc: 12,
    tasos: { p: [shop.x + 2.6, 2, shop.z + 3.2], turn: -0.4, size: 0.62, pose: 'stand', prop: 'helmet' },
  },
  // the whole island, with Tasos wading beside it
  {
    eye: [0, 134, 108], at: [0, 0, 9], fov: 36, wide: 112, hour: 1.3, reach: 84, arc: 6,
    tasos: { p: [9, -5.5, 51], turn: -0.1, size: 5, pose: 'stand', prop: null },
  },
  // the balloons at sunset: he rides in the nearest one
  {
    eye: [-40, 24, -4], at: [-88, 25.4, 13.5], fov: 46, wide: 24, hour: 2.0, reach: 34, arc: 12,
    tasos: { p: [0, 0, 0], turn: 0, size: 0.44, pose: 'stand', prop: null },
  },
  // the pier at night
  {
    eye: [pier.x + 7.4, 4.4, pier.z + 18], at: [pier.x + 0.4, 4.6, pier.z + 4], fov: 36, wide: 9, hour: 3, reach: 26, arc: 26,
    tasos: { p: [pier.x + 0.3, 1.7, pier.z + 4.38], turn: 0.4, size: 1, pose: 'sit', prop: 'typing' },
  },
]
