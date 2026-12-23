import { useMemo, useState } from 'react'
import { customerCompanions } from '../data'

type GirlsCompanionPageProps = {
  companionId: number
}

type BookingStatus = 'Pending' | 'Accepted' | 'Declined' | 'Cancelled'

const durations = [1, 2, 4, 6]

const formatPrice = (price: number) =>
  `₹${price.toLocaleString('en-IN')}`

export function GirlsCompanionPage({ companionId }: GirlsCompanionPageProps) {
  const companion = customerCompanions.find((item) => item.id === companionId)
  const [activity, setActivity] = useState(companion?.availableActivities[0] ?? '')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [duration, setDuration] = useState(2)
  const [status, setStatus] = useState<BookingStatus | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const totalPrice = useMemo(
    () => (companion ? companion.pricePerHour * duration : 0),
    [companion, duration],
  )

  if (!companion) {
    return (
      <div className="grid min-h-[100svh] place-items-center bg-cream px-5 text-ink">
        <div className="max-w-md text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
            Fictional profile
          </p>
          <h1 className="mt-3 font-serif text-4xl">Companion not found.</h1>
          <a href="/girls/dashboard" className="mt-6 inline-block border-b border-ink pb-1 font-semibold">
            Return to dashboard
          </a>
        </div>
      </div>
    )
  }

  const submitBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!activity) nextErrors.activity = 'Choose an activity.'
    if (!date) nextErrors.date = 'Choose a date.'
    if (!startTime) nextErrors.startTime = 'Choose a start time.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) setStatus('Pending')
  }

  const statusCopy = {
    Pending: 'Customer request sent. Waiting for the companion’s acceptance.',
    Accepted: 'Mutual acceptance complete. This is a demo booking only.',
    Declined: 'The companion declined this demo request.',
    Cancelled: 'This demo booking request was cancelled.',
  }

  return (
    <div className="min-h-[100svh] bg-cream text-ink">
      <header className="border-b border-ink/15 px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <a href="/girls/dashboard" className="text-sm font-semibold text-plum">
            Back to dashboard
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <section>
            <div className="relative aspect-[4/5] overflow-hidden bg-ink">
              <img
                src={companion.photo}
                alt={`Fictional demo portrait of ${companion.name}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 bg-cream px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-ink">
                Fictional adult male profile
              </span>
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-plum">
              {companion.city} · Adult male companion
            </p>
            <h1 className="mt-3 font-serif text-5xl sm:text-6xl">
              {companion.name}, {companion.age}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-ink/65">{companion.bio}</p>

            <div className="mt-8 border-t border-ink/20">
              <h2 className="pt-6 font-serif text-2xl">Interests</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {companion.interests.map((interest) => (
                  <span key={interest} className="border border-ink/20 px-3 py-1.5 text-sm">
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 border-t border-ink/20">
              <h2 className="pt-6 font-serif text-2xl">Available activities</h2>
              <ul className="mt-4 border-b border-ink/20">
                {companion.availableActivities.map((item) => (
                  <li key={item} className="border-t border-ink/20 py-3 text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="border-t border-ink/20 pt-8 lg:sticky lg:top-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Demo booking request
            </p>
            <h2 className="mt-3 font-serif text-4xl">Plan your time together.</h2>
            <p className="mt-4 text-sm leading-6 text-ink/65">
              This interface does not send a real request or take payment.
              Booking confirmation requires mutual acceptance.
            </p>

            <form className="mt-8" onSubmit={submitBooking} noValidate>
              <label className="block">
                <span className="text-sm font-semibold">Activity</span>
                <select
                  value={activity}
                  onChange={(event) => {
                    setActivity(event.target.value)
                    setErrors((current) => ({ ...current, activity: '' }))
                  }}
                  className="mt-2 h-12 w-full border border-ink/20 bg-transparent px-3"
                >
                  {companion.availableActivities.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <label>
                  <span className="text-sm font-semibold">Date</span>
                  <input
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={date}
                    onChange={(event) => {
                      setDate(event.target.value)
                      setErrors((current) => ({ ...current, date: '' }))
                    }}
                    className="mt-2 h-12 w-full border border-ink/20 bg-transparent px-3"
                  />
                  {errors.date && <span className="mt-2 block text-sm text-[#9A3F35]">{errors.date}</span>}
                </label>

                <label>
                  <span className="text-sm font-semibold">Start time</span>
                  <select
                    value={startTime}
                    onChange={(event) => {
                      setStartTime(event.target.value)
                      setErrors((current) => ({ ...current, startTime: '' }))
                    }}
                    className="mt-2 h-12 w-full border border-ink/20 bg-transparent px-3"
                  >
                    <option value="">Select time</option>
                    {companion.timeSlots.map((slot) => (
                      <option key={slot}>{slot}</option>
                    ))}
                  </select>
                  {errors.startTime && (
                    <span className="mt-2 block text-sm text-[#9A3F35]">{errors.startTime}</span>
                  )}
                </label>
              </div>

              <fieldset className="mt-7">
                <legend className="text-sm font-semibold">Duration</legend>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {durations.map((hours) => (
                    <button
                      key={hours}
                      type="button"
                      aria-pressed={duration === hours}
                      onClick={() => setDuration(hours)}
                      className={`h-12 border text-sm font-semibold ${
                        duration === hours
                          ? 'border-plum bg-plum text-cream'
                          : 'border-ink/20 hover:border-plum'
                      }`}
                    >
                      {hours}h
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mt-8 border-y border-ink/20 py-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                  Booking summary
                </p>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt className="text-ink/55">Companion</dt><dd className="mt-1 font-semibold">{companion.name}</dd></div>
                  <div><dt className="text-ink/55">Activity</dt><dd className="mt-1 font-semibold">{activity}</dd></div>
                  <div><dt className="text-ink/55">Date & time</dt><dd className="mt-1 font-semibold">{date || 'Choose a date'} · {startTime || 'Choose a time'}</dd></div>
                  <div><dt className="text-ink/55">Duration</dt><dd className="mt-1 font-semibold">{duration} hours</dd></div>
                </dl>
                <p className="mt-6 flex items-end justify-between border-t border-ink/15 pt-5">
                  <span className="text-sm text-ink/65">Demo total</span>
                  <span className="font-serif text-3xl">{formatPrice(totalPrice)}</span>
                </p>
              </div>

              {!status ? (
                <button
                  type="submit"
                  className="mt-7 w-full rounded-full bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-6 py-3.5 font-semibold text-ink"
                >
                  Send booking request
                </button>
              ) : (
                <div className="mt-7 border border-ink/20 p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                    Demo booking status
                  </p>
                  <h3 className="mt-2 font-serif text-3xl">{status}</h3>
                  <p className="mt-3 text-sm leading-6 text-ink/65">{statusCopy[status]}</p>

                  {status === 'Pending' && (
                    <div className="mt-5">
                      <p className="text-sm font-semibold">Simulate companion response</p>
                      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                        <button type="button" onClick={() => setStatus('Accepted')} className="flex-1 rounded-full bg-ink px-5 py-3 font-semibold text-cream">
                          Accept request
                        </button>
                        <button type="button" onClick={() => setStatus('Declined')} className="flex-1 rounded-full border border-ink/25 px-5 py-3 font-semibold">
                          Decline request
                        </button>
                      </div>
                      <button type="button" onClick={() => setStatus('Cancelled')} className="mt-4 text-sm font-semibold text-plum">
                        Cancel my request
                      </button>
                    </div>
                  )}

                  {status === 'Accepted' && (
                    <button type="button" onClick={() => setStatus('Cancelled')} className="mt-5 text-sm font-semibold text-plum">
                      Cancel demo booking
                    </button>
                  )}

                  {(status === 'Declined' || status === 'Cancelled') && (
                    <button type="button" onClick={() => setStatus(null)} className="mt-5 text-sm font-semibold text-plum">
                      Start a new demo request
                    </button>
                  )}
                </div>
              )}
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}
