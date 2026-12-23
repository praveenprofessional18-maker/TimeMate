import { useMemo, useState, useSyncExternalStore } from 'react'
import {
  getDemoBookingsSnapshot,
  subscribeToDemoBookings,
} from '../bookingApi'
import {
  demoReviewApi,
  getDemoReviewsSnapshot,
  subscribeToDemoReviews,
} from '../reviewApi'

const ratingLabels = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent']

export function GirlsReviewsPage() {
  const bookings = useSyncExternalStore(
    subscribeToDemoBookings,
    getDemoBookingsSnapshot,
    getDemoBookingsSnapshot,
  )
  const reviews = useSyncExternalStore(
    subscribeToDemoReviews,
    getDemoReviewsSnapshot,
    getDemoReviewsSnapshot,
  )
  const completedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'Completed'),
    [bookings],
  )
  const [selectedBooking, setSelectedBooking] = useState(
    completedBookings[0]?.referenceId ?? '',
  )
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const booking = completedBookings.find(
    (item) => item.referenceId === selectedBooking,
  )
  const existingReview = reviews.find(
    (review) => review.bookingReference === selectedBooking,
  )

  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!booking) {
      setError('Choose a completed demo booking.')
      return
    }
    if (!feedback.trim()) {
      setError('Write a short review.')
      return
    }
    if (existingReview) {
      setError('This booking already has a demo review.')
      return
    }
    const created = demoReviewApi.create({
      bookingReference: booking.referenceId,
      companionName: booking.companionName,
      rating,
      feedback: feedback.trim(),
    })
    if (!created) {
      setError('Choose a completed booking and enter a review of up to 1000 characters.')
      return
    }
    setSubmitted(true)
    setError('')
  }

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <nav aria-label="Reviews navigation" className="flex items-center gap-5">
            <a href="/girls/dashboard" className="text-sm font-semibold hover:text-plum">
              Dashboard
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
            Demo reviews
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-6xl">
            Share what the moment felt like.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/65">
            Reviews are available only for completed demo bookings. They are
            saved in this browser and are not published to a real service.
          </p>
        </section>

        <div className="grid gap-10 py-10 lg:grid-cols-[0.75fr_1.25fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              New demo review
            </p>
            <h2 className="mt-3 font-serif text-3xl">Leave a review</h2>

            {completedBookings.length > 0 ? (
              <form onSubmit={submitReview} className="mt-7">
                <label>
                  <span className="text-sm font-semibold">Completed booking</span>
                  <select
                    value={selectedBooking}
                    onChange={(event) => {
                      setSelectedBooking(event.target.value)
                      setSubmitted(false)
                      setError('')
                    }}
                    className="mt-2 h-12 w-full border border-ink/20 bg-transparent px-3"
                  >
                    {completedBookings.map((item) => (
                      <option key={item.referenceId} value={item.referenceId}>
                        {item.companionName} · {item.activity} · {item.date}
                      </option>
                    ))}
                  </select>
                </label>

                <fieldset className="mt-7">
                  <legend className="text-sm font-semibold">Rating</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {([1, 2, 3, 4, 5] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={rating === value}
                        onClick={() => setRating(value)}
                        className={`h-11 border px-4 text-sm font-semibold ${
                          rating === value
                            ? 'border-plum bg-plum text-cream'
                            : 'border-ink/20'
                        }`}
                      >
                        {value} · {ratingLabels[value - 1]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="mt-7 block">
                  <span className="text-sm font-semibold">Written feedback</span>
                  <textarea
                    value={feedback}
                    onChange={(event) => {
                      setFeedback(event.target.value)
                      setError('')
                    }}
                    rows={5}
                    className="mt-2 w-full border border-ink/20 bg-transparent p-3"
                  />
                </label>

                {error && <p className="mt-3 text-sm text-[#9A3F35]">{error}</p>}
                {submitted && (
                  <p className="mt-3 text-sm font-semibold text-plum">
                    Demo review saved.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={Boolean(existingReview)}
                  className="mt-6 rounded-full bg-ink px-6 py-3 font-semibold text-cream disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {existingReview ? 'Review already saved' : 'Save demo review'}
                </button>
              </form>
            ) : (
              <div className="mt-7 border-y border-ink/20 py-8">
                <h3 className="font-serif text-2xl">No completed demo bookings.</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  Reviews are not available until a booking is completed.
                </p>
              </div>
            )}
          </section>

          <section className="border-t border-ink/20 pt-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Review history
            </p>
            <h2 className="mt-3 font-serif text-3xl">Your saved reviews</h2>
            {reviews.length > 0 ? (
              <div className="mt-6 border-t border-ink/20">
                {reviews.map((review) => (
                  <article key={review.bookingReference} className="border-b border-ink/20 py-6">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-plum">
                      {review.rating} / 5 · Demo review
                    </p>
                    <h3 className="mt-2 font-serif text-2xl">{review.companionName}</h3>
                    <p className="mt-3 text-sm leading-6 text-ink/65">{review.feedback}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 border-y border-ink/20 py-8">
                <h3 className="font-serif text-2xl">No demo reviews yet.</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  Saved reviews will appear here.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
