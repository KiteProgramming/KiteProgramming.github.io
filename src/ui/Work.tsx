import { padel, sports, street } from '../content'
import { picture } from '../lib/picture'
import { stage } from '../lib/stage'
import type { Shop } from '../world/street'
import Panel, { Out, Tech } from './Panel'

export function Sports() {
  return (
    <Panel id="noveltysports" title={sports.title} side="left" wide>
      <div className="with-phones">
        <div>
          <p className="lead">{sports.text}</p>
          <p>{sports.more}</p>
        </div>
        <div className="phones">
          <img src={picture('sports-parent')} width="720" height="1557" alt="The parent app: next training session, a payment that is due and the latest message from the academy" loading="lazy" />
          <img src={picture('sports-admin')} width="720" height="1557" alt="The staff app: a schedule of training sessions with a button to take attendance" loading="lazy" />
        </div>
      </div>
      <Tech items={sports.tech} />
      <div className="actions">
        <Out link={sports.site} className="button button-main" />
      </div>
      <dl className="stores">
        {sports.apps.map((app) => (
          <div key={app.name}>
            <dt>{app.name}</dt>
            {app.links.map((link) => (
              <dd key={link.href}>
                <Out link={link} />
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </Panel>
  )
}

export function Padel() {
  return (
    <Panel id="padel" title={padel.title} side="right">
      <p className="lead">{padel.text}</p>
      <Tech items={padel.tech} />
      <div className="actions">
        <Out link={padel.site} className="button button-main" />
        {padel.apps.map((link) => (
          <Out key={link.href} link={link} className="button" />
        ))}
      </div>
    </Panel>
  )
}

export function Street() {
  const light = (shop: Shop | null) => stage.world?.street.light(shop)
  return (
    <Panel id="street" title={street.title} side="left" wide>
      <p className="lead">{street.text}</p>
      <ul className="shops" onPointerLeave={() => light(null)}>
        {street.shops.map((shop) => (
          <li key={shop.id} onPointerEnter={() => light(shop.id)} onFocus={() => light(shop.id)} onBlur={() => light(null)}>
            <img src={picture(`icon-${shop.id}`)} width="112" height="112" alt="" loading="lazy" />
            <h3>{shop.name}</h3>
            <p className="shop-links">
              {shop.links.map((link) => (
                <Out key={link.href} link={link} />
              ))}
            </p>
            <p className="shop-text">{shop.text}</p>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
