import { me } from './content'
import { Career, Tools } from './ui/About'
import Contact from './ui/Contact'
import Hero from './ui/Hero'
import Map from './ui/Map'
import Nav from './ui/Nav'
import Payments from './ui/Payments'
import Stage from './ui/Stage'
import { Padel, Sports, Street } from './ui/Work'

export default function App() {
  return (
    <>
      <a className="skip" href="#noveltysports">
        Skip to the work
      </a>
      <Nav />
      <main>
        <Hero />
        <Sports />
        <Padel />
        <Street />
        <Payments />
        <Career />
        <Tools />
        <Contact />
      </main>
      <footer>
        <p>
          {me.name}, Nicosia, Cyprus. The island is drawn in your browser, block by block.
        </p>
      </footer>
      <Map />
      <Stage />
    </>
  )
}
