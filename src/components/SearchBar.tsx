import { CalendarDays, Clock3, MapPin, Search, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SearchFilters } from '../types'

type SearchBarProps = {
  initialActivity?: string
  onSearch: (filters: SearchFilters) => void
}

type Errors = Partial<Record<keyof SearchFilters, string>>

const cities = ['Chennai', 'Bengaluru', 'Mumbai', 'Hyderabad', 'Delhi']
const activities = [
  'Coffee & conversation',
  'Movies',
  'Shopping',
  'Museum & gallery',
  'Walk & city exploring',
]
const durations = ['1 hour', '2 hours', '3 hours', 'Half day']

export function SearchBar({ initialActivity = '', onSearch }: SearchBarProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    city: '',
    activity: '',
    date: '',
    duration: '',
  })
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (initialActivity) {
      setFilters((current) => ({ ...current, activity: initialActivity }))
    }
  }, [initialActivity])

  const today = new Date().toISOString().slice(0, 10)

  const update = (key: keyof SearchFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Errors = {}

    if (!filters.city) nextErrors.city = 'Choose a city.'
    if (!filters.activity) nextErrors.activity = 'Choose an activity.'
    if (!filters.date) nextErrors.date = 'Choose a date.'
    if (filters.date && filters.date < today) {
      nextErrors.date = 'Choose today or a future date.'
    }
    if (!filters.duration) nextErrors.duration = 'Choose a duration.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      onSearch(filters)
    }
  }

  const fieldClass =
    'h-12 w-full rounded-xl border border-white/20 bg-white/10 px-10 text-sm text-cream outline-none transition placeholder:text-cream/50 focus:border-gold focus:ring-2 focus:ring-gold/30'

  return (
    <form
      aria-label="Find a companion"
      onSubmit={submit}
      noValidate
      className="rounded-[2rem] border border-white/20 bg-ink/70 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-5"
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.1fr_1.1fr_1fr_1fr_auto]">
        <label className="relative block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-cream/65">
            City
          </span>
          <MapPin
            aria-hidden="true"
            size={16}
            className="absolute bottom-4 left-3.5 text-gold"
          />
          <select
            value={filters.city}
            onChange={(event) => update('city', event.target.value)}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'city-error' : undefined}
            className={fieldClass}
          >
            <option value="">Select city</option>
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
          {errors.city && (
            <span id="city-error" className="mt-1 block text-xs text-[#FFD2C8]">
              {errors.city}
            </span>
          )}
        </label>

        <label className="relative block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-cream/65">
            Activity
          </span>
          <Sparkles
            aria-hidden="true"
            size={16}
            className="absolute bottom-4 left-3.5 text-gold"
          />
          <select
            value={filters.activity}
            onChange={(event) => update('activity', event.target.value)}
            aria-invalid={Boolean(errors.activity)}
            aria-describedby={errors.activity ? 'activity-error' : undefined}
            className={fieldClass}
          >
            <option value="">Select activity</option>
            {activities.map((activity) => (
              <option key={activity}>{activity}</option>
            ))}
          </select>
          {errors.activity && (
            <span id="activity-error" className="mt-1 block text-xs text-[#FFD2C8]">
              {errors.activity}
            </span>
          )}
        </label>

        <label className="relative block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-cream/65">
            Date
          </span>
          <CalendarDays
            aria-hidden="true"
            size={16}
            className="absolute bottom-4 left-3.5 text-gold"
          />
          <input
            type="date"
            min={today}
            value={filters.date}
            onChange={(event) => update('date', event.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'date-error' : undefined}
            className={fieldClass}
          />
          {errors.date && (
            <span id="date-error" className="mt-1 block text-xs text-[#FFD2C8]">
              {errors.date}
            </span>
          )}
        </label>

        <label className="relative block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-cream/65">
            Duration
          </span>
          <Clock3
            aria-hidden="true"
            size={16}
            className="absolute bottom-4 left-3.5 text-gold"
          />
          <select
            value={filters.duration}
            onChange={(event) => update('duration', event.target.value)}
            aria-invalid={Boolean(errors.duration)}
            aria-describedby={errors.duration ? 'duration-error' : undefined}
            className={fieldClass}
          >
            <option value="">Select duration</option>
            {durations.map((duration) => (
              <option key={duration}>{duration}</option>
            ))}
          </select>
          {errors.duration && (
            <span id="duration-error" className="mt-1 block text-xs text-[#FFD2C8]">
              {errors.duration}
            </span>
          )}
        </label>

        <button
          type="submit"
          className="mt-6 flex h-12 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-6 font-semibold text-ink shadow-lg shadow-gold/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream xl:self-end"
        >
          <Search aria-hidden="true" size={18} />
          Find companions
        </button>
      </div>
    </form>
  )
}
