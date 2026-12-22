// Single source of truth for every piece of copy and data on the site.
// Edit here to update the portfolio — components render straight from these values.

export interface Stat {
  value: string
  label: string
}

export interface Role {
  company: string
  title: string
  start: string
  end: string
  location: string
  blurb: string
}

export type LinkKind = 'web' | 'apple' | 'google' | 'external'

export interface ProjectLink {
  label: string
  href: string
  kind: LinkKind
}

export interface Project {
  name: string
  category: string
  blurb: string
  tech: string[]
  links: ProjectLink[]
  status: 'Live' | 'In testing'
  /** Shown as a muted "coming soon" pill (e.g. a store release still in review). */
  comingSoon?: string
  /** Marks a product built under the Novelty Business Solutions studio. */
  studio?: boolean
}

export interface SkillGroup {
  label: string
  items: string[]
}

export const identity = {
  name: 'Tasos Panayi',
  title: 'Senior Full-Stack & Platform Engineer',
  location: 'Nicosia, Cyprus',
  email: 'anastasiosbusiness@hotmail.com',
  github: 'https://github.com/KiteProgramming',
  linkedin: 'https://www.linkedin.com/in/tasos-panayi-584619170',
  tagline:
    'I design and ship production web and mobile products end-to-end — from database schema and auth to store releases.',
  summary:
    'Full-stack engineer working on fintech and trading systems since 2021: Forex trading platforms, broker CRM, MetaTrader 4/5 integrations, payments and KYC. Day to day that means TypeScript, React, Node.js, PostgreSQL and React Native, on AWS and Cloudflare.',
  founderNote:
    'I co-founded Novelty Business Solutions and run its engineering as CTO: NoveltySports, NoveltyBooking, NoveltyShop and NoveltyLanding, from the first commit to production.',
  studio: {
    name: 'Novelty Business Solutions',
    url: 'https://noveltysolutions.eu',
    linkedin:
      'https://www.linkedin.com/company/pm-panayi-novelty-business-solutions/',
  },
} as const

// The signature motif: the stages Tasos owns end-to-end.
export const pipeline = ['schema', 'auth', 'UI', 'release', 'deploy'] as const

export const stats: Stat[] = [
  { value: '5+', label: 'years shipping' },
  { value: '8', label: 'products shipped' },
  { value: 'iOS + Android', label: 'store releases' },
]

export const facts: { label: string; value: string }[] = [
  { label: 'based', value: 'Nicosia, Cyprus' },
  { label: 'languages', value: 'English (Professional) · Greek (Native)' },
  { label: 'education', value: 'BSc (Hons) Computer Science — Coventry (2:1)' },
  { label: 'certified', value: 'Strategic Development of AI for Business — OEB, 2024' },
]

export const roles: Role[] = [
  {
    company: 'Novelty Business Solutions',
    title: 'Co-Founder & CTO',
    start: 'Sep 2026',
    end: 'Present',
    location: 'Nicosia, Cyprus',
    blurb:
      'Founder and lead engineer of NoveltySports, a multi-tenant platform for sports academies with a web admin and apps on both stores. Own CI/CD, production and a shared payments package for four products. Client work: senior fintech engineer on a KYC platform and a broker CRM.',
  },
  {
    company: 'Netmar LTD (Key To Markets)',
    title: 'Senior Software Engineer',
    start: 'May 2026',
    end: 'Sep 2026',
    location: 'Limassol, Cyprus',
    blurb:
      "Owned the FX/CFD broker's trading platforms across multiple brands: architecture, performance and real-time data infrastructure. Designed Entity Engine, which generates REST and GraphQL APIs from PostgreSQL schemas (NestJS, Fastify, Nx).",
  },
  {
    company: 'Netmar LTD (Key To Markets)',
    title: 'Full Stack Developer',
    start: 'Apr 2025',
    end: 'May 2026',
    location: 'Limassol, Cyprus',
    blurb:
      'Built real-time FX trading systems with React, TypeScript, Node.js, PostgreSQL, AWS and Docker. Integrated third-party APIs and optimised database queries, working daily with product, UI/UX and QA.',
  },
  {
    company: 'DynamicWorks',
    title: 'Fintech Engineer (promoted twice, joined as Junior Software Developer)',
    start: 'Jun 2021',
    end: 'Feb 2025',
    location: 'Nicosia, Cyprus',
    blurb:
      'Built backend services and REST/SOAP integrations for financial transactions in Syntellicore, the CRM and back-office used by Forex brokers. Integrated MetaTrader 4 and 5: single sign-on, the MetaTrader web view, trading-account creation and fund transfers.',
  },
]

export const projects: Project[] = [
  {
    name: 'NoveltySports',
    category: 'Web + mobile apps',
    status: 'Live',
    studio: true,
    blurb:
      "Multi-tenant platform for sports academies: enrolments, schedules, attendance, billing and messages on the web, plus a parent app and an admin app on both stores. Row-level security in PostgreSQL keeps every academy's data apart.",
    tech: ['React', 'TypeScript', 'React Native', 'Expo', 'PostgreSQL', 'Supabase', 'Cloudflare Workers'],
    links: [
      { label: 'noveltysportscy.com/discover', href: 'https://noveltysportscy.com/discover', kind: 'web' },
      { label: 'App Store', href: 'https://apps.apple.com/app/id6789479338', kind: 'apple' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.novelty.sports', kind: 'google' },
    ],
  },
  {
    name: 'Padel Club League',
    category: 'Web + mobile app',
    status: 'Live',
    blurb:
      'End-to-end platform for padel clubs to run leagues: players join, play matches, and climb live rankings; clubs manage results with two-step score verification and take payments via Stripe.',
    tech: ['React', 'TypeScript', 'Supabase', 'Stripe', 'Real-time', 'React Native', 'Expo'],
    links: [
      { label: 'padelclubleague.com', href: 'https://padelclubleague.com/', kind: 'web' },
      { label: 'App Store', href: 'https://apps.apple.com/us/app/padel-club-league/id6760415427', kind: 'apple' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.noveltyclubleague.app', kind: 'google' },
    ],
  },
  {
    name: 'Habit Challenger',
    category: 'Mobile app',
    status: 'Live',
    blurb:
      'Cross-platform habit tracker with streaks, reminders, and challenges that help people build and keep daily routines. Shipped to both app stores.',
    tech: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'Notifications'],
    links: [
      { label: 'App Store', href: 'https://apps.apple.com/app/habitchallenger/id6758393282', kind: 'apple' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.novelty.habitbuddy', kind: 'google' },
    ],
  },
  {
    name: 'Moiva Jewellery',
    category: 'E-commerce',
    status: 'Live',
    blurb:
      'Contemporary storefront for a modern jewellery brand — curated collections and an inquiry flow up front, with a full admin console for catalogue, imagery, and live stock behind the scenes.',
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind', 'Supabase', 'TanStack Query'],
    links: [{ label: 'moivajewellery.com', href: 'https://moivajewellery.com/', kind: 'web' }],
  },
  {
    name: "Maya's Flavours",
    category: 'Website',
    status: 'Live',
    blurb:
      'Bilingual (Greek / English) site for a Cyprus-based artisan dessert brand specialising in French fruit desserts, with island-wide delivery.',
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind', 'i18n (EL / EN)'],
    links: [{ label: 'mayasflavours.com', href: 'https://www.mayasflavours.com/', kind: 'web' }],
  },
  {
    name: 'NoveltyLanding',
    category: 'SaaS · landing & event sites',
    status: 'Live',
    studio: true,
    blurb:
      'A premium landing-page and event-site product with client-editable content, themes, and lead capture — set up and branded for conferences, launches, and businesses.',
    tech: ['Content control', 'Premium themes', 'Lead capture'],
    links: [{ label: 'noveltysolutions.eu', href: 'https://noveltysolutions.eu', kind: 'external' }],
  },
  {
    name: 'NoveltyShop',
    category: 'SaaS · online shops',
    status: 'Live',
    studio: true,
    blurb:
      'A complete online shop product: product admin, secure checkout, payments, shipping, and discounts — with Standard, Premium, and Elite tiers to grow into.',
    tech: ['Product admin', 'Secure checkout', 'Payments', 'Shipping'],
    links: [{ label: 'noveltysolutions.eu', href: 'https://noveltysolutions.eu', kind: 'external' }],
  },
  {
    name: 'NoveltyBooking',
    category: 'SaaS · booking systems',
    status: 'Live',
    studio: true,
    blurb:
      'A booking website for appointment-based businesses — staff, services, working hours, recurring bookings, and an admin calendar, with English and Greek support.',
    tech: ['Appointments', 'Staff & services', 'Admin calendar', 'EL / EN'],
    links: [{ label: 'noveltysolutions.eu', href: 'https://noveltysolutions.eu', kind: 'external' }],
  },
]

export const skills: SkillGroup[] = [
  { label: 'Languages', items: ['TypeScript', 'JavaScript', 'SQL', 'Java', 'Python', 'ColdFusion', 'C#', 'C++'] },
  { label: 'Frontend', items: ['React 18 & 19', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'TanStack Query', 'React Hook Form', 'Zod'] },
  { label: 'Mobile', items: ['React Native', 'Expo', 'Capacitor', 'Push notifications', 'iOS & Android releases'] },
  { label: 'Backend', items: ['Node.js', 'NestJS', 'Fastify', 'GraphQL', 'REST & SOAP', 'Supabase (Auth, Storage, RLS)', 'Django'] },
  { label: 'Fintech & payments', items: ['MetaTrader 4/5', 'Broker CRM', 'KYC', 'Stripe', 'JCC', 'Revolut', 'Saferpay'] },
  { label: 'Databases', items: ['PostgreSQL', 'MS SQL', 'MySQL', 'MongoDB'] },
  { label: 'Cloud & DevOps', items: ['AWS', 'Cloudflare Workers', 'GitHub Actions', 'Docker', 'Kubernetes', 'Playwright', 'Git'] },
  { label: 'Methods', items: ['Agile', 'Full SDLC ownership'] },
]

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Work', href: '#work' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
] as const
