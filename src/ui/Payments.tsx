import { useState } from 'react'
import { bridge as copy } from '../content'
import { Books, Provider, euros, sign, total, type Payment } from '../lib/payments'
import { stage } from '../lib/stage'
import { Out } from './Panel'

// The working model behind the payments bridge. The checks are real; the bridge outside only acts them out.

const secret = 'whsec_block_island'
const prices = [2400, 1250, 6000, 3800, 990, 4500]
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

const faults = {
  pay: 'Just pay',
  twice: 'Send it twice',
  forge: 'Send a fake',
  lose: 'Lose the message',
  restart: 'Switch the shop off',
  close: 'Close the browser',
} as const
type Fault = keyof typeof faults

export default function Payments() {
  const [{ provider, books }] = useState(() => ({ provider: new Provider(secret), books: new Books(secret) }))
  const [rows, setRows] = useState<{ payment: Payment; recorded: boolean }[]>([])
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState<Fault | null>(null)

  const show = () => {
    const known = new Set(books.list().map((p) => p.id))
    setRows(provider.list().map((payment) => ({ payment, recorded: known.has(payment.id) })))
  }
  const say = (line: string) => setLog((lines) => [...lines, line])

  const run = async (fault: Fault) => {
    if (busy) return
    setBusy(fault)
    setLog([])
    const outside = stage.world?.bridge
    const send = async (load: 'coin' | 'fake', ending: 'in' | 'refused' | 'lost' | 'turned back', onGate?: () => void) => {
      if (outside) return outside.send(load, ending, onGate)
      await pause(700)
      onGate?.()
      await pause(400)
    }

    if (fault === 'forge') {
      const fake = await sign(JSON.stringify({ id: 'pay_fake', cents: 99900 }), 'a guess')
      say(`Somebody sends a message that says ${euros(99900)} was paid.`)
      const verdict = await books.receive(fake)
      await send('fake', 'refused', () => {
        say(verdict === 'refused' ? "The signature doesn't match, so it never gets in." : 'It got in. That is a bug, please tell me.')
        stage.world?.tasos.shake()
        stage.say('Nice try.')
      })
      setBusy(null)
      return
    }

    const payment = provider.charge(prices[provider.list().length % prices.length])
    const message = await provider.tell(payment)
    show()
    say(`A customer pays ${euros(payment.cents)}.`)
    const deliver = async () => {
      const verdict = await books.receive(message)
      await send('coin', verdict === 'recorded' ? 'in' : 'turned back')
      show()
      if (verdict === 'recorded') {
        stage.world?.tasos.jump()
        stage.say('Got it!')
      }
      return verdict
    }

    if (fault === 'pay') {
      await deliver()
      say('The message is signed, so the shop writes it down.')
    }
    if (fault === 'twice') {
      await deliver()
      say('The shop writes it down. Then the same message comes again.')
      const verdict = await deliver()
      if (verdict === 'already recorded') {
        say('The shop already has it, so nothing changes.')
        stage.say('Once is enough.')
      }
    }
    if (fault === 'lose') {
      await send('coin', 'lost')
      say("The message is gone. The provider has the money and the shop doesn't know.")
      stage.say('Hm, one is missing.')
      await pause(700)
      say("The shop checks the provider's own list for anything it missed.")
      await outside?.fetch(true)
      books.reconcile(provider)
      show()
      stage.world?.tasos.jump()
      stage.say('Found it!')
      say('Found it, and written down once.')
    }
    if (fault === 'restart') {
      await send('coin', 'turned back', () => outside?.power(false))
      say('The shop is off, so nobody answers. The provider will try again.')
      await pause(600)
      outside?.power(true)
      await deliver()
      say('The shop is back, and this time it gets through.')
    }
    if (fault === 'close') {
      outside?.browser(false)
      say('They close the browser before the page has even loaded.')
      await deliver()
      say('It makes no difference. The shop listens to the provider, not to the browser.')
      outside?.browser(true)
    }
    setBusy(null)
  }

  const recorded = rows.filter((row) => row.recorded).map((row) => row.payment)
  const right = total(recorded) === total(rows.map((row) => row.payment))
  return (
    <section className="stop stop-right" aria-labelledby="payments-title">
      {/* one block on a wide screen; two on a phone, with the bridge showing in between */}
      <div className="panel panel-wide block split" id="payments" data-stop>
        <div className="block">
          <h2 id="payments-title">{copy.title}</h2>
          <p className="lead">{copy.text}</p>
        </div>
        <div className="block">
          <div className="faults">
            {(Object.keys(faults) as Fault[]).map((fault) => (
              <button key={fault} className="button" data-busy={busy === fault} aria-disabled={busy !== null} onClick={() => run(fault)}>
                {faults[fault]}
              </button>
            ))}
          </div>
          <ol className="log" aria-live="polite">
            {log.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          <div className="books">
            <table>
              <caption className="hidden">What the provider took and what the shop has written down</caption>
              <thead>
                <tr>
                  <th scope="col">Payment</th>
                  <th scope="col">Amount</th>
                  <th scope="col">In the shop's books</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={3}>Nothing yet. Press a button.</td>
                  </tr>
                )}
                {rows.slice(-2).map(({ payment, recorded }) => (
                  <tr key={payment.id}>
                    <td>{payment.id}</td>
                    <td>{euros(payment.cents)}</td>
                    <td data-ok={recorded}>{recorded ? 'Once' : 'Not yet'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="sum" data-ok={right}>
              Provider {euros(total(rows.map((row) => row.payment)))}, shop {euros(total(recorded))}
            </p>
          </div>
          <p className="note">
            {copy.note} <Out link={copy.code} />
          </p>
        </div>
      </div>
    </section>
  )
}
