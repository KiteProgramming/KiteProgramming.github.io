import { useState } from 'react'
import { me } from '../content'
import Face from './Face'

const links = [
  ['Work', '#noveltysports'],
  ['Payments', '#payments'],
  ['Experience', '#experience'],
  ['Tools', '#tools'],
  ['Contact', '#contact'],
] as const

export default function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="nav">
      <a className="nav-name block" href="#top" aria-label={`${me.name}, back to the start`}>
        <Face />
        <span>{me.name}</span>
      </a>
      <button className="nav-toggle block" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="menu" className="nav-links block" data-open={open} aria-label="Main">
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
