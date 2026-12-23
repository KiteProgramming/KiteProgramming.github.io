// Turns the scroll position into a place on the tour: 0 is the first stop, 1 the second, 1.5 halfway to the third.
// The camera rests while a panel is being read and flies during the gap between two panels.

/** On a wide screen the scene is next to the text. On a phone it is above it, so the camera has to arrive earlier. */
const beside = { arrive: 0.66, leave: 0.34 }
const above = { arrive: 0.96, leave: 0.42 }

/** Phones and small tablets held upright, as in styles.css. Held sideways, the scene fits next to the text. */
export const narrowScreen = '(max-width: 559px), (max-width: 899px) and (max-aspect-ratio: 5/4)'

export function readTour(panels: readonly Element[], narrow = false): number {
  const h = window.innerHeight
  const { arrive, leave } = narrow ? above : beside
  let passed = 0
  for (let n = 0; n < panels.length; n++) {
    const { top, bottom } = panels[n].getBoundingClientRect()
    const from = n === 0 ? -Infinity : top - h * arrive
    const to = bottom - h * leave
    if (from > 0) return n - 1 + passed / (passed + from)
    if (to >= 0) return n
    passed = -to
  }
  return panels.length - 1
}
