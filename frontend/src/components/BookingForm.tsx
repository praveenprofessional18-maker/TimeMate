import { useEffect, useState } from 'react'
import { createBooking } from '../api/bookings'
import { listSlots, type Companion, type Slot } from '../api/companions'
import { formatDateTime } from '../api/dates'

export function BookingForm({ companion }: { companion: Companion }) {
  const [slots, setSlots] = useState<Slot[]>([])
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    listSlots(companion.id)
      .then(setSlots)
      .catch((error: Error) => setMessage(error.message))
  }, [companion.id])

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    createBooking({
      companion_profile_id: companion.id,
      activity: String(form.get('activity')),
      starts_at: new Date(String(form.get('startsAt'))).toISOString(),
      duration_minutes: Number(form.get('hours')) * 60,
    })
      .then((booking) => setMessage(`Requested. Reference ${booking.reference_id}`))
      .catch((error: Error) => setMessage(error.message))
      .finally(() => setPending(false))
  }

  if (!slots.length) return <p className="mt-3 text-sm">{message || 'No open slots.'}</p>

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 text-sm">
      <ul>
        {slots.map((slot) => (
          <li key={slot.id}>
            Open: {formatDateTime(slot.starts_at)} to {formatDateTime(slot.ends_at)}
          </li>
        ))}
      </ul>
      <label>
        Activity{' '}
        <select name="activity">
          {companion.available_activities.map((activity) => (
            <option key={activity}>{activity}</option>
          ))}
        </select>
      </label>
      <label>
        Start <input name="startsAt" type="datetime-local" required />
      </label>
      <label>
        Hours <input name="hours" type="number" min={1} max={8} defaultValue={2} required />
      </label>
      <button disabled={pending} className="rounded-full bg-ink px-5 py-2 text-cream">
        {pending ? 'Sending…' : 'Request booking'}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
