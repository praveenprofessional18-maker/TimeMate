import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CalendarDays, MapPin, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Companion } from '../types'

type ProfileDialogProps = {
  companion: Companion | null
  onClose: () => void
  onContinue: () => void
}

export function ProfileDialog({
  companion,
  onClose,
  onContinue,
}: ProfileDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (companion && !dialog.open) dialog.showModal()
    if (!companion && dialog.open) dialog.close()
  }, [companion])

  const close = () => {
    dialogRef.current?.close()
    onClose()
  }

  return (
    <AnimatePresence>
      {companion && (
        <motion.dialog
          ref={dialogRef}
          onCancel={(event) => {
            event.preventDefault()
            close()
          }}
          onClose={onClose}
          aria-labelledby="profile-title"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
          className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-[2rem] border border-white/20 bg-cream p-0 text-ink shadow-2xl backdrop:bg-ink/75"
        >
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div
                className={`grid size-20 place-items-center rounded-full bg-gradient-to-br ${companion.accent} font-serif text-4xl text-cream`}
              >
                {companion.initials}
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close profile"
                className="grid size-10 place-items-center rounded-full border border-ink/10 hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
              >
                <X aria-hidden="true" size={19} />
              </button>
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Fictional demo profile
            </p>
            <h2 id="profile-title" className="mt-2 font-serif text-3xl">
              {companion.name}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-ink/60">
              <MapPin aria-hidden="true" size={16} />
              {companion.city}
            </p>
            <p className="mt-5 text-sm leading-6 text-ink/70">{companion.bio}</p>
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-ink/5 px-4 py-3 text-sm text-ink/70">
              <CalendarDays aria-hidden="true" size={17} />
              {companion.activity} · {companion.duration}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {companion.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-ink/10 px-3 py-1 text-xs text-ink/65"
                >
                  {interest}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                close()
                onContinue()
              }}
              className="mt-7 w-full rounded-xl bg-ink px-5 py-3 font-semibold text-cream transition hover:bg-twilight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
            >
              Continue as a customer
            </button>
          </div>
        </motion.dialog>
      )}
    </AnimatePresence>
  )
}
