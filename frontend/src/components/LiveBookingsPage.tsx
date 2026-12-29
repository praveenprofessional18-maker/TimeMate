import { useEffect, useState } from 'react'
import { cancelBooking, listBookings, type Booking } from '../api/bookings'
import { formatDateTime, formatRupees } from '../api/dates'

export function LiveBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [message, setMessage] = useState('Loading…')

  useEffect(() => {
    listBookings()
      .then((result) => {
        setBookings(result)
        setMessage(result.length ? '' : 'No bookings yet.')
      })
      .catch((error: Error) => setMessage(error.message))
  }, [])

  const cancel = (reference: string) =>
    cancelBooking(reference)
      .then((updated) =>
        setBookings((items) =>
          items.map((item) => (item.reference_id === reference ? updated : item)),
        ),
      )
      .catch((error: Error) => setMessage(error.message))

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 text-ink">
      <h1 className="font-serif text-4xl">My bookings</h1>
      <a href="/girls/live" className="text-sm font-semibold text-plum">
        Back to companions
      </a>
      {message && <p role="status" className="mt-6">{message}</p>}
      <ul className="mt-6 space-y-4">
        {bookings.map((booking) => (
          <li key={booking.reference_id} className="rounded-2xl border border-ink/15 p-5">
            <p className="font-semibold">
              {booking.activity} · {booking.status}
            </p>
            <p className="text-sm text-ink/65">
              {formatDateTime(booking.starts_at)} · {booking.duration_minutes / 60} h ·{' '}
              {formatRupees(booking.amount_paise + booking.platform_fee_paise)}
            </p>
            {(booking.status === 'pending' || booking.status === 'accepted') && (
              <button
                type="button"
                onClick={() => cancel(booking.reference_id)}
                className="mt-2 text-sm font-semibold text-plum underline"
              >
                Cancel booking
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  )
}
