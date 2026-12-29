import { useEffect, useState } from 'react'
import { searchCompanions, type Companion } from '../api/companions'
import { formatRupees } from '../api/dates'
import { BookingForm } from './BookingForm'

export function LiveCompanionsPage() {
  const [city, setCity] = useState('')
  const [companions, setCompanions] = useState<Companion[]>([])
  const [message, setMessage] = useState('Loading…')

  useEffect(() => {
    const controller = new AbortController()
    setCompanions([])
    setMessage('Searching…')
    const timeout = window.setTimeout(() => {
      searchCompanions(city.trim(), controller.signal)
        .then((result) => {
          setCompanions(result)
          setMessage(result.length ? '' : 'No companions found.')
        })
        .catch((error: Error) => {
          if (!controller.signal.aborted) {
            setMessage(error.message)
          }
        })
    }, 250)
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [city])

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 text-ink">
      <h1 className="font-serif text-4xl">Companions</h1>
      <nav className="mt-3 flex gap-4 text-sm font-semibold text-plum">
        <a href="/girls/live/bookings">My bookings</a>
        <a href="/girls/login">Sign in</a>
      </nav>
      <label className="mt-6 block text-sm font-semibold">
        City
        <input
          value={city}
          onChange={(event) => setCity(event.target.value)}
          className="mt-2 block h-11 w-full border-b border-ink/25 bg-transparent font-normal"
        />
      </label>
      {message && <p role="status" className="mt-6">{message}</p>}
      <ul className="mt-6 space-y-5">
        {companions.map((companion) => (
          <li key={companion.id} className="rounded-2xl border border-ink/15 p-5">
            <h2 className="font-serif text-2xl">{companion.display_name}</h2>
            <p className="text-sm text-ink/65">
              {companion.city} · {formatRupees(companion.hourly_rate_paise)} per hour
            </p>
            <p className="mt-2">{companion.bio}</p>
            <BookingForm companion={companion} />
          </li>
        ))}
      </ul>
    </main>
  )
}
