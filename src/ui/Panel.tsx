import type { ReactNode } from 'react'
import type { Link } from '../content'

interface Props {
  id: string
  title: string
  side: 'left' | 'right'
  wide?: boolean
  children: ReactNode
}

/** One stop on the tour: a tall empty stretch for the scene, with a white block of text on one side. */
export default function Panel({ id, title, side, wide, children }: Props) {
  return (
    <section className={`stop stop-${side}`} aria-labelledby={`${id}-title`}>
      <div className={`panel block${wide ? ' panel-wide' : ''}`} id={id} data-stop>
        <h2 id={`${id}-title`}>{title}</h2>
        {children}
      </div>
    </section>
  )
}

export function Out({ link, className }: { link: Link; className?: string }) {
  return (
    <a className={className} href={link.href} target="_blank" rel="noopener noreferrer">
      {link.label}
    </a>
  )
}

export function Tech({ items }: { items: readonly string[] }) {
  return (
    <ul className="tech" aria-label="Built with">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}
