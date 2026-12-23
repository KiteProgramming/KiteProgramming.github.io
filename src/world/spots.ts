// Where each part of the tour happens, in blocks from the middle of the island.
export const spots = {
  cape: { x: 38.5, z: 8.4 },
  pier: { x: 27, z: 17.5 },
  pitch: { x: 18.5, z: -3, w: 25, d: 20 },
  court: { x: -2.5, z: 11, w: 17, d: 11 },
  street: { x: -6, z: 21.5, w: 30, d: 8 },
  lake: { x: 14, z: 16, w: 5, d: 4 },
  /** the shop and the card provider, on both sides of the payments bridge */
  shop: { x: -50, z: 20.5 },
  provider: { x: -68, z: 26 },
} as const
