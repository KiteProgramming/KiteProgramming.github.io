// The coastline of Cyprus as longitude and latitude, and the grid the 3D world is built on.
// The island and the small map in the corner both come from this one outline.

type LonLat = readonly [number, number]

export const coast: LonLat[] = [
  [32.27, 35.1], [32.3, 35.02], [32.32, 34.93], [32.39, 34.83], [32.41, 34.755], [32.49, 34.715],
  [32.58, 34.68], [32.66, 34.655], [32.73, 34.645], [32.8, 34.665], [32.87, 34.67], [32.925, 34.65],
  [32.935, 34.575], [32.99, 34.565], [33.035, 34.56], [33.03, 34.64], [33.06, 34.685], [33.15, 34.705],
  [33.27, 34.715], [33.35, 34.735], [33.47, 34.775], [33.605, 34.815], [33.64, 34.87], [33.64, 34.935],
  [33.72, 34.975], [33.8, 34.965], [33.865, 34.94], [33.95, 34.97], [34.03, 34.98], [34.085, 34.96],
  [34.08, 35.02], [34.0, 35.07], [33.955, 35.12], [33.91, 35.2], [33.93, 35.28], [34.0, 35.33],
  [34.12, 35.4], [34.25, 35.46], [34.38, 35.545], [34.5, 35.62], [34.595, 35.695], [34.54, 35.675],
  [34.42, 35.605], [34.27, 35.555], [34.1, 35.49], [33.93, 35.435], [33.75, 35.405], [33.55, 35.36],
  [33.32, 35.345], [33.12, 35.36], [32.98, 35.37], [32.92, 35.405], [32.945, 35.31], [32.95, 35.22],
  [32.9, 35.165], [32.8, 35.145], [32.68, 35.185], [32.55, 35.17], [32.48, 35.09], [32.42, 35.045],
  [32.34, 35.065],
]

const LON0 = 33.35
const LAT0 = 35.1
/** One block is roughly 1.6 km across. */
const PER_LON = 56
const PER_LAT = 68.4

export const toX = (lon: number) => (lon - LON0) * PER_LON
export const toZ = (lat: number) => (LAT0 - lat) * PER_LAT

export const outline = coast.map(([lon, lat]) => [toX(lon), toZ(lat)] as const)

export function onLand(x: number, z: number): boolean {
  let inside = false
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i]
    const [xj, zj] = outline[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside
  }
  return inside
}

export const places = {
  nicosia: [toX(33.36), toZ(35.17)],
  limassol: [toX(33.045), toZ(34.7)],
  larnaca: [toX(33.6), toZ(34.92)],
  paphos: [toX(32.45), toZ(34.79)],
  famagusta: [toX(33.92), toZ(35.12)],
  kyrenia: [toX(33.32), toZ(35.325)],
  olympus: [toX(32.87), toZ(34.935)],
} as const
