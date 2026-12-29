import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, UserRound, UsersRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Role } from '../types'

type RegistrationDialogProps = {
  open: boolean
  mode: 'register' | 'login'
  initialRole: Role
  onClose: () => void
}

export function RegistrationDialog({
  open,
  mode,
  initialRole,
  onClose,
}: RegistrationDialogProps) {
  const [role, setRole] = useState<Role>(initialRole)
  const [complete, setComplete] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    setRole(initialRole)
    setComplete(false)
  }, [initialRole, open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const close = () => {
    dialogRef.current?.close()
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.dialog
          ref={dialogRef}
          onCancel={(event) => {
            event.preventDefault()
            close()
          }}
          onClose={onClose}
          aria-labelledby="registration-title"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
          className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-[2rem] border border-white/20 bg-cream p-0 text-ink shadow-2xl backdrop:bg-ink/75"
        >
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                  Demo experience
                </p>
                <h2 id="registration-title" className="mt-2 font-serif text-3xl">
                  {complete
                    ? 'You’re ready to explore'
                    : mode === 'register'
                      ? 'Choose your role'
                      : 'Welcome back'}
                </h2>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close dialog"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/10 hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
              >
                <X aria-hidden="true" size={19} />
              </button>
            </div>

            {complete ? (
              <div className="mt-8 text-center">
                <CheckCircle2
                  aria-hidden="true"
                  className="mx-auto text-[#2F6849]"
                  size={52}
                />
                <p className="mt-4 text-sm leading-6 text-ink/70">
                  This demo has no backend, so no account or personal information was
                  created.
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="mt-6 w-full rounded-xl bg-ink px-5 py-3 font-semibold text-cream"
                >
                  Continue exploring
                </button>
              </div>
            ) : (
              <>
                <p className="mt-3 text-sm leading-6 text-ink/65">
                  {mode === 'register'
                    ? 'Select how you want to use TimeMate. This demo does not collect personal information.'
                    : 'This is a demo login screen. No account or credentials are required.'}
                </p>

                {mode === 'register' && (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      aria-pressed={role === 'customer'}
                      onClick={() => setRole('customer')}
                      className={`rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum ${
                        role === 'customer'
                          ? 'border-plum bg-plum/10'
                          : 'border-ink/10 hover:border-plum/40'
                      }`}
                    >
                      <UserRound aria-hidden="true" className="text-plum" />
                      <span className="mt-3 block font-semibold">I’m a customer</span>
                      <span className="mt-1 block text-xs leading-5 text-ink/60">
                        Find good company for everyday experiences.
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={role === 'companion'}
                      onClick={() => setRole('companion')}
                      className={`rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum ${
                        role === 'companion'
                          ? 'border-plum bg-plum/10'
                          : 'border-ink/10 hover:border-plum/40'
                      }`}
                    >
                      <UsersRound aria-hidden="true" className="text-plum" />
                      <span className="mt-3 block font-semibold">I’m a companion</span>
                      <span className="mt-1 block text-xs leading-5 text-ink/60">
                        Offer respectful, time-based company.
                      </span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setComplete(true)}
                  className="mt-6 w-full rounded-xl bg-ink px-5 py-3 font-semibold text-cream transition hover:bg-twilight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
                >
                  {mode === 'register'
                    ? `Continue as ${role === 'customer' ? 'customer' : 'companion'}`
                    : 'Continue to demo'}
                </button>
              </>
            )}
          </div>
        </motion.dialog>
      )}
    </AnimatePresence>
  )
}
