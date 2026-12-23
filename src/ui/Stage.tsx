import { useEffect, useRef, useState } from 'react'
import { jokes, says, tools } from '../content'
import { stage } from '../lib/stage'

/** The canvas behind the page, and the words that come out of the blocky Tasos. */
export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const spot = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLParagraphElement>(null)
  const [ready, setReady] = useState(false)
  const [at, setAt] = useState(-1)
  /** something he says instead of his usual line */
  const [aside, setAside] = useState<string | null>(null)
  const told = useRef(0)

  useEffect(() => {
    let stop = () => {}
    let gone = false
    let seen = -2
    import('../world/mount')
      .then(({ mount }) => {
        if (gone || !canvas.current) return
        const panels = [...document.querySelectorAll('[data-stop]')]
        const nav = document.querySelector<HTMLElement>('.nav')
        stop = mount({
          canvas: canvas.current,
          panels,
          tools: tools.groups.map((group) => group.name),
          onReady: () => setReady(true),
          onMove(x, y, now) {
            if (now !== seen) {
              seen = now
              setAt(now)
              setAside(null)
            }
            if (now < 0 || !spot.current || !words.current) return
            spot.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
            // the words stay on the screen, next to the text and never behind it
            const text = panels[now].getBoundingClientRect()
            const beside = text.width < window.innerWidth * 0.8
            const edge = nav?.offsetLeft ?? 12
            const from = beside && text.right < x ? text.right + 12 : edge
            const to = beside && text.left > x ? text.left - 12 : window.innerWidth - edge
            const wide = words.current.offsetWidth
            const left = Math.max(from, Math.min(to - wide, x - 100)) - x
            words.current.style.left = `${left.toFixed(1)}px`
            words.current.style.setProperty('--tail', `${Math.min(wide - 14, Math.max(14, -left)).toFixed(1)}px`)
          },
        })
      })
      // no 3D on this device: show the photo of the island instead
      .catch(() => document.documentElement.classList.add('no-world'))
    return () => {
      gone = true
      stop()
    }
  }, [])

  useEffect(() => stage.hear(setAside), [])
  useEffect(() => {
    if (!aside) return
    const timer = window.setTimeout(() => setAside(null), 4200)
    return () => window.clearTimeout(timer)
  }, [aside])

  const poke = () => {
    stage.world?.tasos.jump()
    setAside(jokes[told.current++ % jokes.length])
  }

  return (
    <aside className="stage" aria-label="The island" data-ready={ready} data-close={at === 0 || at === says.length - 1}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="spot" ref={spot} hidden={at < 0}>
        <p className="bubble" key={aside ?? at} ref={words}>
          {aside ?? says[at]}
        </p>
        <button className="poke" onClick={poke} aria-label="Make the blocky Tasos jump" />
      </div>
    </aside>
  )
}
