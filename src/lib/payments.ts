// A small working model of taking a payment. The card provider holds the money and tells the shop about it
// with a signed message. The shop believes only the signature, and writes every payment down once.

export interface Payment {
  id: string
  cents: number
}

export interface Message {
  body: string
  signature: string
}

export type Verdict = 'recorded' | 'already recorded' | 'refused'

const text = new TextEncoder()

const importKey = (secret: string, usage: 'sign' | 'verify') =>
  crypto.subtle.importKey('raw', text.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [usage])

const toHex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (pair) => parseInt(pair, 16))

export async function sign(body: string, secret: string): Promise<Message> {
  const signature = await crypto.subtle.sign('HMAC', await importKey(secret, 'sign'), text.encode(body))
  return { body, signature: toHex(signature) }
}

/** The browser compares the two signatures in constant time, so nobody can guess one byte by byte. */
export async function isGenuine({ body, signature }: Message, secret: string): Promise<boolean> {
  return crypto.subtle.verify('HMAC', await importKey(secret, 'verify'), fromHex(signature), text.encode(body))
}

export class Provider {
  private readonly secret: string
  private readonly taken: Payment[] = []

  constructor(secret: string) {
    this.secret = secret
  }

  charge(cents: number): Payment {
    const payment = { id: `pay_${toHex(crypto.getRandomValues(new Uint8Array(3)).buffer)}`, cents }
    this.taken.push(payment)
    return payment
  }

  tell(payment: Payment): Promise<Message> {
    return sign(JSON.stringify(payment), this.secret)
  }

  list(): readonly Payment[] {
    return this.taken
  }
}

export class Books {
  private readonly secret: string
  private readonly rows = new Map<string, Payment>()

  constructor(secret: string) {
    this.secret = secret
  }

  async receive(message: Message): Promise<Verdict> {
    if (!(await isGenuine(message, this.secret))) return 'refused'
    return this.write(JSON.parse(message.body) as Payment)
  }

  /** Compares the books with the provider's own list and adds whatever never arrived. */
  reconcile(provider: Provider): Payment[] {
    return provider.list().filter((payment) => this.write(payment) === 'recorded')
  }

  list(): Payment[] {
    return [...this.rows.values()]
  }

  /** The id is the key, so a payment can only be in the books once. */
  private write(payment: Payment): Verdict {
    if (this.rows.has(payment.id)) return 'already recorded'
    this.rows.set(payment.id, payment)
    return 'recorded'
  }
}

export const total = (payments: readonly Payment[]) => payments.reduce((sum, p) => sum + p.cents, 0)
export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`
