import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Books, Provider, isGenuine, sign, total } from '../src/lib/payments.ts'

const secret = 'whsec_test'
const setup = () => ({ provider: new Provider(secret), books: new Books(secret) })

test('a signed message is recorded', async () => {
  const { provider, books } = setup()
  const payment = provider.charge(2400)
  assert.equal(await books.receive(await provider.tell(payment)), 'recorded')
  assert.deepEqual(books.list(), [payment])
})

test('the same message twice is recorded once', async () => {
  const { provider, books } = setup()
  const message = await provider.tell(provider.charge(2400))
  assert.equal(await books.receive(message), 'recorded')
  assert.equal(await books.receive(message), 'already recorded')
  assert.equal(total(books.list()), 2400)
})

test('two copies arriving at the same moment are still recorded once', async () => {
  const { provider, books } = setup()
  const message = await provider.tell(provider.charge(2400))
  const verdicts = await Promise.all([books.receive(message), books.receive(message)])
  assert.deepEqual(verdicts.sort(), ['already recorded', 'recorded'])
  assert.equal(books.list().length, 1)
})

test('a message signed with another key is refused', async () => {
  const { books } = setup()
  assert.equal(await books.receive(await sign('{"id":"pay_fake","cents":99900}', 'guess')), 'refused')
  assert.equal(books.list().length, 0)
})

test('changing the amount breaks the signature', async () => {
  const { provider, books } = setup()
  const message = await provider.tell(provider.charge(2400))
  const changed = { ...message, body: message.body.replace('2400', '1') }
  assert.equal(await isGenuine(changed, secret), false)
  assert.equal(await books.receive(changed), 'refused')
})

test('a broken signature is refused, not an error', async () => {
  const { books } = setup()
  assert.equal(await books.receive({ body: '{}', signature: '' }), 'refused')
  assert.equal(await books.receive({ body: '{}', signature: 'zz' }), 'refused')
})

test('reconciling finds a lost message, and finds it once', async () => {
  const { provider, books } = setup()
  const lost = provider.charge(6000)
  await books.receive(await provider.tell(provider.charge(1250)))
  assert.deepEqual(books.reconcile(provider), [lost])
  assert.deepEqual(books.reconcile(provider), [])
  assert.equal(total(books.list()), total(provider.list()))
})
