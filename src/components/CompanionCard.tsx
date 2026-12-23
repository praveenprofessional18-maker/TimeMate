import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import type { Companion } from '../types'

type CompanionCardProps = {
  companion: Companion
  onSelect: (companion: Companion) => void
}

export function CompanionCard({ companion, onSelect }: CompanionCardProps) {
  return (
    <article className="group overflow-hidden rounded-[2rem] border border-ink/10 bg-white p-3 shadow-xl shadow-ink/10">
      <div
        className={`relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[1.35rem] bg-gradient-to-br ${companion.accent}`}
      >
        <span
          aria-hidden="true"
          className="grid size-28 place-items-center rounded-full border border-white/30 bg-white/15 font-serif text-5xl text-cream backdrop-blur-sm"
        >
          {companion.initials}
        </span>
        <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream backdrop-blur">
          Fictional demo
        </span>
      </div>

      <div className="px-3 pb-3 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl text-ink">{companion.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60">
              <MapPin aria-hidden="true" size={15} />
              {companion.city}
            </p>
          </div>
          <span className="rounded-full bg-[#EAF5EE] px-3 py-1 text-xs font-semibold text-[#2F6849]">
            Available
          </span>
        </div>
        <p className="mt-4 text-sm leading-6 text-ink/70">{companion.bio}</p>
        <div className="mt-4 flex items-center gap-2 text-sm text-ink/70">
          <CalendarDays aria-hidden="true" size={16} />
          {companion.activity} · {companion.duration}
        </div>
        <button
          type="button"
          onClick={() => onSelect(companion)}
          className="mt-5 flex w-full items-center justify-between rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-cream transition group-hover:bg-twilight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Preview demo profile
          <ArrowUpRight aria-hidden="true" size={18} />
        </button>
      </div>
    </article>
  )
}
