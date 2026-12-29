import { useEffect, useState } from 'react'
import { createBooking } from '../api/bookings'
import { listSlots, type Companion, type Slot } from '../api/companions'
import { formatDateTime, parseServerDate } from '../api/dates'

const MINUTE_MS = 60 * 1000
const HALF_HOUR_MS = 30 * 60 * 1000
const MIN_BOOKING_MINUTES = 60
const MAX_BOOKING_MINUTES = 8 * 60

function getStartOptions(slots: Slot[]) {
  return slots.flatMap((slot) => {
    const start = Math.ceil(parseServerDate(slot.starts_at).getTime() / MINUTE_MS) * MINUTE_MS
    const end = Math.floor(parseServerDate(slot.ends_at).getTime() / MINUTE_MS) * MINUTE_MS
    if (!Number.isFinite(start) || !Number.isFinite(end)) return []

    const options: { value: string; end: number }[] = []
    for (let time = start; time + MIN_BOOKING_MINUTES * 60 * 1000 <= end; time += HALF_HOUR_MS) {
      options.push({ value: new Date(time).toISOString(), end })
    }
    return options
  })
}

export function BookingForm({ companion }: { companion: Companion }) {
  const [slots, setSlots] = useState<Slot[]>([])
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [loadingSlots, setLoadingSlots] = useState(true)
  const [startsAt, setStartsAt] = useState('')
  const [durationMinutes, setDurationMinutes] = useState(120)

  useEffect(() => {
    const controller = new AbortController()
    setLoadingSlots(true)
    setMessage('')
    listSlots(companion.id, controller.signal)
      .then((result) => {
        setSlots(result)
        setStartsAt(getStartOptions(result)[0]?.value ?? '')
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) {
          setSlots([])
          setMessage(error.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSlots(false)
      })
    return () => controller.abort()
  }, [companion.id])

  const startOptions = getStartOptions(slots)
  const selectedStart = startOptions.find((option) => option.value === startsAt)
  const maxDurationMinutes = selectedStart
    ? Math.min(
        MAX_BOOKING_MINUTES,
        Math.floor((selectedStart.end - Date.parse(startsAt)) / HALF_HOUR_MS) * 30,
      )
    : 0

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending || !selectedStart || maxDurationMinutes < MIN_BOOKING_MINUTES) return
    const form = new FormData(event.currentTarget)
    setPending(true)
    createBooking({
      companion_profile_id: companion.id,
      activity: String(form.get('activity')),
      starts_at: startsAt,
      duration_minutes: Number(form.get('durationMinutes')),
    })
      .then((booking) => setMessage(`Requested. Reference ${booking.reference_id}`))
      .catch((error: Error) => setMessage(error.message))
      .finally(() => setPending(false))
  }

  if (loadingSlots) return <p role="status" className="mt-3 text-sm">Loading availability…</p>
  if (!startOptions.length) {
    return <p role="status" className="mt-3 text-sm">{message || 'No open slots.'}</p>
  }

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
        Activity
        <select name="activity" required>
          {companion.available_activities.map((activity) => (
            <option key={activity}>{activity}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        Start time
        <select
          name="startsAt"
          value={startsAt}
          onChange={(event) => setStartsAt(event.target.value)}
          required
        >
          {startOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {formatDateTime(option.value)}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        Duration
        <select
          name="durationMinutes"
          value={Math.min(durationMinutes, maxDurationMinutes)}
          onChange={(event) => setDurationMinutes(Number(event.target.value))}
          required
        >
          {Array.from(
            { length: Math.max(0, (maxDurationMinutes - MIN_BOOKING_MINUTES) / 30 + 1) },
            (_, index) => MIN_BOOKING_MINUTES + index * 30,
          ).map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes / 60} {minutes === 60 ? 'hour' : 'hours'}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={pending} className="rounded-full bg-ink px-5 py-2 text-cream">
        {pending ? 'Sending…' : 'Request booking'}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
