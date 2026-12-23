import { Quality } from '../lib/quality'
import { stage } from '../lib/stage'
import { narrowScreen, readTour } from '../lib/tour'
import { World } from './world'

// Runs the world on the page: size, scroll, pointer, and as much detail as the device can handle.

export interface Hooks {
  canvas: HTMLCanvasElement
  panels: Element[]
  tools: string[]
  /** where Tasos is on the screen, and which stop he is at (-1 while he is jumping) */
  onMove(x: number, y: number, stop: number): void
  onReady(): void
}

export function mount({ canvas, panels, tools, onMove, onReady }: Hooks): () => void {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const narrow = window.matchMedia(narrowScreen)
  const world = new World(canvas, { still: calm, tools })
  // from sharp with shadows down to what an old phone can handle
  const sharp = Math.min(window.devicePixelRatio || 1, narrow.matches ? 1.6 : 1.75)
  const ratios = [1, 0.82, 0.67, 0.55].map((part) => part * sharp).filter((ratio) => ratio === sharp || ratio >= 0.8)
  const quality = new Quality(ratios.length)
  const scrolled = () => readTour(panels, narrow.matches)
  let tour = -1
  let last = performance.now()
  let frame = 0
  let shown = { w: 0, h: 0 }

  const detail = () => {
    world.resize(shown.w, shown.h, ratios[Math.min(quality.level, ratios.length - 1)])
    world.shadows(quality.level < ratios.length)
  }

  /** Follows the size of the window. False while the page has no size, as in a tab or frame that is still hidden. */
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return false
    if (w === shown.w && h === shown.h) return true
    shown = { w, h }
    world.small = narrow.matches
    world.rooms = panels.map((panel) => {
      if (narrow.matches) return { middle: 0, width: 0.96 }
      const { left, right } = (panel.querySelector('[data-text]') ?? panel).getBoundingClientRect()
      const [from, to] = left + right < w ? [right, w] : [0, left]
      return { middle: (from + to) / 2 / w - 0.5, width: (to - from) / w }
    })
    detail()
    if (narrow.matches) {
      const [hero, title, card] = [panels[0], ...panels[0].children].map((part) => part.getBoundingClientRect())
      world.between(title.bottom - hero.top, card.top - hero.top)
    } else world.low = 0
    return true
  }

  const paint = () => {
    world.draw()
    onMove(world.bubble.x, world.bubble.y, world.bubble.stop)
  }

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    const took = now - last
    const dt = Math.min(0.05, took / 1000)
    last = now
    if (!fit()) return
    if (quality.frame(took)) detail()
    const goal = scrolled()
    tour = tour < 0 ? goal : tour + (goal - tour) * (1 - Math.exp(-5.5 * dt))
    world.go(tour)
    world.advance(dt)
    paint()
  }

  // people who asked for less motion get one still picture per stop
  const still = () => {
    if (!fit()) return
    tour = scrolled()
    world.go(Math.round(tour))
    world.advance(0)
    world.advance(0)
    paint()
  }

  const point = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    world.point((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)
  }
  // turning a phone changes how long the page is, so go back to the stop that was on the screen
  const turn = () => panels[Math.max(0, Math.round(tour))].scrollIntoView({ block: 'start', behavior: 'instant' })
  const pause = () => {
    cancelAnimationFrame(frame)
    if (document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }

  const undo: (() => void)[] = []
  const on = (target: EventTarget, name: string, run: (e: never) => void) => {
    target.addEventListener(name, run as EventListener, { passive: true })
    undo.push(() => target.removeEventListener(name, run as EventListener))
  }

  on(narrow, 'change', turn)
  if (calm) {
    still()
    on(window, 'scroll', still)
    on(window, 'resize', still)
    const again = [400, 1500, 4000].map((wait) => window.setTimeout(still, wait))
    undo.push(() => again.forEach(clearTimeout))
  } else {
    on(window, 'pointermove', point)
    on(document, 'visibilitychange', pause)
    frame = requestAnimationFrame(loop)
  }
  if (import.meta.env.DEV) Object.assign(window, { __world: world })
  world.onGoal = () => stage.say('Goal!')
  stage.set(world)
  onReady()

  return () => {
    cancelAnimationFrame(frame)
    undo.forEach((run) => run())
    stage.set(null)
    world.renderer.dispose()
  }
}
