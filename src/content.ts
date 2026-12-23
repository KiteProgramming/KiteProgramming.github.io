// Every word and link on the site. Edit here; the page and the 3D world read from this file.

export interface Link {
  label: string
  href: string
}

export const me = {
  name: 'Tasos Panayi',
  role: 'Senior full-stack and platform engineer',
  email: 'anastasiosbusiness@hotmail.com',
  github: 'https://github.com/KiteProgramming',
  linkedin: 'https://www.linkedin.com/in/tasos-panayi-584619170',
  studio: 'https://noveltysolutions.eu',
}

export const hero = {
  title: ['I build it,', 'ship it', 'and keep', 'it running.'],
  text: "I'm Tasos Panayi, a senior full-stack and platform engineer in Nicosia, Cyprus. I've built fintech and trading systems since 2021, and I'm co-founder and CTO of Novelty Business Solutions.",
}

export const sports = {
  title: 'NoveltySports',
  text: 'Everything a sports academy keeps track of, in one place. Staff run enrolments, schedules, attendance, billing and messages on the web or in their own app, and parents follow their children in another.',
  more: "I founded it and lead its engineering. The first commit was in June 2026, and the parent app was on the App Store by September. Row-level security in PostgreSQL keeps every academy's data apart.",
  tech: ['React 19', 'TypeScript', 'React Native', 'PostgreSQL', 'Supabase', 'Cloudflare Workers'],
  site: { label: 'noveltysportscy.com/discover', href: 'https://noveltysportscy.com/discover' },
  apps: [
    {
      name: 'Parent app',
      links: [
        { label: 'App Store', href: 'https://apps.apple.com/app/id6789479338' },
        { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.novelty.sports' },
      ],
    },
    {
      name: 'Staff app',
      links: [
        { label: 'App Store', href: 'https://apps.apple.com/cy/app/noveltysports-admin/id6811034872' },
        { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.novelty.sports.admin' },
      ],
    },
  ],
}

export const padel = {
  title: 'Padel Club League',
  text: 'Clubs run their padel leagues on it. Players join, play their matches and climb a live ranking. A score has to be verified in two steps before it counts, and clubs take payments through Stripe.',
  tech: ['React', 'TypeScript', 'React Native', 'Expo', 'Supabase', 'Stripe'],
  site: { label: 'padelclubleague.com', href: 'https://padelclubleague.com/' },
  apps: [
    { label: 'App Store', href: 'https://apps.apple.com/us/app/padel-club-league/id6760415427' },
    { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.noveltyclubleague.app' },
  ],
}

const studio: Link = { label: 'noveltysolutions.eu', href: me.studio }

export const street = {
  title: 'The high street',
  text: "Six more, all open for business. Pick one and I'll run over.",
  shops: [
    { id: 'booking', name: 'NoveltyBooking', text: 'Online booking with staff, services and an admin calendar.', links: [studio] },
    { id: 'shop', name: 'NoveltyShop', text: 'Online shops with product admin, checkout and shipping.', links: [studio] },
    { id: 'landing', name: 'NoveltyLanding', text: 'Landing pages and event sites clients can edit themselves.', links: [studio] },
    {
      id: 'habit',
      name: 'Habit Challenger',
      text: 'A habit tracker with streaks, reminders and challenges.',
      links: [
        { label: 'App Store', href: 'https://apps.apple.com/app/habitchallenger/id6758393282' },
        { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.novelty.habitbuddy' },
      ],
    },
    { id: 'moiva', name: 'Moiva Jewellery', text: 'A jewellery storefront with its own stock and photo admin.', links: [{ label: 'moivajewellery.com', href: 'https://moivajewellery.com/' }] },
    { id: 'mayas', name: "Maya's Flavours", text: 'A Greek and English site for an artisan dessert maker.', links: [{ label: 'mayasflavours.com', href: 'https://www.mayasflavours.com/' }] },
  ],
} as const

export const bridge = {
  title: 'Go on, try to break it',
  text: 'When someone pays, the card provider tells the shop with a message. Every cart here is one. They get lost, come twice or turn out to be fake, and the books still have to be right.',
  note: 'This model runs in your browser, with real signatures. The payments package I wrote for NoveltySports and NoveltyShop follows the same rules with Stripe, JCC, Revolut and Saferpay.',
  code: { label: 'See my webhook service on GitHub', href: 'https://github.com/KiteProgramming/payment-webhook-relay' },
}

export const career = {
  title: 'Nicosia, Limassol and back',
  jobs: [
    {
      flag: 0,
      when: 'Jun 2021 to Feb 2025',
      company: 'DynamicWorks, Nicosia',
      role: 'Fintech Engineer',
      text: 'I joined as Junior Software Developer and was promoted twice. I built backend services for Syntellicore, the CRM that forex brokers run on, and connected it to MetaTrader 4 and 5: single sign-on, account creation and fund transfers.',
    },
    {
      flag: 1,
      when: 'Apr 2025 to Sep 2026',
      company: 'Netmar (Key To Markets), Limassol',
      role: 'Senior Software Engineer',
      text: "I joined as Full Stack Developer and was promoted in May 2026. I owned the forex broker's trading platforms across several brands, and designed Entity Engine, which turns PostgreSQL schemas into REST and GraphQL APIs.",
    },
    {
      flag: 2,
      when: 'Sep 2026 to now',
      company: 'Novelty Business Solutions, Nicosia',
      role: 'Co-founder and CTO',
      text: 'I run engineering, delivery and production for all our products. For a client, I work as a senior fintech engineer on a KYC platform and a broker CRM.',
    },
  ],
  study: 'BSc (Hons) in Computer Science from Coventry University, 2:1. Strategic Development of AI for Business, OEB, 2024. I speak Greek and English.',
}

export const tools = {
  title: 'What I work with',
  groups: [
    { name: 'Languages', items: ['TypeScript', 'JavaScript', 'SQL', 'Java', 'Go', 'Python', 'C#', 'C++', 'ColdFusion'] },
    { name: 'Frontend', items: ['React 18 and 19', 'Next.js', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'TanStack Query', 'Zod'] },
    { name: 'Mobile', items: ['React Native', 'Expo', 'Capacitor', 'push notifications', 'App Store and Google Play releases'] },
    { name: 'Backend', items: ['Node.js', 'NestJS', 'Fastify', 'Django', 'Supabase', 'REST', 'GraphQL', 'SOAP'] },
    { name: 'Fintech', items: ['MetaTrader 4 and 5', 'broker CRM', 'KYC', 'Stripe', 'JCC', 'Revolut', 'Saferpay'] },
    { name: 'Databases', items: ['PostgreSQL', 'MS SQL', 'MySQL', 'MongoDB'] },
    { name: 'Cloud', items: ['AWS', 'Cloudflare', 'Docker', 'Kubernetes', 'GitHub Actions', 'Playwright'] },
  ],
}

export const contact = {
  title: 'Come and say hello',
  text: 'Email is the quickest way to reach me.',
}

/** The short list for people in a hurry. */
export const live: { name: string; links: Link[] }[] = [
  { name: 'NoveltySports', links: [sports.site, ...sports.apps[0].links] },
  { name: 'NoveltySports Admin', links: sports.apps[1].links },
  { name: 'Padel Club League', links: [padel.site, ...padel.apps] },
  { name: 'Habit Challenger', links: [...street.shops[3].links] },
  { name: 'Moiva Jewellery', links: [...street.shops[4].links] },
  { name: "Maya's Flavours", links: [...street.shops[5].links] },
  { name: 'NoveltyBooking, NoveltyShop and NoveltyLanding', links: [studio] },
]

/** What the blocky Tasos says at every stop, and when you click him. */
export const says = ["Hey, welcome! I'm Tasos.", 'Come on, shoot!', 'Quiet, please.', 'Morning!', "It holds. I've checked.", "That's my whole career down there.", 'All aboard!', 'Thanks for coming along.']
export const jokes = ['Boing!', 'That tickles.', 'Watch the hair.', 'Again!', 'I could do this all day.']

/** The names of the stops, for the little map. */
export const stopNames = ['Welcome', 'NoveltySports', 'Padel Club League', 'The high street', 'The payments bridge', 'Experience', 'Tools', 'Contact']
