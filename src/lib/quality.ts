// Decides how much detail to draw from how long the last frames took. A step down only stays if it really makes
// the picture smoother: a phone that is saving its battery shows 30 pictures a second whatever we leave out,
// and shouldn't get a blurry island for nothing.

/** a measurement takes this many frames or milliseconds, whichever comes first */
const batch = 45
const long = 1500
/** frames to skip after a change */
const settle = 5
/** milliseconds per frame: above this the picture stutters, below the other one there is time to spare */
const slow = 24
const easy = 18
/** a screen that holds back shows 30 pictures a second; anything slower than this is the device itself */
const capped = 40

export class Quality {
  /** 0 draws everything, `lowest` draws as little as possible */
  level = 0
  private time = 0
  private frames = -settle
  private gap = false
  /** where the last way down started and what a frame took there, until we know whether it helped */
  private start: { level: number; took: number } | null = null
  /** true right after a step up, when it isn't certain yet that the device can take it */
  private trying = false
  /** measurements in a row with time to spare, and how many of them it takes to try a step up */
  private spare = 0
  private patience = 3
  /** measurements to wait before going down again, after finding out that it didn't help */
  private wait = 0
  private pause = 20
  private readonly lowest: number

  constructor(lowest: number) {
    this.lowest = lowest
  }

  /** Takes the length of one frame in milliseconds. True when the level has changed. */
  frame(ms: number): boolean {
    // one long gap means the page was away for a moment, several in a row mean a very slow device
    const again = this.gap
    this.gap = ms > 250
    if (this.gap && !again) return false
    if (++this.frames <= 0) return false
    this.time += ms
    if (this.frames < batch && this.time < long) return false
    const took = this.time / this.frames
    this.time = this.frames = 0
    return this.judge(took)
  }

  private judge(took: number): boolean {
    this.wait--
    if (took > slow) {
      this.spare = 0
      if (this.trying) {
        this.patience *= 2
        return this.go(this.level + 1)
      }
      if (this.start && took < this.start.took * 0.93) this.start = null
      if (this.start && took < capped && (this.level - this.start.level > 1 || this.level === this.lowest)) {
        const { level } = this.start
        this.start = null
        this.wait = this.pause
        this.pause *= 2
        return this.go(level)
      }
      if (this.wait > 0 || this.level === this.lowest) return false
      this.start ??= { level: this.level, took }
      return this.go(this.level + 1)
    }
    this.start = null
    this.trying = false
    this.spare = took < easy ? this.spare + 1 : 0
    if (this.level === 0 || this.spare < this.patience) return false
    this.spare = 0
    this.go(this.level - 1)
    return (this.trying = true)
  }

  private go(level: number): boolean {
    this.trying = false
    this.level = level
    this.frames = -settle
    return true
  }
}
