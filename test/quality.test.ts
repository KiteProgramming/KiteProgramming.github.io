import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Quality } from '../src/lib/quality.ts'

/** Shows frames for some seconds on a device that needs `cost(level, second)` milliseconds for one. */
function show(quality: Quality, seconds: number, cost: (level: number, second: number) => number) {
  const seen: number[] = []
  for (let at = 0; at < seconds * 1000; ) {
    const ms = cost(quality.level, at / 1000)
    if (quality.frame(ms)) seen.push(quality.level)
    at += ms
  }
  return seen
}

/** how much of the full picture is drawn at each level */
const work = [1, 0.67, 0.45, 0.3, 0.2]
const device = (full: number, screen = 16.7) => (level: number) => Math.max(screen, 3 + full * work[level])

test('a quick device keeps every detail', () => {
  const quality = new Quality(4)
  assert.deepEqual(show(quality, 60, device(8)), [])
})

test('a slow device gives up detail until the picture is smooth', () => {
  const quality = new Quality(4)
  show(quality, 20, device(60))
  assert.equal(quality.level, 3)
  const later = show(quality, 300, device(60))
  assert.ok(later.length <= 14, `changed ${later.length} times in five minutes`)
  assert.equal(quality.level, 3)
})

test('a screen that only shows 30 pictures a second keeps every detail', () => {
  const quality = new Quality(4)
  show(quality, 20, () => 33.4)
  assert.equal(quality.level, 0)
  const later = show(quality, 300, () => 33.4)
  assert.ok(later.length <= 12, `changed ${later.length} times in five minutes`)
})

test('the detail comes back after a slow moment', () => {
  const quality = new Quality(4)
  show(quality, 12, device(60))
  assert.ok(quality.level > 0)
  show(quality, 40, device(8))
  assert.equal(quality.level, 0)
})

test('a page that was held back while nobody looked is sharp again within seconds', () => {
  const quality = new Quality(4)
  show(quality, 60, () => 250)
  show(quality, 12, device(8))
  assert.equal(quality.level, 0)
})

test('coming back from another tab is not a slow frame', () => {
  const quality = new Quality(4)
  for (let n = 0; n < 500; n++) quality.frame(n % 40 === 0 ? 4000 : 16.7)
  assert.equal(quality.level, 0)
})

test('a device that needs half a second for a picture gets the lowest level, and gets it soon', () => {
  const quality = new Quality(4)
  show(quality, 30, device(500))
  assert.equal(quality.level, 4)
  const later = show(quality, 120, device(500))
  assert.deepEqual(later, [])
})
