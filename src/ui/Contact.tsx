import { useEffect, useState } from 'react'
import { contact, live, me } from '../content'
import { Out } from './Panel'

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Nicosia' })

function Time() {
  const [now, setNow] = useState('')
  useEffect(() => {
    const tick = () => setNow(clock.format(new Date()))
    tick()
    const timer = window.setInterval(tick, 5000)
    return () => window.clearInterval(timer)
  }, [])
  return now ? <> It's {now} here in Nicosia.</> : null
}

export default function Contact() {
  return (
    <section className="stop stop-left" aria-labelledby="contact-title">
      <div className="ending" data-stop>
        <div className="panel block" id="contact">
          <h2 id="contact-title">{contact.title}</h2>
          <p className="lead">
            {contact.text}
            <Time />
          </p>
          <div className="actions">
            <a className="button button-main mail" href={`mailto:${me.email}`}>
              {me.email}
            </a>
            <Out link={{ label: 'LinkedIn', href: me.linkedin }} className="button" />
            <Out link={{ label: 'GitHub', href: me.github }} className="button" />
          </div>
        </div>
        <div className="panel block">
          <h2 className="small">Everything that's live</h2>
          <ul className="live">
            {live.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <span className="live-links">
                  {item.links.map((link) => (
                    <Out key={link.href} link={link} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
