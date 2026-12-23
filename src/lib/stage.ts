import type { World } from '../world/world'

// The page and the 3D world only meet here. Until the world has loaded, or where it can't run, it is null
// and the page works without it.

let world: World | null = null
let listener: ((words: string) => void) | null = null

export const stage = {
  get world() {
    return world
  },
  set(next: World | null) {
    world = next
  },
  /** Puts words in the mouth of the blocky Tasos. */
  say(words: string) {
    listener?.(words)
  },
  hear(run: (words: string) => void) {
    listener = run
    return () => {
      listener = null
    }
  },
}
