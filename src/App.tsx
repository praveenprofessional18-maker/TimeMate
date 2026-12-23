import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  Coffee,
  HeartHandshake,
  Landmark,
  MapPinned,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Ticket,
  UsersRound,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { CompanionCard } from './components/CompanionCard'
import { Navbar } from './components/Navbar'
import { ProfileDialog } from './components/ProfileDialog'
import { RegistrationDialog } from './components/RegistrationDialog'
import { SearchBar } from './components/SearchBar'
import { categories, companions } from './data'
import type { Companion, Role, SearchFilters } from './types'

const categoryIcons = [Coffee, Ticket, ShoppingBag, Landmark]

const steps = [
  {
    number: '01',
    title: 'Tell us the moment',
    text: 'Choose a city, activity, date and the time you have available.',
  },
  {
    number: '02',
    title: 'Meet a good match',
    text: 'Explore fictional demo profiles and choose a compatible companion.',
  },
  {
    number: '03',
    title: 'Enjoy it together',
    text: 'Agree on a public plan and keep the experience respectful and non-sexual.',
  },
]

function App() {
  const reduceMotion = useReducedMotion()
  const [searchFilters, setSearchFilters] = useState<SearchFilters | null>(null)
  const [initialActivity, setInitialActivity] = useState('')
  const [dialogMode, setDialogMode] = useState<'register' | 'login' | null>(null)
  const [dialogRole, setDialogRole] = useState<Role>('customer')
  const [selectedCompanion, setSelectedCompanion] = useState<Companion | null>(null)

  const filteredCompanions = useMemo(() => {
    if (!searchFilters) return companions
    return companions.filter(
      (companion) =>
        companion.city === searchFilters.city &&
        companion.activity === searchFilters.activity &&
        companion.duration === searchFilters.duration &&
        companion.availabilityDates.includes(searchFilters.date),
    )
  }, [searchFilters])

  const openRegistration = (role: Role = 'customer') => {
    setDialogRole(role)
    setDialogMode('register')
  }

  const scrollToSearch = (activity = '') => {
    if (activity) setInitialActivity(activity)
    document.getElementById('search')?.scrollIntoView({ behavior: 'smooth' })
  }

  const reveal = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.55 },
      }

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="overflow-x-hidden bg-cream text-ink">
        <Navbar
          onLogin={() => setDialogMode('login')}
          onRegister={() => openRegistration('customer')}
        />

        <main>
          <section
            aria-labelledby="hero-title"
            className="hero-background relative flex min-h-[100svh] flex-col justify-end overflow-hidden"
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(48,35,45,.94)_0%,rgba(48,35,45,.78)_38%,rgba(48,35,45,.18)_70%,rgba(48,35,45,.14)_100%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(48,35,45,.88)_0%,transparent_42%)]" />
            <div className="relative z-10 mx-auto w-full max-w-[90rem] px-5 pb-7 pt-32 sm:px-8 lg:px-12">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.7 }}
                className="max-w-2xl"
              >
                <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-gold">
                  <Sparkles aria-hidden="true" size={15} />
                  Adult-only · Non-sexual companionship
                </p>
                <h1
                  id="hero-title"
                  className="font-serif text-5xl leading-[0.98] text-cream sm:text-6xl lg:text-[5.25rem]"
                >
                  Some moments are better together.
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-8 text-cream/85 sm:text-xl">
                  Find good company for coffee, movies, shopping and more.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => scrollToSearch()}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-6 py-3.5 font-semibold text-ink shadow-xl shadow-gold/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream"
                  >
                    Explore companions
                    <ArrowRight aria-hidden="true" size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openRegistration('companion')}
                    className="rounded-full border border-cream/60 px-6 py-3.5 font-semibold text-cream transition hover:bg-cream/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    Become a companion
                  </button>
                </div>
              </motion.div>

              <div id="search" className="mt-10 scroll-mt-28">
                <SearchBar
                  initialActivity={initialActivity}
                  onSearch={(filters) => {
                    setSearchFilters(filters)
                    window.requestAnimationFrame(() =>
                      document
                        .getElementById('search-results')
                        ?.scrollIntoView({ behavior: 'smooth' }),
                    )
                  }}
                />
              </div>
            </div>
          </section>

          <section id="explore" className="scroll-mt-20 bg-cream px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
            <div className="mx-auto max-w-[90rem]">
              <motion.div {...reveal} className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                  Make an ordinary day memorable
                </p>
                <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
                  Find the right kind of company.
                </h2>
              </motion.div>

              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((category, index) => {
                  const Icon = categoryIcons[index]
                  return (
                    <motion.button
                      key={category.title}
                      type="button"
                      {...reveal}
                      onClick={() => scrollToSearch(category.activity)}
                      className="group rounded-[1.75rem] border border-ink/10 bg-white p-6 text-left shadow-lg shadow-ink/5 transition hover:-translate-y-1 hover:border-plum/30 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
                    >
                      <span className="grid size-12 place-items-center rounded-2xl bg-twilight/10 text-twilight transition group-hover:bg-twilight group-hover:text-cream">
                        <Icon aria-hidden="true" size={22} />
                      </span>
                      <h3 className="mt-5 font-serif text-xl">{category.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink/60">
                        {category.description}
                      </p>
                    </motion.button>
                  )
                })}
              </div>
            </div>
          </section>

          <section
            id="search-results"
            className="scroll-mt-16 bg-[#F7E7CD] px-5 py-20 sm:px-8 lg:px-12"
          >
            <div className="mx-auto max-w-[90rem]">
              <motion.div {...reveal} className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                    {searchFilters ? 'Search results' : 'Featured companions'}
                  </p>
                  <h2 className="mt-3 font-serif text-4xl text-ink sm:text-5xl">
                    {searchFilters
                      ? `Companions for ${searchFilters.activity}`
                      : 'A few people worth meeting'}
                  </h2>
                  {searchFilters && (
                    <p className="mt-3 text-sm text-ink/60">
                      {searchFilters.city} · {searchFilters.date} · {searchFilters.duration}
                    </p>
                  )}
                </div>
                {searchFilters && (
                  <button
                    type="button"
                    onClick={() => setSearchFilters(null)}
                    className="self-start rounded-full border border-ink/15 px-5 py-2.5 text-sm font-semibold hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
                  >
                    Clear search
                  </button>
                )}
              </motion.div>

              {filteredCompanions.length > 0 ? (
                <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredCompanions.map((companion) => (
                    <CompanionCard
                      key={companion.id}
                      companion={companion}
                      onSelect={setSelectedCompanion}
                    />
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-10 rounded-[2rem] border border-dashed border-ink/20 bg-white/50 p-10 text-center"
                >
                  <UsersRound aria-hidden="true" className="mx-auto text-plum" size={40} />
                  <h3 className="mt-4 font-serif text-2xl">No demo matches yet</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/60">
                    Try another city, activity, date or duration. The demo profiles
                    intentionally have limited availability.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchFilters(null)}
                    className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream"
                  >
                    View all demo profiles
                  </button>
                </motion.div>
              )}
            </div>
          </section>

          <section id="how-it-works" className="scroll-mt-20 bg-ink px-5 py-20 text-cream sm:px-8 lg:px-12 lg:py-28">
            <div className="mx-auto max-w-[90rem]">
              <motion.div {...reveal} className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
                  Simple by design
                </p>
                <h2 className="mt-3 font-serif text-4xl sm:text-5xl">
                  Good company in three easy steps.
                </h2>
              </motion.div>
              <div className="mt-12 grid gap-px overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 lg:grid-cols-3">
                {steps.map((step) => (
                  <motion.article
                    key={step.number}
                    {...reveal}
                    className="bg-ink p-7 sm:p-9"
                  >
                    <span className="font-serif text-5xl text-gold/70">{step.number}</span>
                    <h3 className="mt-8 font-serif text-2xl">{step.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-cream/65">{step.text}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          <section id="safety" className="scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
            <div className="mx-auto grid max-w-[90rem] gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <motion.div {...reveal}>
                <div className="grid size-14 place-items-center rounded-2xl bg-twilight text-cream">
                  <ShieldCheck aria-hidden="true" size={28} />
                </div>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-plum">
                  Safety comes first
                </p>
                <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">
                  Respectful, clear and non-sexual.
                </h2>
                <p className="mt-5 max-w-xl text-base leading-7 text-ink/65">
                  TimeMate is for adults seeking time-based social companionship.
                  The platform is designed around public plans, clear boundaries and
                  consent.
                </p>
              </motion.div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: BadgeCheck,
                    title: 'Clear expectations',
                    text: 'Every experience is time-based, non-sexual and agreed before meeting.',
                  },
                  {
                    icon: MapPinned,
                    title: 'Public-first plans',
                    text: 'Choose public places and share location only when you decide to.',
                  },
                  {
                    icon: HeartHandshake,
                    title: 'Consent and respect',
                    text: 'Boundaries can change. Anyone can pause or leave an experience.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'No hidden collection',
                    text: 'This demo does not collect personal information or verify identity.',
                  },
                ].map((item) => (
                  <motion.article
                    key={item.title}
                    {...reveal}
                    className="rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-lg shadow-ink/5"
                  >
                    <item.icon aria-hidden="true" className="text-plum" size={24} />
                    <h3 className="mt-4 font-serif text-xl">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink/60">{item.text}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-twilight px-5 py-16 text-cream sm:px-8">
            <div className="mx-auto flex max-w-[90rem] flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl">Ready for a better together?</h2>
                <p className="mt-2 text-sm text-cream/70">
                  Choose your role and explore the demo—no payment or identity checks.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => openRegistration('customer')}
                  className="rounded-full bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-6 py-3 font-semibold text-ink transition hover:brightness-110"
                >
                  Join as a customer
                </button>
                <button
                  type="button"
                  onClick={() => openRegistration('companion')}
                  className="rounded-full border border-cream/50 px-6 py-3 font-semibold"
                >
                  Join as a companion
                </button>
              </div>
            </div>
          </section>
        </main>

        <footer className="bg-ink px-5 py-10 text-cream sm:px-8">
          <div className="mx-auto flex max-w-[90rem] flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <a href="#top" className="font-serif text-3xl italic text-cream">
                TimeMate
              </a>
              <p className="mt-3 max-w-md text-sm leading-6 text-cream/55">
                Adult-only, non-sexual time-based social companionship. Fictional
                profiles and demo screens only.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-cream/65">
              <a href="#explore" className="hover:text-gold">Explore</a>
              <a href="#how-it-works" className="hover:text-gold">How it works</a>
              <a href="#safety" className="hover:text-gold">Safety</a>
              <button type="button" onClick={() => setDialogMode('login')} className="hover:text-gold">
                Log in
              </button>
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-[90rem] border-t border-white/10 pt-6 text-xs text-cream/40">
            © 2026 TimeMate. Demo interface. No real bookings, payments or identity checks.
          </div>
        </footer>

        <RegistrationDialog
          open={dialogMode !== null}
          mode={dialogMode ?? 'register'}
          initialRole={dialogRole}
          onClose={() => setDialogMode(null)}
        />
        <ProfileDialog
          companion={selectedCompanion}
          onClose={() => setSelectedCompanion(null)}
          onContinue={() => openRegistration('customer')}
        />
      </div>
    </MotionConfig>
  )
}

export default App
