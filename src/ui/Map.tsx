import { useEffect, useRef, useState } from 'react'
import { stopNames } from '../content'
import { outline } from '../lib/coast'
import { readTour } from '../lib/tour'
import { spots } from '../world/spots'

// A small map of the island that shows where you are and takes you to any stop. It appears once the
// tour has started, and keeps out of the way of the text.

const { cape, pitch, court, street, shop, pier } = spots
const pins: [number, number][] = [
  [cape.x, cape.z],
  [pitch.x, pitch.z],
  [court.x, court.z],
  [street.x, street.z],
  [shop.x - 8, shop.z + 3],
  [-27, 9],
  [-52, -8],
  [pier.x, pier.z + 4],
]
const coastline = `M${outline.map(([x, z]) => `${x.toFixed(1)} ${z.toFixed(1)}`).join('L')}Z`

export default function Map() {
  const dot = useRef<SVGGElement>(null)
  const [now, setNow] = useState(0)

  useEffect(() => {
    const panels = [...document.querySelectorAll('[data-stop]')]
    let waiting = 0
    const move = () => {
      waiting = 0
      const tour = readTour(panels)
      const n = Math.min(pins.length - 2, Math.floor(tour))
      const [a, b, t] = [pins[n], pins[n + 1], tour - n]
      dot.current?.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t})`)
      setNow(Math.round(tour))
    }
    const ask = () => (waiting ||= requestAnimationFrame(move))
    move()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(waiting)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [])

  const go = (n: number) => document.querySelectorAll('[data-stop]')[n]?.scrollIntoView()

  return (
    <div className="map block" data-on={now > 0} data-left={now === 2 || now === 4} aria-hidden="true">
      <svg viewBox="-70 -46 148 92">
        <path d={coastline} />
        {pins.map(([x, z], n) => (
          <circle key={stopNames[n]} cx={x} cy={z} r={n === now ? 0 : 3.2} onClick={() => go(n)}>
            <title>{stopNames[n]}</title>
          </circle>
        ))}
        <g ref={dot}>
          <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" />
        </g>
      </svg>
      <p>{stopNames[now]}</p>
    </div>
  )
}
