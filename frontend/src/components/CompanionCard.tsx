import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import type { Companion } from '../types'

type CompanionCardProps = {
  companion: Companion
  onSelect: (companion: Companion) => void
  showDemoPrice?: boolean
  isFavourite?: boolean
  onToggleFavourite?: (companion: Companion) => void
}

export function CompanionCard({
  companion,
  onSelect,
  showDemoPrice = false,
  isFavourite = false,
  onToggleFavourite,
}: CompanionCardProps) {
  return (
    <article className="group grid gap-6 border-t border-ink/20 py-8 md:grid-cols-[11rem_1fr] md:items-center">
      <div
        style={{ backgroundColor: companion.accent }}
        className="relative grid aspect-square place-items-center overflow-hidden"
      >
        <span
          aria-hidden="true"
          className="font-serif text-6xl text-cream"
        >
          {companion.initials}
        </span>
      </div>

      <div>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
          <h3 className="font-serif text-3xl text-ink">{companion.name}</h3>
          <p className="flex items-center gap-1.5 text-sm text-ink/60">
            <MapPin aria-hidden="true" size={15} />
            {companion.city} · Fictional profile
          </p>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/70">{companion.bio}</p>
        <div className="mt-4 flex items-center gap-2 text-sm text-ink/70">
          <CalendarDays aria-hidden="true" size={16} />
          {companion.activity} · {companion.duration}
        </div>
        {showDemoPrice && (
          <p className="mt-3 text-sm font-semibold text-plum">
            Demo pricing · ₹{companion.pricePerHour.toLocaleString('en-IN')}/hour
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => onSelect(companion)}
            className="inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-semibold text-ink transition hover:border-plum hover:text-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
          >
            Preview demo profile
            <ArrowUpRight aria-hidden="true" size={16} />
          </button>
          {onToggleFavourite && (
            <button
              type="button"
              aria-pressed={isFavourite}
              onClick={() => onToggleFavourite(companion)}
              className="text-sm font-semibold text-ink/65 transition hover:text-plum focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
            >
              {isFavourite ? 'Remove favourite' : 'Add to favourites'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
