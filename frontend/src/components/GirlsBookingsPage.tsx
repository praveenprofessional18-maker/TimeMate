import { localDateKey } from '../calendar'
import { useMemo, useState, useSyncExternalStore } from 'react'
import {
  demoBookingApi,
  getDemoBookingsSnapshot,
  subscribeToDemoBookings,
} from '../bookingApi'
import type { BookingStatus, DemoBooking } from '../types'

const statusFilters: Array<'All' | BookingStatus> = [
  'All',
  'Pending',
  'Accepted',
  'Declined',
  'Cancelled',
  'Completed',
]

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

const isUpcoming = (booking: DemoBooking) =>
  booking.date >= localDateKey() &&
  (booking.status === 'Pending' || booking.status === 'Accepted')

export function GirlsBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All')
  const bookings = useSyncExternalStore(
    subscribeToDemoBookings,
    getDemoBookingsSnapshot,
    getDemoBookingsSnapshot,
  )

  const filteredBookings = useMemo(
    () =>
      statusFilter === 'All'
        ? bookings
        : bookings.filter((booking) => booking.status === statusFilter),
    [bookings, statusFilter],
  )

  const upcomingBookings = filteredBookings.filter(isUpcoming)
  const bookingHistory = filteredBookings.filter((booking) => !isUpcoming(booking))

  const cancelBooking = (referenceId: string) => {
    demoBookingApi.cancel(referenceId)
  }

  const bookingCard = (booking: DemoBooking) => (
    <details
      key={booking.referenceId}
      className="group border-b border-ink/20 py-6"
    >
      <summary className="cursor-pointer list-none">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
              {booking.status} · Demo
            </p>
            <h3 className="mt-2 font-serif text-2xl">{booking.activity}</h3>
            <p className="mt-1 text-sm text-ink/60">
              with {booking.companionName} · {booking.companionCity}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-sm font-semibold">{formatDate(booking.date)}</p>
            <p className="mt-1 text-sm text-ink/60">{booking.startTime}</p>
          </div>
        </div>
      </summary>

      <div className="mt-6 border-t border-ink/15 pt-6">
        <dl className="grid gap-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-ink/55">Reference ID</dt>
            <dd className="mt-1 font-semibold">{booking.referenceId}</dd>
          </div>
          <div>
            <dt className="text-ink/55">Duration</dt>
            <dd className="mt-1 font-semibold">{booking.duration} hours</dd>
          </div>
          <div>
            <dt className="text-ink/55">Demo amount</dt>
            <dd className="mt-1 font-semibold">
              ₹{booking.amount.toLocaleString('en-IN')}
            </dd>
          </div>
          <div>
            <dt className="text-ink/55">Status</dt>
            <dd className="mt-1 font-semibold">{booking.status}</dd>
          </div>
        </dl>
        <p className="mt-5 text-sm leading-6 text-ink/65">
          This is a demo booking. No real request, payment or identity check
          has been sent to a backend.
        </p>
        {(booking.status === 'Pending' || booking.status === 'Accepted') && (
          <button
            type="button"
            onClick={() => cancelBooking(booking.referenceId)}
            className="mt-5 border-b border-ink pb-1 text-sm font-semibold"
          >
            Cancel demo booking
          </button>
        )}
        {booking.status === 'Accepted' && (
          <div className="mt-5 flex flex-wrap gap-5">
            <a
              href={`/girls/messages/${booking.referenceId}`}
              className="inline-block border-b border-ink pb-1 text-sm font-semibold"
            >
              Open demo conversation
            </a>
            <a
              href={`/girls/checkout/${booking.referenceId}`}
              className="inline-block border-b border-ink pb-1 text-sm font-semibold"
            >
              Demo checkout
            </a>
          </div>
        )}
      </div>
    </details>
  )

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <nav aria-label="Booking management" className="flex flex-wrap items-center gap-5">
            <a href="/girls/dashboard" className="text-sm font-semibold hover:text-plum">
              Dashboard
            </a>
            <a href="/girls/dashboard#profile" className="text-sm font-semibold hover:text-plum">
              Profile
            </a>
            <a href="/girls/messages" className="text-sm font-semibold hover:text-plum">
              Messages
            </a>
            <a href="/girls/profile" className="text-sm font-semibold hover:text-plum">
              Profile
            </a>
            <a href="/girls/reviews" className="text-sm font-semibold hover:text-plum">
              Reviews
            </a>
            <a href="/girls/safety" className="text-sm font-semibold hover:text-plum">
              Safety
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="border-b border-ink/20 pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
            Customer booking management
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
            Your demo bookings.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/65">
            Review upcoming plans and previous requests. Bookings are saved only
            in this browser for the demo and do not create real reservations.
          </p>
        </section>

        <section className="py-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Status filters
              </p>
              <h2 className="mt-2 font-serif text-3xl">Find a booking</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {statusFilters.map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                  className={`border px-4 py-2 text-sm font-semibold ${
                    statusFilter === status
                      ? 'border-plum bg-plum text-cream'
                      : 'border-ink/20 hover:border-plum'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-ink/20 py-10">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Upcoming bookings
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                Plans still in motion.
              </h2>
            </div>
            <div className="border-t border-ink/20">
              {upcomingBookings.length > 0 ? (
                upcomingBookings.map(bookingCard)
              ) : (
                <div className="border-b border-ink/20 py-8">
                  <h3 className="font-serif text-2xl">No upcoming demo bookings.</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/65">
                    Create a request from a companion profile or change the status filter.
                  </p>
                  <a
                    href="/girls/dashboard"
                    className="mt-5 inline-block border-b border-ink pb-1 text-sm font-semibold"
                  >
                    Find a companion
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="border-t border-ink/20 py-10">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Booking history
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
                Previous requests.
              </h2>
            </div>
            <div className="border-t border-ink/20">
              {bookingHistory.length > 0 ? (
                bookingHistory.map(bookingCard)
              ) : (
                <div className="border-b border-ink/20 py-8">
                  <h3 className="font-serif text-2xl">No booking history.</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/65">
                    Declined, cancelled and past demo requests will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
