import { hero, me } from '../content'

export default function Hero() {
  return (
    <section className="hero" id="top" data-stop aria-labelledby="title">
      <h1 id="title" data-text>
        {hero.title.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h1>
      <div className="hero-card block">
        <p>{hero.text}</p>
        <div className="actions">
          <a className="button button-main" href="#noveltysports">
            Take the tour
          </a>
          <a className="button" href={`mailto:${me.email}`}>
            Email me
          </a>
        </div>
      </div>
    </section>
  )
}
