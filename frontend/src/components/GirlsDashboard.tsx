import { Bell, UserRound } from 'lucide-react'
import { useMemo, useState, useSyncExternalStore } from 'react'
import {
  getDemoBookingsSnapshot,
  subscribeToDemoBookings,
} from '../bookingApi'
import { categories, customerCompanions } from '../data'
import type { Companion, SearchFilters } from '../types'
import { CompanionCard } from './CompanionCard'
import { SearchBar } from './SearchBar'

const notifications = [
  {
    id: 1,
    title: 'Karan has a new available time',
    detail: 'A 2-hour coffee plan is available on 26 December.',
  },
  {
    id: 2,
    title: 'Booking reminder',
    detail: 'Your coffee plan with Karan is scheduled for 24 December.',
  },
]

export function GirlsDashboard() {
  const [searchFilters, setSearchFilters] = useState<SearchFilters | null>(null)
  const [initialActivity, setInitialActivity] = useState('')
  const [selectedCompanion, setSelectedCompanion] = useState<Companion | null>(null)
  const [favouriteIds, setFavouriteIds] = useState<number[]>([101, 103])
  const [readNotificationIds, setReadNotificationIds] = useState<number[]>([])
  const demoBookings = useSyncExternalStore(
    subscribeToDemoBookings,
    getDemoBookingsSnapshot,
    getDemoBookingsSnapshot,
  )
  const upcomingBookings = demoBookings
    .filter((booking) => booking.status === 'Pending' || booking.status === 'Accepted')
    .slice(0, 2)

  const filteredCompanions = useMemo(() => {
    if (!searchFilters) return customerCompanions
    return customerCompanions.filter(
      (companion) =>
        companion.city === searchFilters.city &&
        companion.activity === searchFilters.activity &&
        companion.duration === searchFilters.duration &&
        companion.availabilityDates.includes(searchFilters.date),
    )
  }, [searchFilters])

  const favouriteCompanions = customerCompanions.filter((companion) =>
    favouriteIds.includes(companion.id),
  )

  const toggleFavourite = (companion: Companion) => {
    setFavouriteIds((current) =>
      current.includes(companion.id)
        ? current.filter((id) => id !== companion.id)
        : [...current, companion.id],
    )
  }

  const markNotificationsRead = () => {
    setReadNotificationIds(notifications.map((notification) => notification.id))
  }

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <nav aria-label="Customer dashboard" className="hidden items-center gap-7 md:flex">
            <a href="#find" className="text-sm font-semibold hover:text-plum">Find companions</a>
            <a href="#bookings" className="text-sm font-semibold hover:text-plum">Bookings</a>
            <a href="/girls/messages" className="text-sm font-semibold hover:text-plum">Messages</a>
            <a href="#notifications" className="text-sm font-semibold hover:text-plum">Notifications</a>
            <a href="/girls/profile" className="text-sm font-semibold hover:text-plum">Profile</a>
            <a href="/girls/reviews" className="text-sm font-semibold hover:text-plum">Reviews</a>
            <a href="/girls/safety" className="text-sm font-semibold hover:text-plum">Safety</a>
          </nav>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
            Girls Module · Demo
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="grid gap-8 border-b border-ink/20 pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
              Customer dashboard
            </p>
            <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
              Good afternoon, Aditi.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink/65">
              Find a companion for the time you have, review the plan, and keep
              your upcoming moments in one place.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm text-ink/65">
            <UserRound aria-hidden="true" size={20} />
            <span>Demo customer · Chennai</span>
          </div>
        </section>

        <section id="find" className="scroll-mt-24 py-12">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                Find a companion
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                What would you like to do?
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-ink/65 lg:justify-self-end">
              Search the fictional companion profiles below. Demo pricing is
              shown per hour and does not create a booking or payment.
            </p>
          </div>

          <div className="mt-8">
            <SearchBar
              initialActivity={initialActivity}
              onSearch={(filters) => {
                setSearchFilters(filters)
                window.requestAnimationFrame(() =>
                  document.getElementById('companion-results')?.scrollIntoView({
                    behavior: 'smooth',
                  }),
                )
              }}
            />
          </div>

          <div className="mt-10 border-t border-ink/20">
            {categories.map((category, index) => (
              <button
                key={category.title}
                type="button"
                onClick={() => {
                  setInitialActivity(category.activity)
                  document.getElementById('find')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="group grid w-full gap-2 border-b border-ink/20 py-5 text-left sm:grid-cols-[3.5rem_1fr_auto] sm:items-center sm:gap-6"
              >
                <span className="font-serif text-lg text-plum/70">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="block font-serif text-2xl">{category.title}</span>
                  <span className="mt-1 block text-sm text-ink/60">{category.description}</span>
                </span>
                <span className="text-sm font-semibold text-plum">Search this activity</span>
              </button>
            ))}
          </div>

          <div id="companion-results" className="scroll-mt-24 pt-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                  {searchFilters ? 'Search results' : 'Suggested companions'}
                </p>
                <h3 className="mt-2 font-serif text-3xl">
                  {searchFilters ? `For ${searchFilters.activity}` : 'A few people to consider'}
                </h3>
              </div>
              {searchFilters && (
                <button
                  type="button"
                  onClick={() => setSearchFilters(null)}
                  className="self-start border-b border-ink pb-1 text-sm font-semibold"
                >
                  Clear search
                </button>
              )}
            </div>

            {filteredCompanions.length > 0 ? (
              <div className="mt-8 border-b border-ink/20">
                {filteredCompanions.map((companion) => (
                  <CompanionCard
                    key={companion.id}
                    companion={companion}
                    onSelect={setSelectedCompanion}
                    showDemoPrice
                    isFavourite={favouriteIds.includes(companion.id)}
                    onToggleFavourite={toggleFavourite}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 border-y border-ink/20 py-10">
                <h3 className="font-serif text-2xl">No demo matches for those details.</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  Try another city, activity, date or duration.
                </p>
              </div>
            )}
          </div>
        </section>

        <section id="bookings" className="scroll-mt-24 border-t border-ink/20 py-12">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                Upcoming bookings
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                Your next moments.
              </h2>
              <p className="mt-3 text-sm leading-6 text-ink/65">
                Demo bookings only. These entries do not represent confirmed
                reservations or real payments.
              </p>
            </div>
            <div className="border-t border-ink/20">
              {upcomingBookings.map((booking) => (
                <details key={booking.referenceId} className="group border-b border-ink/20 py-5">
                  <summary className="cursor-pointer list-none">
                    <span className="flex flex-col justify-between gap-3 sm:flex-row sm:items-baseline">
                      <span>
                        <span className="block font-serif text-2xl">{booking.activity}</span>
                        <span className="mt-1 block text-sm text-ink/60">
                          with {booking.companionName} · {booking.companionCity}
                        </span>
                      </span>
                      <span className="text-sm font-semibold text-plum">
                        {booking.date} · {booking.startTime}
                      </span>
                    </span>
                  </summary>
                  <div className="mt-5 grid gap-3 border-t border-ink/10 pt-5 text-sm sm:grid-cols-3">
                    <p><span className="text-ink/55">Demo price</span><br />₹{booking.amount.toLocaleString('en-IN')}</p>
                    <p><span className="text-ink/55">Status</span><br />{booking.status}</p>
                    <p><span className="text-ink/55">Meeting</span><br />Public place to agree</p>
                  </div>
                </details>
              ))}
              <a
                href="/girls/bookings"
                className="mt-6 inline-block border-b border-ink pb-1 text-sm font-semibold"
              >
                Manage all demo bookings
              </a>
            </div>
          </div>
        </section>

        <section className="border-t border-ink/20 py-12">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                Favourite companions
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                People you have saved.
              </h2>
            </div>
            <div className="border-b border-ink/20">
              {favouriteCompanions.length > 0 ? (
                favouriteCompanions.map((companion) => (
                  <CompanionCard
                    key={companion.id}
                    companion={companion}
                    onSelect={setSelectedCompanion}
                    showDemoPrice
                    isFavourite
                    onToggleFavourite={toggleFavourite}
                  />
                ))
              ) : (
                <p className="border-t border-ink/20 py-8 text-sm text-ink/65">
                  No favourite companions yet. Add one from the search results.
                </p>
              )}
            </div>
          </div>
        </section>

        <section id="notifications" className="scroll-mt-24 border-t border-ink/20 py-12">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                Notifications
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                Updates for your plans.
              </h2>
              <button
                type="button"
                onClick={markNotificationsRead}
                className="mt-5 border-b border-ink pb-1 text-sm font-semibold"
              >
                Mark all as read
              </button>
            </div>
            <div className="border-t border-ink/20">
              {notifications.map((notification) => {
                const isRead = readNotificationIds.includes(notification.id)
                return (
                  <article key={notification.id} className="border-b border-ink/20 py-5">
                    <div className="flex items-start gap-4">
                      <Bell aria-hidden="true" className="mt-1 text-plum" size={19} />
                      <div>
                        <h3 className="font-serif text-xl">{notification.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-ink/65">
                          {notification.detail}
                        </p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-plum">
                          {isRead ? 'Read' : 'Unread demo notification'}
                        </p>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section id="profile" className="scroll-mt-24 border-t border-ink/20 py-12">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
                Customer profile
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                Aditi Rao
              </h2>
            </div>
            <div className="grid gap-6 border-t border-ink/20 pt-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">City</p>
                <p className="mt-2 font-serif text-xl">Chennai</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">Role</p>
                <p className="mt-2 font-serif text-xl">Customer · Demo profile</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">
                  Account status
                </p>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  This is a demo profile. No real account, identity check or
                  backend authentication is connected.
                </p>
                <a
                  href="/girls/profile"
                  className="mt-4 inline-block border-b border-ink pb-1 text-sm font-semibold"
                >
                  Open full demo profile
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {selectedCompanion && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboard-profile-title"
          className="fixed inset-0 z-50 grid place-items-center bg-ink/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCompanion(null)}
        >
          <div
            className="w-full max-w-lg bg-cream p-6 sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Fictional demo profile
            </p>
            <h2 id="dashboard-profile-title" className="mt-3 font-serif text-3xl">
              {selectedCompanion.name}
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink/65">{selectedCompanion.bio}</p>
            <p className="mt-5 text-sm text-ink/65">
              {selectedCompanion.city} · {selectedCompanion.activity} · {selectedCompanion.duration}
            </p>
            <p className="mt-3 text-sm font-semibold text-plum">
              Demo pricing · ₹{selectedCompanion.pricePerHour.toLocaleString('en-IN')}/hour
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={`/girls/companions/${selectedCompanion.id}`}
                className="flex-1 rounded-full bg-ink px-5 py-3 text-center font-semibold text-cream"
              >
                View full profile
              </a>
              <button
                type="button"
                onClick={() => setSelectedCompanion(null)}
                className="flex-1 rounded-full border border-ink/25 px-5 py-3 font-semibold"
              >
                Close demo profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
