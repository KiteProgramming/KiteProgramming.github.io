import { hash, type Box } from './boxes'

// Trees, houses and other small things that repeat across the island.

const pick = <T,>(list: readonly T[], r: number) => list[Math.floor(r * list.length) % list.length]

export function pine(x: number, y: number, z: number, o: number, r = hash(x * 7, z * 13)): Box[] {
  const s = 0.85 + r * 0.45
  const c = pick(['#4a9163', '#559d6b', '#3f8459', '#62a874'], r)
  return [
    { p: [x, y + 0.35 * s, z], s: [0.32, 0.7 * s, 0.32], c: '#7a5a41', o },
    { p: [x, y + 1.05 * s, z], s: [1.55 * s, 0.8 * s, 1.55 * s], c, o: o + 0.02 },
    { p: [x, y + 1.7 * s, z], s: [1.15 * s, 0.7 * s, 1.15 * s], c, o: o + 0.04 },
    { p: [x, y + 2.25 * s, z], s: [0.65 * s, 0.6 * s, 0.65 * s], c: '#7fbd86', o: o + 0.06 },
  ]
}

export function cypress(x: number, y: number, z: number, o: number): Box[] {
  const r = hash(x * 3, z * 5)
  return [
    { p: [x, y + 0.2, z], s: [0.25, 0.4, 0.25], c: '#6d5442', o },
    { p: [x, y + 1.6 + r * 0.3, z], s: [0.72, 2.6 + r * 0.6, 0.72], c: pick(['#3f8559', '#4a9163'], r), o: o + 0.03 },
    { p: [x, y + 3.1 + r * 0.6, z], s: [0.4, 0.5, 0.4], c: '#5ba572', o: o + 0.05 },
  ]
}

export function olive(x: number, y: number, z: number, o: number): Box[] {
  const r = hash(x * 11, z * 3)
  const c = pick(['#8aa36b', '#7f9a66', '#97ad78'], r)
  return [
    { p: [x, y + 0.35, z], s: [0.34, 0.7, 0.34], c: '#87694d', o },
    { p: [x + 0.1, y + 1.1, z], s: [1.5, 0.95, 1.4], c, o: o + 0.03 },
    { p: [x - 0.35, y + 1.6, z + 0.25], s: [0.8, 0.6, 0.8], c: '#a3b884', o: o + 0.05 },
  ]
}

export function palm(x: number, y: number, z: number, o: number, h = 3.4): Box[] {
  const out: Box[] = []
  for (let i = 0; i < 5; i++)
    out.push({ p: [x + i * 0.07, y + (i + 0.5) * (h / 5), z], s: [0.36 - i * 0.02, h / 5, 0.36 - i * 0.02], c: i % 2 ? '#a37c55' : '#93704d', o: o + i * 0.01 })
  const top = [x + 0.35, y + h + 0.1, z]
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const [dx, dz] = [Math.cos(a), Math.sin(a)]
    out.push({ p: [top[0] + dx * 0.65, top[1] + 0.05, top[2] + dz * 0.65], s: [1.3, 0.14, 0.42], r: [0, -a, 0], c: '#4f9a5b', o: o + 0.06 })
    out.push({ p: [top[0] + dx * 1.4, top[1] - 0.3, top[2] + dz * 1.4], s: [0.8, 0.14, 0.34], r: [0, -a, -0.75], c: '#3f8650', o: o + 0.07 })
  }
  return out
}

export function house(x: number, y: number, z: number, o: number): Box[] {
  const r = hash(x * 17, z * 19)
  const [w, d, h] = [1.5 + r * 0.5, 1.5 + hash(x, z, 4) * 0.5, 1.1 + hash(x, z, 5) * 0.7]
  const wall = pick(['#fbf7ee', '#f6efe0', '#fffdf8', '#f3e6cf'], hash(x, z, 6))
  const door = pick(['#2f79b5', '#3a8f8a', '#b5523b'], hash(x, z, 7))
  const roof = pick(['#d9744f', '#e08a5f', '#fbf7ee', '#cf6a48'], hash(x, z, 8))
  return [
    { p: [x, y + h / 2, z], s: [w, h, d], c: wall, o },
    { p: [x, y + h + 0.08, z], s: [w + 0.16, 0.18, d + 0.16], c: roof, o: o + 0.03 },
    { p: [x - 0.2, y + 0.36, z + d / 2 + 0.01], s: [0.36, 0.7, 0.08], c: door, o: o + 0.05 },
    { p: [x + 0.38, y + h * 0.58, z + d / 2 + 0.01], s: [0.32, 0.32, 0.08], c: '#ffd98a', e: 1, o: o + 0.05 },
  ]
}

export function tower(x: number, y: number, z: number, h: number, c: string, o: number): Box[] {
  const out: Box[] = [{ p: [x, y + h / 2, z], s: [1.9, h, 1.9], c, o }]
  for (let f = 0; f < Math.floor(h / 0.62) - 1; f++)
    for (const side of [-1, 1])
      if (hash(f, side, Math.round(x * 10)) > 0.25)
        out.push({ p: [x + side * 0.46, y + 0.55 + f * 0.62, z + 0.96], s: [0.62, 0.26, 0.06], c: '#ffe2a3', e: 1.1, o: o + 0.04 })
  out.push({ p: [x, y + h + 0.1, z], s: [1.4, 0.2, 1.4], c: '#ffffff', o: o + 0.05 })
  return out
}

export function lamp(x: number, y: number, z: number, o: number): Box[] {
  return [
    { p: [x, y + 1.3, z], s: [0.12, 2.6, 0.12], c: '#20364f', o },
    { p: [x, y + 2.7, z], s: [0.42, 0.34, 0.42], c: '#ffe7a8', e: 2.2, o: o + 0.03 },
  ]
}

/** The steel wind pumps you still see around Paralimni. The wheel turns on its own mesh. */
export function pump(x: number, y: number, z: number, o: number): Box[] {
  const out: Box[] = []
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
    out.push({ p: [x + dx * 0.3, y + 1.7, z + dz * 0.3], s: [0.1, 3.5, 0.1], r: [dz * 0.13, 0, -dx * 0.13], c: '#dfe7ec', o })
  out.push({ p: [x, y + 1.3, z], s: [0.85, 0.08, 0.85], c: '#c7d3da', o: o + 0.02 })
  out.push({ p: [x, y + 2.5, z], s: [0.55, 0.08, 0.55], c: '#c7d3da', o: o + 0.03 })
  out.push({ p: [x, y + 3.55, z - 0.35], s: [0.2, 0.2, 1.1], c: '#f3f6f8', o: o + 0.04 })
  out.push({ p: [x, y + 3.6, z - 1.1], s: [0.06, 0.7, 0.6], c: '#e4382b', o: o + 0.05 })
  return out
}
